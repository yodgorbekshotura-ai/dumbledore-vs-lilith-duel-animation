package app.wintercastle;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

import android.app.Application;
import android.app.NotificationManager;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.media.AudioManager;
import android.os.Looper;
import android.provider.Settings;
import android.view.View;
import android.widget.FrameLayout;

import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ServiceController;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;
import org.robolectric.shadow.api.Shadow;
import org.robolectric.shadows.ShadowCameraCharacteristics;
import org.robolectric.shadows.ShadowToast;

import java.io.File;
import java.io.FileOutputStream;
import java.time.Duration;

@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = {26, 34}, qualifiers = "w393dp-h851dp-xxhdpi")
public class AppTest {
    Application app;

    @Before public void setUp() { app = RuntimeEnvironment.getApplication(); TorchService.lit = false; }
    @After public void tearDown() { TorchService.lit = false; }

    long time;      // which half hour the widget is drawn for

    View widget(int w, int h) {
        FrameLayout box = new FrameLayout(app);
        View v = CastleWidget.build(app, w, h, time).apply(app, box);
        float d = app.getResources().getDisplayMetrics().density;
        v.measure(View.MeasureSpec.makeMeasureSpec((int) (w * d), View.MeasureSpec.EXACTLY),
                View.MeasureSpec.makeMeasureSpec((int) (h * d), View.MeasureSpec.EXACTLY));
        v.layout(0, 0, v.getMeasuredWidth(), v.getMeasuredHeight());
        return v;
    }

    void shot(View v, String name, int bg) throws Exception {
        String dir = System.getProperty("shots", "");
        if (dir.isEmpty() || android.os.Build.VERSION.SDK_INT != 34) return;
        Bitmap b = Bitmap.createBitmap(v.getWidth(), v.getHeight(), Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        c.drawColor(bg);
        v.draw(c);
        try (FileOutputStream o = new FileOutputStream(new File(dir, name + ".png"))) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
    }

    Intent opened(String what) {
        Robolectric.buildActivity(OpenActivity.class, new Intent(what)).create();
        return shadowOf(app).getNextStartedActivity();
    }

    @Test public void everyButtonHasSizeAndAnAction() {
        int[] ids = {R.id.airplane, R.id.bluetooth, R.id.data, R.id.banner, R.id.family, R.id.alarm, R.id.torch,
                R.id.owl, R.id.vol_up, R.id.vol_down, R.id.tall_art, R.id.calculator, R.id.bell};
        for (int[] s : new int[][]{{220, 250}, {340, 500}, {390, 700}}) {
            View v = widget(s[0], s[1]);
            for (int id : ids) {
                View b = v.findViewById(id);
                assertTrue(app.getResources().getResourceName(id), b.hasOnClickListeners() && b.getWidth() > 0 && b.getHeight() > 0);
            }
        }
    }

    @Test public void eachButtonSendsItsOwnIntent() {
        View v = widget(340, 500);
        int[] ids = {R.id.airplane, R.id.bluetooth, R.id.data, R.id.family, R.id.alarm, R.id.calculator, R.id.bell};
        String[] want = {OpenActivity.AIRPLANE, OpenActivity.BLUETOOTH, OpenActivity.DATA, OpenActivity.FAMILY,
                OpenActivity.ALARM, OpenActivity.CALCULATOR, OpenActivity.SILENT};
        for (int k = 0; k < ids.length; k++) {
            v.findViewById(ids[k]).performClick();
            assertEquals(want[k], shadowOf(app).getNextStartedActivity().getAction());
        }
        v.findViewById(R.id.torch).performClick();
        assertEquals(TorchService.class.getName(), shadowOf(app).getNextStartedService().getComponent().getClassName());
    }

    @Test public void oddSizesDontCrash() { widget(20, 20); widget(1200, 60); widget(60, 2000); }

    @Test public void buttonsOpenTheRightScreens() {
        assertEquals(Settings.ACTION_AIRPLANE_MODE_SETTINGS, opened(OpenActivity.AIRPLANE).getAction());
        assertEquals(Settings.ACTION_BLUETOOTH_SETTINGS, opened(OpenActivity.BLUETOOTH).getAction());
        assertEquals(android.os.Build.VERSION.SDK_INT >= 29 ? Settings.Panel.ACTION_INTERNET_CONNECTIVITY
                : Settings.ACTION_DATA_ROAMING_SETTINGS, opened(OpenActivity.DATA).getAction());
        assertEquals("android.intent.action.SHOW_ALARMS", opened(OpenActivity.ALARM).getAction());
        assertNotNull(opened(OpenActivity.FAMILY));
        assertNotNull(opened(OpenActivity.CALCULATOR));
    }

    @Test public void missingScreensGiveAMessage() {
        shadowOf(app).checkActivities(true);
        assertNull(opened(OpenActivity.CALCULATOR));
        assertEquals(app.getString(R.string.cant_open), ShadowToast.getTextOfLatestToast());
    }

    @Test public void silentAsksForAccessThenToggles() {
        AudioManager a = app.getSystemService(AudioManager.class);
        NotificationManager n = app.getSystemService(NotificationManager.class);
        shadowOf(n).setNotificationPolicyAccessGranted(false);
        assertEquals(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS, opened(OpenActivity.SILENT).getAction());
        assertEquals(AudioManager.RINGER_MODE_NORMAL, a.getRingerMode());
        shadowOf(n).setNotificationPolicyAccessGranted(true);
        assertNull(opened(OpenActivity.SILENT));
        assertEquals(AudioManager.RINGER_MODE_SILENT, a.getRingerMode());
        opened(OpenActivity.SILENT);
        assertEquals(AudioManager.RINGER_MODE_NORMAL, a.getRingerMode());
    }

    @Test public void volumeButtonsChangeMusicVolume() {
        AudioManager a = app.getSystemService(AudioManager.class);
        a.setStreamVolume(AudioManager.STREAM_MUSIC, 5, 0);
        new CastleWidget().onReceive(app, new Intent(CastleWidget.VOLUME_UP));
        assertEquals(6, a.getStreamVolume(AudioManager.STREAM_MUSIC));
        new CastleWidget().onReceive(app, new Intent(CastleWidget.VOLUME_DOWN));
        assertEquals(5, a.getStreamVolume(AudioManager.STREAM_MUSIC));
    }

    CameraManager addFlash() {
        CameraManager m = app.getSystemService(CameraManager.class);
        CameraCharacteristics cc = ShadowCameraCharacteristics.newCameraCharacteristics();
        ((ShadowCameraCharacteristics) Shadow.extract(cc)).set(CameraCharacteristics.FLASH_INFO_AVAILABLE, true);
        shadowOf(m).addCamera("0", cc);
        return m;
    }

    @Test public void torchWhenStateArrivesAfterTheTap() throws Exception { torchOnThenOff(false); }
    @Test public void torchWhenStateArrivesBeforeTheTap() throws Exception { torchOnThenOff(true); }

    void torchOnThenOff(boolean stateFirst) throws Exception {
        CameraManager m = addFlash();
        ServiceController<TorchService> s = Robolectric.buildService(TorchService.class).create();
        if (stateFirst) m.setTorchMode("0", false);   // Android reports the current state once, at either moment
        s.startCommand(0, 1);
        if (!stateFirst) m.setTorchMode("0", false);
        shadowOf(Looper.getMainLooper()).idle();
        assertTrue(shadowOf(m).getTorchMode("0"));
        assertTrue(TorchService.lit);
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMinutes(5));
        assertTrue(TorchService.lit);
        assertFalse(shadowOf(s.get()).isStoppedBySelf());
        s.startCommand(0, 2);
        shadowOf(Looper.getMainLooper()).idle();
        assertFalse(shadowOf(m).getTorchMode("0"));
        assertFalse(TorchService.lit);
        assertTrue(shadowOf(s.get()).isStoppedBySelf());
        s.destroy();
    }

    @Test public void phoneWithoutFlashGetsAMessage() {
        ServiceController<TorchService> s = Robolectric.buildService(TorchService.class).create().startCommand(0, 1);
        assertTrue(shadowOf(s.get()).isStoppedBySelf());
        assertEquals(app.getString(R.string.no_torch), ShadowToast.getTextOfLatestToast());
        s.destroy();
    }

    @Test public void placedWidgetUpdates() {
        AppWidgetManager m = AppWidgetManager.getInstance(app);
        int id = shadowOf(m).createWidget(CastleWidget.class, R.layout.widget);
        CastleWidget.refreshAll(app);
        assertNotNull(shadowOf(m).getViewFor(id).findViewById(R.id.bell));
    }

    @Test public void setupScreenOpens() throws Exception {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        a.findViewById(R.id.set_live).performClick();
        assertEquals(android.app.WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER, shadowOf(a).getNextStartedActivity().getAction());
        a.findViewById(R.id.add_widget).performClick();
        a.findViewById(R.id.allow_bell).performClick();
        assertEquals(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS, shadowOf(a).getNextStartedActivity().getAction());
    }

    @Test @Config(sdk = 34) public void pictures() throws Exception {
        shot(widget(360, 560), "widget", 0);
        shot(widget(340, 430), "widget_short", 0xFF7F9FB3);
        time = 1_800_000L * 3;
        TorchService.lit = true;
        app.getSystemService(AudioManager.class).setRingerMode(AudioManager.RINGER_MODE_SILENT);
        shot(widget(360, 560), "widget_active", 0xFF7F9FB3);
        RuntimeEnvironment.setFontScale(1.5f);
        shot(widget(280, 420), "widget_bigfont", 0xFF7F9FB3);
    }

    @Test public void everyPictureLoadsAndSwipingWrapsAround() {
        MagicScene s = new MagicScene(app, Picture.BUILT_IN.get(0));
        Bitmap b = Bitmap.createBitmap(90, 160, Bitmap.Config.ARGB_8888);
        for (int i = 0; i < Picture.BUILT_IN.size(); i++) {
            for (int f = 0; f < 15; f++) s.draw(new Canvas(b), 90, 160, .1f);
            long light = 0;
            for (int y = 0; y < 160; y += 8) for (int x = 0; x < 90; x += 6) light += b.getPixel(x, y) & 0xFF;
            assertTrue("picture " + i + " is blank", light > 2000);
            s.change(1);
        }
        assertSame(Picture.BUILT_IN.get(0), s.picture());
        s.change(-1);
        assertSame(Picture.BUILT_IN.get(Picture.BUILT_IN.size() - 1), s.picture());
    }

    @Test public void sparksFadeAndNeverPileUp() {
        MagicScene s = new MagicScene(app, Picture.BUILT_IN.get(0));
        Bitmap b = Bitmap.createBitmap(90, 160, Bitmap.Config.ARGB_8888);
        for (int i = 0; i < 500; i++) s.burst(40, 40, 24, 1);
        assertTrue(s.liveSparks() <= 220);
        for (int f = 0; f < 20; f++) s.draw(new Canvas(b), 90, 160, .1f);
        assertEquals(0, s.liveSparks());
        s.draw(new Canvas(b), 90, 160, 9999);
        s.draw(new Canvas(b), 90, 160, -5);
    }

    @Test public void liveWallpaperSurvivesHidingAndShowing() {
        MagicWallpaper w = Robolectric.buildService(MagicWallpaper.class).create().get();
        MagicWallpaper.MagicEngine e = (MagicWallpaper.MagicEngine) w.onCreateEngine();
        e.scene = new MagicScene(app, Picture.BUILT_IN.get(0));
        e.onSurfaceDestroyed(null);
        e.doFrame(1);
        assertSame(Picture.BUILT_IN.get(0), e.scene.picture());
    }

    @Test @Config(sdk = 34) public void setupPictures() throws Exception {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        MagicScene s = ((MagicView) a.findViewById(R.id.magic)).scene;
        View root = a.getWindow().getDecorView();
        Canvas c = new Canvas(Bitmap.createBitmap(root.getWidth(), root.getHeight(), Bitmap.Config.ARGB_8888));
        for (int f = 0; f < 22; f++) s.draw(c, root.getWidth(), root.getHeight(), .033f);
        shot(root, "setup_opening", 0);
        for (int f = 0; f < 80; f++) s.draw(c, root.getWidth(), root.getHeight(), .033f);
        s.burst(root.getWidth() * .6f, root.getHeight() * .45f, 40, 1.2f);
        for (int f = 0; f < 6; f++) s.draw(c, root.getWidth(), root.getHeight(), .033f);
        shot(root, "setup", 0);
    }

    @Test public void clockShowsOnTheBanner() throws Exception {
        android.app.Activity a = Robolectric.buildActivity(android.app.Activity.class).setup().get();
        View v = CastleWidget.build(app, 360, 560).apply(app, new FrameLayout(app));
        float d = app.getResources().getDisplayMetrics().density;
        a.setContentView(v, new FrameLayout.LayoutParams((int) (360 * d), (int) (560 * d)));
        shadowOf(Looper.getMainLooper()).idle();
        android.view.ViewGroup row = (android.view.ViewGroup) ((android.view.ViewGroup) ((android.view.ViewGroup) v.findViewById(R.id.banner)).getChildAt(1)).getChildAt(0);
        for (int i = 0; i < 2; i++) assertTrue(((android.widget.TextView) row.getChildAt(i)).getText().length() > 2);
        shot(v, "widget_clock", 0);
    }

    @Test @Config(sdk = 34) public void newPictures() throws Exception {
        for (int half : new int[]{2, 5}) { time = 1_800_000L * half; shot(widget(360, 560), "new_widget" + half, 0xFF1A1040); }
        MagicScene s = new MagicScene(app, Picture.BUILT_IN.get(0));
        for (int i = 0; i < Picture.BUILT_IN.size(); i++) {
            Bitmap b = Bitmap.createBitmap(540, 1200, Bitmap.Config.ARGB_8888);
            for (int f = 0; f < 30; f++) s.draw(new Canvas(b), 540, 1200, .1f);
            android.widget.ImageView v = new android.widget.ImageView(app);
            v.setImageBitmap(b);
            v.layout(0, 0, 540, 1200);
            shot(v, "scene" + (char) ('a' + i), 0);
            s.change(1);
        }
    }

    /** Records what SoundPool is asked to play. */
    @org.robolectric.annotation.Implements(android.media.SoundPool.class)
    public static class Speaker extends org.robolectric.shadows.ShadowSoundPool {
        static final java.util.List<Integer> resources = new java.util.ArrayList<>();
        private final java.util.Map<Integer, Integer> ids = new java.util.HashMap<>();
        @org.robolectric.annotation.Implementation protected int load(Context c, int res, int priority) {
            ids.put(ids.size() + 1, res);
            return ids.size();
        }
        @org.robolectric.annotation.Implementation protected int play(int id, float l, float r, int p, int loop, float rate) {
            resources.add(ids.get(id));
            return 1;
        }
    }

    void tap(View v, float fromX, float toX) {
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(400));
        v.dispatchTouchEvent(android.view.MotionEvent.obtain(0, 0, 0, fromX, 300, 0));
        v.dispatchTouchEvent(android.view.MotionEvent.obtain(0, 50, 1, toX, 300, 0));
    }

    @Test @Config(sdk = {26, 34}, shadows = Speaker.class) public void picturesMakeTheirOwnSound() {
        for (Picture p : Picture.BUILT_IN) {       // photo_owl goes with snd_owl, and so on
            assertEquals("photo_" + p.sound, app.getResources().getResourceEntryName(p.res));
            assertTrue(java.util.Arrays.asList(MagicSounds.NAMES).contains(p.sound));
        }
        for (int i = 0; i < MagicSounds.NAMES.length; i++)
            assertEquals("snd_" + MagicSounds.NAMES[i], app.getResources().getResourceEntryName(MagicSounds.FILES[i]));
        assertEquals(MagicSounds.NAMES.length + 1, app.getResources().getStringArray(R.array.sound_names).length);
        Speaker.resources.clear();
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        View v = a.findViewById(R.id.magic);
        tap(v, 100, 105);
        tap(v, 900, 100);
        tap(v, 100, 105);
        assertEquals(java.util.Arrays.asList(R.raw.snd_castle, R.raw.snd_swipe, R.raw.snd_friends), Speaker.resources);

        Speaker.resources.clear();
        app.getSystemService(AudioManager.class).setRingerMode(AudioManager.RINGER_MODE_SILENT);
        tap(v, 100, 105);
        app.getSystemService(AudioManager.class).setRingerMode(AudioManager.RINGER_MODE_NORMAL);
        a.findViewById(R.id.sounds).performClick();
        assertEquals(app.getString(R.string.sounds_off), ((android.widget.Button) a.findViewById(R.id.sounds)).getText().toString());
        tap(v, 100, 105);
        assertTrue("silent phone or sounds off", Speaker.resources.isEmpty());
        a.findViewById(R.id.sounds).performClick();
        tap(v, 100, 105);
        assertEquals(1, Speaker.resources.size());
    }

    @Test @Config(sdk = {26, 34}, shadows = Speaker.class) public void wallpaperSoundsOnlyOnEmptySpaceTaps() {
        MagicWallpaper w = Robolectric.buildService(MagicWallpaper.class).create().get();
        MagicWallpaper.MagicEngine e = (MagicWallpaper.MagicEngine) w.onCreateEngine();
        e.scene = new MagicScene(app, Picture.BUILT_IN.get(2));
        e.sounds = new MagicSounds(app);
        Speaker.resources.clear();
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(400));
        e.onTouchEvent(android.view.MotionEvent.obtain(0, 0, 0, 100, 300, 0));
        e.onCommand("android.wallpaper.touch", 1, 1, 0, null, false);
        assertTrue(Speaker.resources.isEmpty());
        e.onCommand(android.app.WallpaperManager.COMMAND_TAP, 1, 1, 0, null, false);
        assertEquals(java.util.Arrays.asList(R.raw.snd_dragon), Speaker.resources);
        e.sounds.release();
        e.onCommand(android.app.WallpaperManager.COMMAND_TAP, 1, 1, 0, null, false);
    }

    android.net.Uri galleryPicture(int w, int h) throws Exception {
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        b.eraseColor(0xFFCC2288);
        File f = File.createTempFile("gallery", ".png");
        try (FileOutputStream o = new FileOutputStream(f)) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
        return android.net.Uri.fromFile(f);
    }

    @Test @Config(sdk = {26, 34}) public void ownPicturesAreKeptShownAndRemoved() throws Exception {
        assertEquals(12, Picture.all(app).size());
        Picture one = Picture.add(app, galleryPicture(900, 1600), "wolf");
        Thread.sleep(3);
        Picture two = Picture.add(app, galleryPicture(6000, 400), MagicSounds.NONE);
        java.util.List<Picture> all = Picture.all(app);
        assertEquals(14, all.size());
        assertTrue(all.get(0).same(Picture.BUILT_IN.get(0)) && all.get(1).same(two) && all.get(2).same(one));
        assertEquals("wolf", all.get(2).sound);
        Bitmap wide = all.get(1).load(app.getResources(), 1, 400);
        assertTrue("" + wide.getWidth(), wide.getWidth() <= 3000);
        for (int k = 0; k < 14; k++) { time = 1_800_000L * k; widget(340, 500); }

        MagicScene s = new MagicScene(app, all.get(0));
        s.change(2);
        assertTrue(s.picture().same(one));
        Bitmap b = Bitmap.createBitmap(90, 160, Bitmap.Config.ARGB_8888);
        for (int f = 0; f < 15; f++) s.draw(new Canvas(b), 90, 160, .1f);
        assertTrue(android.graphics.Color.red(b.getPixel(45, 80)) > 150);
        assertTrue(one.delete());
        new MagicScene(app, one).draw(new Canvas(b), 90, 160, .1f);     // file gone: falls back, no crash
        s.change(1);
        assertFalse(s.picture().same(one));
        assertTrue(two.delete());
        assertEquals(12, Picture.all(app).size());
    }

    @Test @Config(sdk = {26, 34}) public void brokenFilesAreRefused() throws Exception {
        File f = File.createTempFile("broken", ".jpg");
        try (FileOutputStream o = new FileOutputStream(f)) { o.write("not a picture".getBytes()); }
        try {
            Picture.add(app, android.net.Uri.fromFile(f), "owl");
            fail("accepted a broken file");
        } catch (java.io.IOException | RuntimeException expected) { }
        assertEquals(12, Picture.all(app).size());
    }

    @Test @Config(sdk = {26, 34}, shadows = Speaker.class) public void addingThroughTheButton() throws Exception {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        View remove = a.findViewById(R.id.remove_picture);
        assertEquals(View.GONE, remove.getVisibility());
        a.findViewById(R.id.add_picture).performClick();
        assertEquals(Intent.ACTION_GET_CONTENT, shadowOf(a).getNextStartedActivity().getAction());
        a.onActivityResult(MainActivity.PICK, android.app.Activity.RESULT_CANCELED, null);
        assertNull(org.robolectric.shadows.ShadowAlertDialog.getLatestAlertDialog());
        a.onActivityResult(MainActivity.PICK, android.app.Activity.RESULT_OK, new Intent().setData(galleryPicture(900, 1600)));
        android.app.AlertDialog d = org.robolectric.shadows.ShadowAlertDialog.getLatestAlertDialog();
        Speaker.resources.clear();
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(400));
        shadowOf(d).clickOnItem(15);
        assertEquals(java.util.Arrays.asList(R.raw.snd_wolf), Speaker.resources);
        d.getButton(-1).performClick();
        MagicScene s = ((MagicView) a.findViewById(R.id.magic)).scene;
        for (int i = 0; i < 200 && !s.picture().isOwn(); i++) { Thread.sleep(20); shadowOf(Looper.getMainLooper()).idle(); }
        assertEquals("wolf", s.picture().sound);
        assertEquals(View.VISIBLE, remove.getVisibility());
        View root = a.getWindow().getDecorView();
        root.measure(View.MeasureSpec.makeMeasureSpec(root.getWidth(), View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(root.getHeight(), View.MeasureSpec.EXACTLY));
        root.layout(0, 0, root.getWidth(), root.getHeight());
        Canvas c = new Canvas(Bitmap.createBitmap(root.getWidth(), root.getHeight(), Bitmap.Config.ARGB_8888));
        for (int f = 0; f < 90; f++) s.draw(c, root.getWidth(), root.getHeight(), .033f);
        shot(root, "own", 0);
        remove.performClick();
        org.robolectric.shadows.ShadowAlertDialog.getLatestAlertDialog().getButton(-1).performClick();
        shadowOf(Looper.getMainLooper()).idle();
        assertFalse(s.picture().isOwn());
        assertEquals(View.GONE, remove.getVisibility());
        assertEquals(12, Picture.all(app).size());
    }

    void play(MagicScene s, float seconds) throws Exception {
        Canvas c = new Canvas(Bitmap.createBitmap(90, 160, Bitmap.Config.ARGB_8888));
        for (float at = 0; at < seconds; at += .1f) s.draw(c, 90, 160, .1f);
        Picture was = s.picture();
        for (int i = 0; i < 100 && s.picture() == was; i++) { Thread.sleep(10); s.draw(c, 90, 160, 0); }
    }

    @Test @Config(sdk = {26, 34}) public void picturesMoveOnByThemselves() throws Exception {
        MagicScene s = new MagicScene(app, Picture.BUILT_IN.get(0));
        s.autoEvery = 7;
        int[] calls = {0};
        s.onAuto = () -> calls[0]++;
        for (int i = 1; i <= 12; i++) {
            play(s, 7.5f);
            assertTrue("step " + i + " is " + s.picture().key(), s.picture().same(Picture.BUILT_IN.get(i % 12)));
        }
        assertEquals(12, calls[0]);
        s.autoEvery = 0;
        play(s, 30);
        assertTrue(s.picture().same(Picture.BUILT_IN.get(0)));
    }

    @Test @Config(sdk = {26, 34}) public void arrowsChooseAndStopTheShow() {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
        MagicScene s = ((MagicView) a.findViewById(R.id.magic)).scene;
        assertTrue(s.autoEvery > 0);
        a.findViewById(R.id.next).performClick();
        a.findViewById(R.id.next).performClick();
        assertEquals("dragon", s.picture().sound);
        a.findViewById(R.id.previous).performClick();
        assertEquals("friends", s.picture().sound);
        assertEquals(0, s.autoEvery, 0);
    }

    @Test @Config(sdk = {26, 34}) public void wallpaperCarriesOnAfterARestart() {
        assertEquals("castle", Picture.after(app, "").key());
        assertEquals("friends", Picture.after(app, "castle").key());
        assertEquals("castle", Picture.after(app, "potions").key());
        assertEquals("castle", Picture.after(app, "1-gone.jpg").key());
        MagicWallpaper w = Robolectric.buildService(MagicWallpaper.class).create().get();
        for (String want : new String[]{"castle", "friends", "dragon"}) {       // each new engine is a restart
            MagicWallpaper.MagicEngine e = w.new MagicEngine() {
                @Override public boolean isPreview() { return false; }     // there is no real window here
            };
            e.begin();
            assertEquals(want, e.scene.picture().key());
        }
    }

    @Test @Config(sdk = {26, 34}) public void owlOnTheWidgetChangesPictures() {
        AppWidgetManager m = AppWidgetManager.getInstance(app);
        shadowOf(m).createWidget(CastleWidget.class, R.layout.widget);
        new CastleWidget().onReceive(app, new Intent(CastleWidget.NEXT));
        new CastleWidget().onReceive(app, new Intent(CastleWidget.NEXT));
        assertEquals(2, app.getSharedPreferences("magic", 0).getInt("turns", 0));
    }
}
