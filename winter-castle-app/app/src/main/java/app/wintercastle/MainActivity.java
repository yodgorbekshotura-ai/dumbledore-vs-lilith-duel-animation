package app.wintercastle;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.NotificationManager;
import android.app.WallpaperManager;
import android.appwidget.AppWidgetManager;
import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.Toast;

import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;

/** Setup screen: the moving pictures and the buttons that put everything in place. */
public class MainActivity extends Activity {
    static final int PICK = 1;
    private MagicView magic;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setContentView(R.layout.main);
        magic = findViewById(R.id.magic);
        magic.onChange = this::showRemove;
        findViewById(R.id.previous).setOnClickListener(v -> magic.step(-1));
        findViewById(R.id.next).setOnClickListener(v -> magic.step(1));
        findViewById(R.id.add_picture).setOnClickListener(v -> pickPicture());
        findViewById(R.id.remove_picture).setOnClickListener(v -> askRemove());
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

    private void pickPicture() {
        try {
            startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).setType("image/*")
                    .addCategory(Intent.CATEGORY_OPENABLE), PICK);
        } catch (ActivityNotFoundException none) {
            say(R.string.cant_open);
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == PICK && result == RESULT_OK && data != null && data.getData() != null) askSound(data.getData());
    }

    private void askSound(Uri from) {
        int[] chosen = {0};
        new AlertDialog.Builder(this).setTitle(R.string.choose_sound)
                .setSingleChoiceItems(R.array.sound_names, 0, (d, i) -> {
                    chosen[0] = i;
                    if (magic.sounds != null) magic.sounds.touch(soundName(i));
                })
                .setPositiveButton(R.string.add, (d, w) -> addPicture(from, soundName(chosen[0])))
                .setNegativeButton(android.R.string.cancel, null).show();
    }

    /** The list ends with "No sound". */
    static String soundName(int i) {
        return i < MagicSounds.NAMES.length ? MagicSounds.NAMES[i] : MagicSounds.NONE;
    }

    private void addPicture(Uri from, String sound) {
        View button = findViewById(R.id.add_picture);
        button.setEnabled(false);
        new Thread(() -> {
            Picture added = null;
            try {
                added = Picture.add(getApplicationContext(), from, sound);
            } catch (IOException | RuntimeException | OutOfMemoryError unreadable) {
                // Told to the person below.
            }
            Picture p = added;
            runOnUiThread(() -> {
                button.setEnabled(true);
                if (p == null) {
                    say(R.string.add_failed);
                    return;
                }
                magic.scene.autoEvery = 0;
                magic.scene.show(p);
                showRemove();
                CastleWidget.refreshAll(this);
                say(R.string.added);
            });
        }).start();
    }

    private void showRemove() {
        findViewById(R.id.remove_picture).setVisibility(magic.scene.picture().isOwn() ? View.VISIBLE : View.GONE);
    }

    private void askRemove() {
        magic.scene.autoEvery = 0;
        Picture p = magic.scene.picture();
        new AlertDialog.Builder(this).setMessage(R.string.remove_question)
                .setPositiveButton(R.string.remove, (d, w) -> {
                    magic.scene.change(1);
                    p.delete();
                    showRemove();
                    CastleWidget.refreshAll(this);
                })
                .setNegativeButton(android.R.string.cancel, null).show();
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
        Picture picture = magic.scene.picture();
        new Thread(() -> {          // decoding a full-screen picture takes a moment
            int result = R.string.wallpaper_done;
            try {
                WallpaperManager m = getSystemService(WallpaperManager.class);
                if (!picture.isOwn()) m.setResource(picture.res);
                else try (InputStream in = new FileInputStream(picture.file)) { m.setStream(in); }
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
