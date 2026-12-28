package app.wintercastle;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Shader;
import android.media.AudioManager;
import android.os.Bundle;
import android.widget.RemoteViews;

/** The home screen widget: draws itself and handles the volume buttons. */
public class CastleWidget extends AppWidgetProvider {
    static final String VOLUME_UP = "app.wintercastle.VOLUME_UP";
    static final String VOLUME_DOWN = "app.wintercastle.VOLUME_DOWN";
    /** Row weights from widget.xml, used to cut the pictures to the right shape. */
    static final float[] ROWS = {1f, 2.6f, 1f, 2.2f};
    private static final int[] TALL = {R.drawable.photo_phoenix, R.drawable.photo_friends,
            R.drawable.photo_stag, R.drawable.photo_treasure, R.drawable.photo_potions,
            R.drawable.photo_library, R.drawable.photo_hall, R.drawable.photo_hatchling};
    private static final int[] BANNERS = {R.drawable.art_banner, R.drawable.art_banner_dragon,
            R.drawable.art_banner_eaglehorse};
    private static final int GAP = 5;

    @Override
    public void onReceive(Context c, Intent i) {
        String action = i.getAction();
        if (VOLUME_UP.equals(action) || VOLUME_DOWN.equals(action)) {
            c.getSystemService(AudioManager.class).adjustStreamVolume(AudioManager.STREAM_MUSIC,
                    VOLUME_UP.equals(action) ? AudioManager.ADJUST_RAISE : AudioManager.ADJUST_LOWER,
                    AudioManager.FLAG_SHOW_UI);
            return;
        }
        super.onReceive(c, i);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) draw(c, m, id);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle options) {
        draw(c, m, id);
    }

    static void refreshAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(new ComponentName(c, CastleWidget.class))) draw(c, m, id);
    }

    private static void draw(Context c, AppWidgetManager m, int id) {
        Bundle o = m.getAppWidgetOptions(id);
        // Portrait size. Some launchers report nothing until the first resize.
        int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH);
        int h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        m.updateAppWidget(id, build(c, w > 0 ? w : 340, h > 0 ? h : 500));
    }

    static RemoteViews build(Context c, int widthDp, int heightDp) {
        return build(c, widthDp, heightDp, System.currentTimeMillis());
    }

    static RemoteViews build(Context c, int widthDp, int heightDp, long now) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        float total = 0;
        for (float r : ROWS) total += r;
        v.setImageViewBitmap(R.id.banner_art, rounded(c, pick(BANNERS, now),
                widthDp - 2 * GAP, heightDp * ROWS[1] / total - 2 * GAP, 28));
        v.setImageViewBitmap(R.id.tall_art, rounded(c, pick(TALL, now),
                widthDp / 4f - 2 * GAP, heightDp * ROWS[3] / total - 2 * GAP, 40));

        v.setImageViewResource(R.id.torch, TorchService.lit ? R.drawable.btn_torch_on : R.drawable.btn_torch_off);
        boolean silent = c.getSystemService(AudioManager.class).getRingerMode() == AudioManager.RINGER_MODE_SILENT;
        v.setImageViewResource(R.id.bell, silent ? R.drawable.btn_bell_silent : R.drawable.btn_bell_on);

        open(c, v, R.id.airplane, OpenActivity.AIRPLANE);
        open(c, v, R.id.bluetooth, OpenActivity.BLUETOOTH);
        open(c, v, R.id.data, OpenActivity.DATA);
        open(c, v, R.id.family, OpenActivity.FAMILY);
        open(c, v, R.id.alarm, OpenActivity.ALARM);
        open(c, v, R.id.calculator, OpenActivity.CALCULATOR);
        open(c, v, R.id.bell, OpenActivity.SILENT);
        PendingIntent app = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        for (int id : new int[]{R.id.banner, R.id.owl, R.id.tall_art}) v.setOnClickPendingIntent(id, app);
        v.setOnClickPendingIntent(R.id.torch, TorchService.toggle(c));
        for (String a : new String[]{VOLUME_UP, VOLUME_DOWN}) {
            v.setOnClickPendingIntent(a.equals(VOLUME_UP) ? R.id.vol_up : R.id.vol_down, PendingIntent.getBroadcast(
                    c, 0, new Intent(a, null, c, CastleWidget.class), PendingIntent.FLAG_IMMUTABLE));
        }
        return v;
    }

    /** A different picture every half hour, in step with the widget's own refresh. */
    static int pick(int[] pictures, long millis) {
        return pictures[(int) (millis / 1_800_000 % pictures.length)];
    }

    private static void open(Context c, RemoteViews v, int id, String what) {
        Intent i = new Intent(what, null, c, OpenActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        v.setOnClickPendingIntent(id, PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_IMMUTABLE));
    }

    /** Crops a picture to fill the given size and rounds its corners. */
    static Bitmap rounded(Context c, int res, float wDp, float hDp, float radiusDp) {
        float d = Math.min(c.getResources().getDisplayMetrics().density, 1200f / Math.max(wDp, hDp));
        int w = Math.max(1, Math.round(wDp * d)), h = Math.max(1, Math.round(hDp * d));
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inScaled = false;
        o.inJustDecodeBounds = true;
        BitmapFactory.decodeResource(c.getResources(), res, o);
        o.inSampleSize = Integer.highestOneBit(Math.max(1, Math.min(o.outWidth / w, o.outHeight / h)));
        o.inJustDecodeBounds = false;
        Bitmap src = BitmapFactory.decodeResource(c.getResources(), res, o);
        float s = Math.max((float) w / src.getWidth(), (float) h / src.getHeight());
        Matrix fit = new Matrix();
        fit.setScale(s, s);
        fit.postTranslate((w - src.getWidth() * s) / 2, (h - src.getHeight() * s) * .7f);
        BitmapShader shader = new BitmapShader(src, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP);
        shader.setLocalMatrix(fit);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        p.setShader(shader);
        Bitmap out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        float r = Math.min(radiusDp * d, Math.min(w, h) / 2f);
        new Canvas(out).drawRoundRect(0, 0, w, h, r, r, p);
        return out;
    }
}
