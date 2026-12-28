package app.wintercastle;

import android.app.WallpaperManager;
import android.content.SharedPreferences;
import android.graphics.Canvas;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Bundle;
import android.os.SystemClock;
import android.service.wallpaper.WallpaperService;
import android.view.Choreographer;
import android.view.MotionEvent;
import android.view.SurfaceHolder;

/** The live wallpaper. Moves only while it is on screen, at about 30 frames a second, to spare the battery. */
public class MagicWallpaper extends WallpaperService {
    /** Coming back to the home screen after this long shows the next picture. */
    static final long NEW_PICTURE_AFTER_MS = 1_000;
    static final float SECONDS_EACH = 25;
    private static final long FRAME_NS = 30_000_000;

    @Override
    public Engine onCreateEngine() {
        return new MagicEngine();
    }

    class MagicEngine extends Engine implements Choreographer.FrameCallback, SensorEventListener {
        MagicScene scene;
        MagicSounds sounds;
        private SensorManager sensors;
        private boolean showing, ready;
        private long lastFrame, hiddenAt;

        @Override
        public void onCreate(SurfaceHolder holder) {
            super.onCreate(holder);
            setTouchEventsEnabled(true);
            begin();
            sounds = new MagicSounds(MagicWallpaper.this);
            sensors = getSystemService(SensorManager.class);
        }

        /** Picks up one picture after the last one shown. */
        void begin() {
            scene = new MagicScene(MagicWallpaper.this, Picture.after(MagicWallpaper.this, saved().getString("last", "")));
            scene.autoEvery = SECONDS_EACH;
            scene.onAuto = this::remember;
            remember();
        }

        private SharedPreferences saved() {
            return getSharedPreferences("magic", MODE_PRIVATE);
        }

        /** The phone may restart the wallpaper at any time; it then carries on instead of going back to the castle. */
        private void remember() {
            if (!isPreview()) saved().edit().putString("last", scene.picture().key()).apply();
        }

        @Override
        public void onSurfaceCreated(SurfaceHolder holder) {
            ready = true;
            if (showing) go();
        }

        @Override
        public void onSurfaceDestroyed(SurfaceHolder holder) {
            ready = false;
            Choreographer.getInstance().removeFrameCallback(this);
        }

        @Override
        public void onVisibilityChanged(boolean visible) {
            if (visible == showing) return;
            showing = visible;
            if (visible) {
                if (hiddenAt > 0 && SystemClock.elapsedRealtime() - hiddenAt > NEW_PICTURE_AFTER_MS) {
                    scene.change(1);
                    remember();
                }
                Sensor s = sensors.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
                if (s != null) sensors.registerListener(this, s, SensorManager.SENSOR_DELAY_UI);
                go();
            } else {
                hiddenAt = SystemClock.elapsedRealtime();
                sensors.unregisterListener(this);
                Choreographer.getInstance().removeFrameCallback(this);
            }
        }

        private void go() {
            lastFrame = 0;
            Choreographer.getInstance().removeFrameCallback(this);
            Choreographer.getInstance().postFrameCallback(this);
        }

        @Override
        public void doFrame(long time) {
            if (!showing || !ready) return;
            Choreographer.getInstance().postFrameCallback(this);
            if (lastFrame != 0 && time - lastFrame < FRAME_NS) return;
            SurfaceHolder h = getSurfaceHolder();
            Canvas c = null;
            try {
                c = h.lockHardwareCanvas();
                if (c != null) scene.draw(c, c.getWidth(), c.getHeight(), lastFrame == 0 ? 0 : (time - lastFrame) / 1e9f);
            } catch (IllegalStateException surfaceGone) {
                // The screen is being rebuilt; the next frame will draw.
            } finally {
                if (c != null) h.unlockCanvasAndPost(c);
            }
            lastFrame = time;
        }

        @Override
        public void onTouchEvent(MotionEvent e) {
            if (e.getActionMasked() == MotionEvent.ACTION_DOWN) scene.burst(e.getX(), e.getY(), 24, 1.1f);
            else if (e.getActionMasked() == MotionEvent.ACTION_MOVE) scene.burst(e.getX(), e.getY(), 3, .4f);
        }

        /** The home screen reports taps on empty space here, so icons and page swipes stay quiet. */
        @Override
        public Bundle onCommand(String action, int x, int y, int z, Bundle extras, boolean wantResult) {
            if (WallpaperManager.COMMAND_TAP.equals(action)) sounds.touch(scene.picture().sound);
            return super.onCommand(action, x, y, z, extras, wantResult);
        }

        @Override
        public void onSensorChanged(SensorEvent e) {
            scene.tilt(e.values[0] / 5f, (e.values[1] - 6) / 5f);
        }

        @Override
        public void onAccuracyChanged(Sensor s, int accuracy) { }

        @Override
        public void onDestroy() {
            showing = false;
            sounds.release();
            sensors.unregisterListener(this);
            Choreographer.getInstance().removeFrameCallback(this);
            super.onDestroy();
        }
    }
}
