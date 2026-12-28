package app.wintercastle;

import android.content.Context;
import android.graphics.Canvas;
import android.os.SystemClock;
import android.util.AttributeSet;
import android.view.MotionEvent;
import android.view.View;

/** Shows a MagicScene. Touch for sparks and the picture's sound, swipe sideways for the next picture. */
public class MagicView extends View {
    final MagicScene scene;
    MagicSounds sounds;
    Runnable onChange = () -> { };
    private long last;
    private float downX;

    public MagicView(Context c, AttributeSet a) {
        super(c, a);
        scene = new MagicScene(c, Picture.BUILT_IN.get(0));
        scene.startReveal();
    }

    @Override
    protected void onAttachedToWindow() {
        super.onAttachedToWindow();
        sounds = new MagicSounds(getContext());
    }

    @Override
    protected void onDetachedFromWindow() {
        sounds.release();
        sounds = null;
        super.onDetachedFromWindow();
    }

    @Override
    protected void onDraw(Canvas c) {
        long now = SystemClock.uptimeMillis();
        scene.draw(c, getWidth(), getHeight(), last == 0 ? 0 : (now - last) / 1000f);
        last = now;
        postInvalidateOnAnimation();
    }

    @Override
    public boolean onTouchEvent(MotionEvent e) {
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                downX = e.getX();
                scene.burst(e.getX(), e.getY(), 26, 1.2f);
                return true;
            case MotionEvent.ACTION_MOVE:
                scene.burst(e.getX(), e.getY(), 3, .4f);
                return true;
            case MotionEvent.ACTION_UP:
                float moved = e.getX() - downX;
                if (Math.abs(moved) > getWidth() * .2f) {
                    scene.change(moved < 0 ? 1 : -1);
                    onChange.run();
                    if (sounds != null) sounds.swipe();
                } else {
                    performClick();
                }
                return true;
            default:
                return super.onTouchEvent(e);
        }
    }

    @Override
    public boolean performClick() {
        if (sounds != null) sounds.touch(scene.picture().sound);
        return super.performClick();
    }
}
