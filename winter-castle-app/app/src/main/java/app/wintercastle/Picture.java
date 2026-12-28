package app.wintercastle;

import android.content.Context;
import android.content.res.Resources;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.ImageDecoder;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/** One scene and the name of its sound: either built in, or added by the owner and kept as a file. */
final class Picture {
    private static final int LONGEST_SIDE = 2800;

    static final List<Picture> BUILT_IN = Arrays.asList(
            new Picture(R.drawable.photo_castle, "castle"), new Picture(R.drawable.photo_friends, "friends"),
            new Picture(R.drawable.photo_dragon, "dragon"), new Picture(R.drawable.photo_library, "library"),
            new Picture(R.drawable.photo_stag, "stag"), new Picture(R.drawable.photo_treasure, "treasure"),
            new Picture(R.drawable.photo_phoenix, "phoenix"), new Picture(R.drawable.photo_hatchling, "hatchling"),
            new Picture(R.drawable.photo_hall, "hall"), new Picture(R.drawable.photo_eaglehorse, "eaglehorse"),
            new Picture(R.drawable.photo_owl, "owl"), new Picture(R.drawable.photo_potions, "potions"));

    final int res;
    final File file;
    final String sound;

    Picture(int res, String sound) {
        this.res = res;
        this.file = null;
        this.sound = sound;
    }

    /** File names look like 1767000000000-owl.jpg: when it was added, then its sound. */
    private Picture(File file) {
        this.res = 0;
        this.file = file;
        String n = file.getName();
        this.sound = n.substring(n.indexOf('-') + 1, n.length() - 4);
    }

    /** Stays the same between runs, unlike a resource number. */
    String key() { return file != null ? file.getName() : sound; }

    /** The picture after the one with this key; the castle if there is no such picture. */
    static Picture after(Context c, String key) {
        List<Picture> l = all(c);
        for (int i = 0; i < l.size(); i++) if (l.get(i).key().equals(key)) return l.get((i + 1) % l.size());
        return l.get(0);
    }

    boolean isOwn() { return file != null; }

    boolean same(Picture p) { return p != null && res == p.res && (file == null ? p.file == null : file.equals(p.file)); }

    private static File folder(Context c) { return new File(c.getFilesDir(), "pictures"); }

    /** The owner's pictures, newest first. */
    static List<Picture> own(Context c) {
        List<Picture> l = new ArrayList<>();
        File[] files = folder(c).listFiles((dir, name) -> name.matches("\\d+-\\w+\\.jpg"));
        if (files == null) return l;
        Arrays.sort(files, (a, b) -> b.getName().compareTo(a.getName()));
        for (File f : files) l.add(new Picture(f));
        return l;
    }

    /** The castle opens the show, the owner's pictures come next, then the rest. */
    static List<Picture> all(Context c) {
        List<Picture> l = new ArrayList<>(BUILT_IN);
        l.addAll(1, own(c));
        return l;
    }

    static int find(List<Picture> l, Picture p) {
        for (int i = 0; i < l.size(); i++) if (l.get(i).same(p)) return i;
        return 0;
    }

    /** Loads the picture, shrunk by whole steps while it still covers the given size. Null if it can't be read. */
    Bitmap load(Resources r, int coverWidth, int coverHeight) {
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inScaled = false;
        o.inJustDecodeBounds = true;
        decode(r, o);
        o.inSampleSize = Integer.highestOneBit(Math.max(1, Math.min(o.outWidth / coverWidth, o.outHeight / coverHeight)));
        o.inJustDecodeBounds = false;
        return decode(r, o);
    }

    private Bitmap decode(Resources r, BitmapFactory.Options o) {
        return file == null ? BitmapFactory.decodeResource(r, res, o) : BitmapFactory.decodeFile(file.getPath(), o);
    }

    /** Copies a picture from the gallery into the app, so it stays even if the original is deleted. */
    static Picture add(Context c, Uri from, String sound) throws IOException {
        Bitmap b = Build.VERSION.SDK_INT >= 28 ? read28(c, from) : read26(c, from);
        File dir = folder(c);
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("no folder");
        File part = new File(dir, "new.part"), done = new File(dir, System.currentTimeMillis() + "-" + sound + ".jpg");
        try (FileOutputStream out = new FileOutputStream(part)) {
            if (!b.compress(Bitmap.CompressFormat.JPEG, 92, out)) throw new IOException("can't save");
        }
        if (!part.renameTo(done)) throw new IOException("can't save");
        return new Picture(done);
    }

    @android.annotation.TargetApi(28)
    private static Bitmap read28(Context c, Uri from) throws IOException {
        return ImageDecoder.decodeBitmap(ImageDecoder.createSource(c.getContentResolver(), from), (d, info, s) -> {
            int w = info.getSize().getWidth(), h = info.getSize().getHeight();
            float k = Math.min(1, (float) LONGEST_SIDE / Math.max(w, h));
            d.setTargetSize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
            d.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
        });
    }

    private static Bitmap read26(Context c, Uri from) throws IOException {
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inJustDecodeBounds = true;
        try (InputStream in = open(c, from)) { BitmapFactory.decodeStream(in, null, o); }
        o.inSampleSize = Integer.highestOneBit(Math.max(1, (Math.max(o.outWidth, o.outHeight) - 1) / LONGEST_SIDE * 2));
        o.inJustDecodeBounds = false;
        Bitmap b;
        try (InputStream in = open(c, from)) { b = BitmapFactory.decodeStream(in, null, o); }
        if (b == null) throw new IOException("not a picture");
        int turn;
        try (InputStream in = open(c, from)) {
            switch (new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1)) {
                case ExifInterface.ORIENTATION_ROTATE_90: turn = 90; break;
                case ExifInterface.ORIENTATION_ROTATE_180: turn = 180; break;
                case ExifInterface.ORIENTATION_ROTATE_270: turn = 270; break;
                default: return b;
            }
        } catch (IOException noDetails) {
            return b;
        }
        Matrix m = new Matrix();
        m.setRotate(turn);
        return Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true);
    }

    private static InputStream open(Context c, Uri from) throws IOException {
        InputStream in = c.getContentResolver().openInputStream(from);
        if (in == null) throw new IOException("can't open");
        return in;
    }

    boolean delete() { return file != null && file.delete(); }
}
