package app.wintercastle;

import android.content.Context;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.SoundPool;
import android.os.SystemClock;

import java.util.Arrays;
import java.util.Random;

/** Plays each picture's own sound. Quiet when switched off, or when the phone is on silent or vibrate. */
class MagicSounds {
    /** Names are stored with the owner's pictures, so never rename one. Same order as R.array.sound_names. */
    static final String[] NAMES = {"castle", "friends", "dragon", "library", "stag",
            "treasure", "phoenix", "hatchling", "hall", "eaglehorse",
            "owl", "potions", "unicorn", "sea", "train",
            "wolf", "fairies"};
    static final int[] FILES = {R.raw.snd_castle, R.raw.snd_friends, R.raw.snd_dragon, R.raw.snd_library, R.raw.snd_stag,
            R.raw.snd_treasure, R.raw.snd_phoenix, R.raw.snd_hatchling, R.raw.snd_hall, R.raw.snd_eaglehorse,
            R.raw.snd_owl, R.raw.snd_potions, R.raw.snd_unicorn, R.raw.snd_sea, R.raw.snd_train,
            R.raw.snd_wolf, R.raw.snd_fairies};
    static final String NONE = "none";
    private static final long GAP_MS = 150;

    private final Context context;
    private final Random random = new Random();
    private final int[] loaded = new int[FILES.length];
    private final int swipe;
    private SoundPool pool;
    private long lastAt = -GAP_MS;

    MagicSounds(Context c) {
        context = c;
        pool = new SoundPool.Builder().setMaxStreams(4).setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_GAME)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()).build();
        for (int i = 0; i < loaded.length; i++) loaded[i] = pool.load(c, FILES[i], 1);
        swipe = pool.load(c, R.raw.snd_swipe, 1);
    }

    private static SharedPreferences settings(Context c) {
        return c.getSharedPreferences("magic", Context.MODE_PRIVATE);
    }

    static boolean on(Context c) {
        return settings(c).getBoolean("sounds", true);
    }

    static void setOn(Context c, boolean on) {
        settings(c).edit().putBoolean("sounds", on).apply();
    }

    void touch(String name) {
        int i = Arrays.asList(NAMES).indexOf(name);
        if (i >= 0) play(loaded[i]);
    }

    void swipe() { play(swipe); }

    private void play(int sound) {
        long now = SystemClock.elapsedRealtime();
        if (pool == null || now - lastAt < GAP_MS || !on(context)
                || context.getSystemService(AudioManager.class).getRingerMode() != AudioManager.RINGER_MODE_NORMAL) return;
        lastAt = now;
        // A slightly different pitch each time keeps repeated taps from sounding mechanical.
        pool.play(sound, .8f, .8f, 1, 0, .95f + random.nextFloat() * .1f);
    }

    void release() {
        if (pool != null) pool.release();
        pool = null;
    }
}
