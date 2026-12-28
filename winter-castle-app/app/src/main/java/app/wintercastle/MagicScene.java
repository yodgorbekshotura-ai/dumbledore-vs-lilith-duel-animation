package app.wintercastle;

import android.content.Context;
import android.content.res.Resources;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.RadialGradient;
import android.graphics.Shader;

import java.util.List;
import java.util.Random;

/**
 * The moving picture behind the app and the live wallpaper: a photo that slowly breathes and tilts,
 * drifting embers, shooting stars, and sparks that follow a finger. Used from one thread.
 */
class MagicScene {
    private static final int[] GLOWS = {0xFFFFC34D, 0xFFFF7A3D, 0xFFC86BFF, 0xFF4DE8D0, 0xFFFF5FA8};
    private static final int EMBERS = 46, MAX_SPARKS = 220;
    private static final float FADE = 1.2f, REVEAL = 2.4f;

    private final Context context;
    private final Resources res;
    private final float density;
    private final Random random = new Random();
    private final Bitmap[] glow = new Bitmap[GLOWS.length];
    private final Paint photo = new Paint(Paint.FILTER_BITMAP_FLAG);
    private final Paint add = new Paint(Paint.FILTER_BITMAP_FLAG);
    private final Paint line = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Matrix matrix = new Matrix();
    private final Path hole = new Path();

    // Each ember: x, y (0..1), speed, size, phase, colour. Each spark: x, y, vx, vy, age, life, size, colour.
    private final float[][] embers = new float[EMBERS][];
    private final float[][] sparks = new float[MAX_SPARKS][];
    private int nextSpark;

    private Picture picture;
    /** Seconds before moving on by itself; 0 means it waits for the person. */
    float autoEvery;
    /** Called, while drawing, when the picture moved on by itself. */
    Runnable onAuto = () -> { };
    private float shownFor;
    private boolean fetching;
    private volatile Fetched fetched;
    private Bitmap now, before;
    private float fade = 1, clock, reveal = REVEAL;
    private float tiltX, tiltY, wantX, wantY;
    private float starIn = 2, starAge = 9, starX, starY;

    MagicScene(Context c, Picture first) {
        context = c;
        res = c.getResources();
        density = res.getDisplayMetrics().density;
        add.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.ADD));
        line.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.ADD));
        line.setStrokeCap(Paint.Cap.ROUND);
        for (int i = 0; i < GLOWS.length; i++) glow[i] = glowSprite(GLOWS[i]);
        for (int i = 0; i < EMBERS; i++) embers[i] = new float[]{random.nextFloat(), random.nextFloat(),
                .012f + random.nextFloat() * .04f, 3 + random.nextFloat() * random.nextFloat() * 13,
                random.nextFloat() * 6.28f, random.nextInt(GLOWS.length)};
        picture = first;
        now = load(first);
    }

    private static Bitmap glowSprite(int colour) {
        Bitmap b = Bitmap.createBitmap(64, 64, Bitmap.Config.ARGB_8888);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setShader(new RadialGradient(32, 32, 32, new int[]{0xFFFFF0C8, colour, colour & 0x55FFFFFF, colour & 0x00FFFFFF},
                new float[]{0, .16f, .4f, 1}, Shader.TileMode.CLAMP));
        new Canvas(b).drawCircle(32, 32, 32, p);
        return b;
    }

    private Bitmap load(Picture p) {
        int w = res.getDisplayMetrics().widthPixels, h = res.getDisplayMetrics().heightPixels;
        Bitmap b = p.load(res, w, h);
        return b != null ? b : Picture.BUILT_IN.get(0).load(res, w, h);
    }

    Picture picture() { return picture; }

    /** Crossfades to a neighbouring picture. Step is +1 or -1. Reads the list afresh, so new pictures turn up. */
    void change(int step) {
        List<Picture> all = Picture.all(context);
        show(all.get(Math.floorMod(Picture.find(all, picture) + step, all.size())));
    }

    void show(Picture p) { show(p, load(p)); }

    private void show(Picture p, Bitmap b) {
        picture = p;
        before = now;
        now = b;
        fade = 0;
        shownFor = 0;
    }

    private static class Fetched {
        final Picture from, picture;
        final Bitmap bitmap;

        Fetched(Picture from, Picture picture, Bitmap bitmap) {
            this.from = from;
            this.picture = picture;
            this.bitmap = bitmap;
        }
    }

    /** Moves on when the time is up. The next picture is read in the background so the sparks never stutter. */
    private void advance(float dt) {
        Fetched f = fetched;
        if (f != null) {
            fetched = null;
            fetching = false;
            if (autoEvery > 0 && f.from == picture) {     // otherwise the person got there first
                show(f.picture, f.bitmap);
                onAuto.run();
            }
        }
        shownFor += dt;
        if (autoEvery <= 0 || shownFor < autoEvery || fetching) return;
        fetching = true;
        Picture from = picture;
        new Thread(() -> {
            Picture next = Picture.after(context, from.key());
            fetched = new Fetched(from, next, load(next));
        }).start();
    }

    /** Plays the opening: the picture bursts out of the dark in a ring of sparks. */
    void startReveal() { reveal = 0; }

    void tilt(float x, float y) {
        wantX = Math.max(-1, Math.min(1, x));
        wantY = Math.max(-1, Math.min(1, y));
    }

    void burst(float x, float y, int count, float force) {
        for (int i = 0; i < count; i++) {
            double a = random.nextDouble() * Math.PI * 2;
            float v = (30 + random.nextFloat() * 150) * force * density;
            sparks[nextSpark] = new float[]{x, y, (float) Math.cos(a) * v, (float) Math.sin(a) * v, 0,
                    .5f + random.nextFloat() * .9f, 5 + random.nextFloat() * 11, random.nextInt(GLOWS.length)};
            nextSpark = (nextSpark + 1) % MAX_SPARKS;
        }
    }

    void draw(Canvas c, int w, int h, float seconds) {
        float dt = Math.max(0, Math.min(.1f, seconds));     // a long pause must not fling everything away
        clock += dt;
        advance(dt);
        float ease = Math.min(1, dt * 4);
        tiltX += (wantX - tiltX) * ease;
        tiltY += (wantY - tiltY) * ease;
        c.drawColor(0xFF070316);

        int saved = c.save();
        float ring = 0, t = 1;
        if (reveal < REVEAL) {
            reveal += dt;
            t = Math.min(1, reveal / REVEAL);
            float e = 1 - (1 - t) * (1 - t) * (1 - t);
            ring = e * (float) Math.hypot(w, h) * .62f;
            hole.reset();
            hole.addCircle(w / 2f, h * .48f, Math.max(1, ring), Path.Direction.CW);
            c.clipPath(hole);
            for (int i = 0; i < 5; i++) {
                double a = random.nextDouble() * Math.PI * 2;
                burst(w / 2f + (float) Math.cos(a) * ring, h * .48f + (float) Math.sin(a) * ring, 1, .7f);
            }
        }
        float zoom = 1 + (1 - t) * .35f;
        if (fade < 1) {
            fade = Math.min(1, fade + dt / FADE);
            if (before != null) photo(c, before, w, h, 1, 255);
            photo(c, now, w, h, zoom + (1 - fade) * .12f, (int) (fade * 255));
            if (fade >= 1) before = null;
        } else {
            photo(c, now, w, h, zoom, 255);
        }
        c.restoreToCount(saved);
        if (t < 1) {
            line.setStyle(Paint.Style.STROKE);
            for (int i = 3; i > 0; i--) {
                line.setStrokeWidth(i * i * 3 * density);
                line.setColor(Color.argb((int) (90 * (1 - t)), 255, 190, 90));
                c.drawCircle(w / 2f, h * .48f, ring, line);
            }
        }
        embers(c, w, h, dt);
        shootingStar(c, w, h, dt);
        sparks(c, dt);
    }

    private void photo(Canvas c, Bitmap b, int w, int h, float zoom, int alpha) {
        if (b == null) return;
        float s = Math.max((float) w / b.getWidth(), (float) h / b.getHeight())
                * zoom * (1.09f + .03f * (float) Math.sin(clock * .21f));
        float slackX = (b.getWidth() * s - w) / 2, slackY = (b.getHeight() * s - h) / 2;
        matrix.setScale(s, s);
        matrix.postTranslate(-slackX + tiltX * Math.min(slackX, w * .035f), -slackY + tiltY * Math.min(slackY, h * .025f));
        photo.setAlpha(alpha);
        c.drawBitmap(b, matrix, photo);
    }

    private void dot(Canvas c, float x, float y, float size, float alpha, int colour) {
        if (alpha <= 0) return;
        float s = size * density / 32;
        matrix.setScale(s, s);
        matrix.postTranslate(x - 32 * s, y - 32 * s);
        add.setAlpha((int) (255 * Math.min(1, alpha)));
        c.drawBitmap(glow[colour], matrix, add);
    }

    private void embers(Canvas c, int w, int h, float dt) {
        for (float[] e : embers) {
            e[1] -= e[2] * dt;
            if (e[1] < -.05f) { e[1] = 1.05f; e[0] = random.nextFloat(); }
            float sway = (float) Math.sin(clock * .6f + e[4]) * .025f;
            float twinkle = .45f + .4f * (float) Math.sin(clock * 2.1f + e[4] * 3);
            dot(c, (e[0] + sway) * w + tiltX * e[3] * 2 * density, e[1] * h + tiltY * e[3] * 2 * density, e[3], twinkle, (int) e[5]);
        }
    }

    private void shootingStar(Canvas c, int w, int h, float dt) {
        starIn -= dt;
        if (starIn <= 0) {
            starIn = 5 + random.nextFloat() * 8;
            starAge = 0;
            starX = w * (.25f + random.nextFloat() * .8f);
            starY = h * random.nextFloat() * .2f;
        }
        if (starAge > .9f) return;
        starAge += dt;
        float p = starAge / .9f, x = starX - p * w * .6f, y = starY + p * w * .32f;
        for (int i = 0; i < 16; i++) {
            float back = i * 7 * density;
            dot(c, x + back * .88f, y - back * .47f, 7 - i * .38f, (1 - p) * (1 - i / 16f), i % 2 == 0 ? 0 : 3);
        }
    }

    private void sparks(Canvas c, float dt) {
        for (int i = 0; i < MAX_SPARKS; i++) {
            float[] s = sparks[i];
            if (s == null) continue;
            s[4] += dt;
            if (s[4] >= s[5]) { sparks[i] = null; continue; }
            s[3] += 110 * density * dt;
            s[0] += s[2] * dt;
            s[1] += s[3] * dt;
            float left = 1 - s[4] / s[5];
            dot(c, s[0], s[1], s[6] * (.5f + left * .5f), left, (int) s[7]);
        }
    }

    int liveSparks() {
        int n = 0;
        for (float[] s : sparks) if (s != null) n++;
        return n;
    }
}
