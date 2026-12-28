package app.wintercastle;

import android.app.Activity;
import android.app.NotificationManager;
import android.app.WallpaperManager;
import android.appwidget.AppWidgetManager;
import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.Toast;

import java.io.IOException;

/** Setup screen: the moving pictures and the buttons that put everything in place. */
public class MainActivity extends Activity {
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setContentView(R.layout.main);
        findViewById(R.id.add_widget).setOnClickListener(v -> addWidget());
        findViewById(R.id.set_wallpaper).setOnClickListener(v -> setWallpaper(v));
        findViewById(R.id.set_live).setOnClickListener(v -> setLive());
        findViewById(R.id.allow_bell).setOnClickListener(v -> allowBell());
        findViewById(R.id.sounds).setOnClickListener(v -> {
            MagicSounds.setOn(this, !MagicSounds.on(this));
            showSounds();
        });
        showSounds();
    }

    private void showSounds() {
        ((Button) findViewById(R.id.sounds)).setText(MagicSounds.on(this) ? R.string.sounds_on : R.string.sounds_off);
    }

    @Override
    protected void onResume() {
        super.onResume();
        boolean allowed = getSystemService(NotificationManager.class).isNotificationPolicyAccessGranted();
        findViewById(R.id.allow_bell).setVisibility(allowed ? View.GONE : View.VISIBLE);
        CastleWidget.refreshAll(this);
    }

    private void addWidget() {
        AppWidgetManager m = getSystemService(AppWidgetManager.class);
        if (!m.isRequestPinAppWidgetSupported()
                || !m.requestPinAppWidget(new ComponentName(this, CastleWidget.class), null, null))
            say(R.string.by_hand);
    }

    private void setLive() {
        Intent direct = new Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER).putExtra(
                WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT, new ComponentName(this, MagicWallpaper.class));
        for (Intent i : new Intent[]{direct, new Intent(WallpaperManager.ACTION_LIVE_WALLPAPER_CHOOSER)}) {
            try {
                startActivity(i);
                return;
            } catch (ActivityNotFoundException | SecurityException tryNext) {
                // Some phones only have the list, some have neither.
            }
        }
        say(R.string.no_live);
    }

    private void setWallpaper(View button) {
        button.setEnabled(false);
        int picture = MagicScene.PHOTOS[((MagicView) findViewById(R.id.magic)).scene.index()];
        new Thread(() -> {          // decoding a full-screen picture takes a moment
            int result = R.string.wallpaper_done;
            try {
                getSystemService(WallpaperManager.class).setResource(picture);
            } catch (IOException | RuntimeException e) {
                result = R.string.wallpaper_failed;
            }
            int message = result;
            runOnUiThread(() -> {
                button.setEnabled(true);
                say(message);
            });
        }).start();
    }

    private void allowBell() {
        for (Intent i : OpenActivity.silentAccess(getPackageName())) {
            try {
                startActivity(i);
                return;
            } catch (ActivityNotFoundException tryNext) {
                // Fall through to the app's own settings page.
            }
        }
    }

    private void say(int text) {
        Toast.makeText(this, text, Toast.LENGTH_LONG).show();
    }
}
