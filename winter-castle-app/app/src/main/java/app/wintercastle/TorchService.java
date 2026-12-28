package app.wintercastle;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.hardware.camera2.CameraAccessException;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.widget.Toast;

/**
 * Turns the flashlight on and off. Android switches the light off when the app that lit it
 * is closed, so this keeps running, with a notification, for as long as the light is on.
 */
public class TorchService extends Service {
    static boolean lit;
    private static final int PATIENCE_MS = 2000;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable giveUp = this::fail;
    private CameraManager cameras;
    private String flash;
    private boolean known, ours, waiting, flipped;
    private int lastStart;

    private final CameraManager.TorchCallback callback = new CameraManager.TorchCallback() {
        @Override
        public void onTorchModeChanged(String id, boolean on) {
            if (!id.equals(flash)) return;
            known = true;
            show(on);
            if (waiting) {
                waiting = false;
                flip();
            } else {
                handler.removeCallbacks(giveUp);
                // Before the first flip, "off" is only the starting state, not a reason to quit.
                if (!on && flipped) stopSelf(lastStart);
            }
        }

        @Override
        public void onTorchModeUnavailable(String id) {
            if (id.equals(flash)) fail();   // the camera app has it
        }
    };

    static PendingIntent toggle(Context c) {
        return PendingIntent.getForegroundService(c, 0, new Intent(c, TorchService.class), PendingIntent.FLAG_IMMUTABLE);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        getSystemService(NotificationManager.class).createNotificationChannel(
                new NotificationChannel("torch", getString(R.string.torch), NotificationManager.IMPORTANCE_LOW));
        startForeground(1, new Notification.Builder(this, "torch")
                .setSmallIcon(R.drawable.ic_torch).setContentTitle(getString(R.string.torch_on))
                .setContentText(getString(R.string.torch_off)).setContentIntent(toggle(this)).build());
        cameras = getSystemService(CameraManager.class);
        flash = findFlash();
        if (flash != null) cameras.registerTorchCallback(callback, handler);
    }

    @Override
    public int onStartCommand(Intent i, int flags, int startId) {
        lastStart = startId;
        if (flash == null) {
            fail();
        } else {
            handler.removeCallbacks(giveUp);
            handler.postDelayed(giveUp, PATIENCE_MS);
            if (known) flip();
            else waiting = true;            // the callback reports the current state first
        }
        return START_NOT_STICKY;
    }

    private void flip() {
        flipped = true;
        try {
            if (lit && !ours) cameras.setTorchMode(flash, true);   // lit elsewhere: take it over first
            ours = !lit;
            cameras.setTorchMode(flash, !lit);
        } catch (CameraAccessException | IllegalArgumentException e) {
            fail();
        }
    }

    private void fail() {
        Toast.makeText(this, R.string.no_torch, Toast.LENGTH_SHORT).show();
        show(false);
        stopSelf();
    }

    private void show(boolean on) {
        if (lit == on) return;
        lit = on;
        CastleWidget.refreshAll(this);
    }

    private String findFlash() {
        try {
            for (String id : cameras.getCameraIdList()) {
                if (Boolean.TRUE.equals(cameras.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE)))
                    return id;
            }
        } catch (CameraAccessException | RuntimeException none) {
            // Treated the same as a phone with no flash.
        }
        return null;
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacks(giveUp);
        if (flash != null) cameras.unregisterTorchCallback(callback);
        show(false);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }
}
