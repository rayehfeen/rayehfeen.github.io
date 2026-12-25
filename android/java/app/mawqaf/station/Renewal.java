package app.mawqaf.station;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Brings the pages up to date from our own site, so nobody has to install the app again.
 * A new copy is downloaded beside the one in use, every file is checked against the list, and the whole of it takes over at once.
 * A copy that does not open is thrown away, and what was packed in the app is always there underneath.
 * Nothing here is Android's own, so android/test/RenewalCheck.java can try it on a computer.
 */
final class Renewal {
    /** What this app can do for the pages. tools/phone-list.mjs says what the pages need. */
    static final int PHONE = 1;

    /** Reads one file of the site. */
    interface Site { InputStream open(String path) throws IOException; }

    private static final int MOST = 12_000_000;
    private static final Object LOCK = new Object();
    private static final AtomicBoolean BUSY = new AtomicBoolean();

    /** A list of files: what each is called, its fingerprint and its size. */
    private static final class Pack {
        long made;
        int needs;
        String text;
        final Map<String, String> sha = new TreeMap<>();
        final Map<String, Integer> size = new TreeMap<>();

        /** The fingerprints of the pages alone. Lists of opportunities and the front pages change every day without being a new version. */
        Map<String, String> pages() {
            Map<String, String> m = new TreeMap<>();
            for (Map.Entry<String, String> f : sha.entrySet()) if (!f.getKey().startsWith("data/") && (!f.getKey().endsWith(".html") || f.getKey().startsWith("app/"))) m.put(f.getKey(), f.getValue());
            return m;
        }

        static Pack read(String text) throws IOException {
            Pack p = new Pack();
            p.text = text;
            String[] lines = text.split("\n");
            int n = lines.length;
            if (n < 5 || !text.endsWith("\n") || !lines[0].equals("station 1") || !lines[1].matches("made \\d{1,12}") || !lines[2].matches("needs \\d{1,4}") || !lines[n - 1].equals("end " + (n - 4))) throw new IOException("not our list");
            p.made = Long.parseLong(lines[1].substring(5));
            p.needs = Integer.parseInt(lines[2].substring(6));
            for (int i = 3; i < n - 1; i++) {
                String[] f = lines[i].split(" ");
                if (f.length != 3 || !f[0].matches("[0-9a-f]{64}") || !f[1].matches("\\d{1,8}") || !f[2].matches("[A-Za-z0-9][A-Za-z0-9._-]*(/[A-Za-z0-9][A-Za-z0-9._-]*)*")) throw new IOException("a line we cannot read");
                p.sha.put(f[2], f[0]);
                p.size.put(f[2], Integer.parseInt(f[1]));
            }
            if (!p.sha.containsKey("app/index.html") || !p.sha.containsKey("js/app.js")) throw new IOException("a list without the station");
            return p;
        }
    }

    private final File dir;
    private final Pack packed;
    /** The downloaded copy in use, or null while the packed one is. */
    private volatile Pack now;

    Renewal(File dir, String packedList) {
        this.dir = dir;
        Pack p = null;
        try { p = Pack.read(packedList); } catch (IOException e) { /* an app without its list never renews itself */ }
        packed = p;
    }

    /** Chooses the copy to show. Called before the page is opened. */
    void open() {
        synchronized (LOCK) {
            now = null;
            if (packed == null || !dir.isDirectory() && !dir.mkdirs()) return;
            Pack next = usable("next.txt");
            if (next != null && move(file("next.txt"), file("now.txt"))) file("tries.txt").delete();
            Pack p = usable("now.txt");
            if (p == null) return;
            int tries = tries();
            if (tries >= 3) { refuse(p); return; }
            try { write("tries.txt", String.valueOf(tries + 1).getBytes(StandardCharsets.UTF_8)); } catch (IOException e) { return; }
            now = p;
        }
    }

    boolean renewed() { return now != null; }

    /** The page opened, so this copy is good. */
    void started() { synchronized (LOCK) { file("tries.txt").delete(); } }

    /** The page did not open: back to what was packed, and never this copy again. */
    void refuse() { synchronized (LOCK) { if (now != null) refuse(now); } }

    private void refuse(Pack p) {
        now = null;
        try { write("bad.txt", p.text.getBytes(StandardCharsets.UTF_8)); } catch (IOException e) { /* then it may be tried once more */ }
        file("now.txt").delete();
        file("tries.txt").delete();
    }

    /** @return the downloaded file for this page, or null when the packed one is right */
    File find(String path) {
        Pack p = now;
        String sha = p == null ? null : p.sha.get(path);
        return sha == null || sha.equals(packed.sha.get(path)) ? null : file(sha);
    }

    /** @return "new" when changed pages wait for the next opening, "quiet" when only lists changed, "" when nothing waits */
    String ready() {
        synchronized (LOCK) {
            Pack next = packed == null ? null : usable("next.txt");
            return next == null ? "" : next.pages().equals(inUse().pages()) ? "quiet" : "new";
        }
    }

    /** Looks for a newer copy and downloads what changed. Slow: never on the screen's own thread. @return what ready() says, or "old" when the pages need a newer app */
    String check(Site site) {
        if (packed == null || !BUSY.compareAndSet(false, true)) return "";
        try {
            Pack p = Pack.read(new String(read(site.open("phone.txt"), 200_000), StandardCharsets.UTF_8));
            synchronized (LOCK) {
                Pack next = usable("next.txt");
                if (p.made <= Math.max(inUse().made, next == null ? 0 : next.made) || p.sha.equals((next == null ? inUse() : next).sha)) return ready();
                Pack bad = kept("bad.txt");
                if (bad != null && bad.pages().equals(p.pages())) return ready();
            }
            if (p.needs > PHONE) return "old";
            for (Map.Entry<String, String> f : p.sha.entrySet()) {
                String sha = f.getValue();
                int size = p.size.get(f.getKey());
                if (sha.equals(packed.sha.get(f.getKey())) || file(sha).length() == size && file(sha).isFile()) continue;
                byte[] data = read(site.open(f.getKey() + "?v=" + sha.substring(0, 12)), size);
                if (!sha.equals(fingerprint(data))) throw new IOException("not the file the list names: " + f.getKey());
                write(sha, data);
            }
            synchronized (LOCK) {
                write("next.txt", p.text.getBytes(StandardCharsets.UTF_8));
                sweep();
                return ready();
            }
        } catch (IOException | RuntimeException e) {
            // No internet, or the site was being published. The next opening asks again.
            return "";
        } finally { BUSY.set(false); }
    }

    private Pack inUse() { Pack p = now; return p == null ? packed : p; }

    private File file(String name) { return new File(dir, name); }

    private Pack kept(String name) {
        if (!file(name).isFile()) return null;
        try (InputStream in = new FileInputStream(file(name))) { return Pack.read(new String(read(in, 200_000), StandardCharsets.UTF_8)); } catch (IOException e) { return null; }
    }

    /** A kept list, if it is newer than the packed one, this app can show it, and every file it needs is here. Any other is thrown away. */
    private Pack usable(String name) {
        Pack p = kept(name);
        boolean good = p != null && p.made > packed.made && p.needs <= PHONE;
        if (good) for (Map.Entry<String, String> f : p.sha.entrySet()) if (!f.getValue().equals(packed.sha.get(f.getKey())) && file(f.getValue()).length() != p.size.get(f.getKey())) good = false;
        if (!good) file(name).delete();
        return good ? p : null;
    }

    private int tries() {
        try (InputStream in = new FileInputStream(file("tries.txt"))) { return Integer.parseInt(new String(read(in, 9), StandardCharsets.UTF_8)); } catch (IOException | NumberFormatException e) { return 0; }
    }

    /** Clears the files neither copy uses. */
    private void sweep() {
        Set<String> used = new HashSet<>(inUse().sha.values());
        for (String name : new String[] {"now.txt", "next.txt"}) { Pack p = kept(name); if (p != null) used.addAll(p.sha.values()); }
        File[] all = dir.listFiles();
        if (all != null) for (File f : all) if (f.getName().endsWith(".part") || f.getName().length() == 64 && !used.contains(f.getName())) f.delete();
    }

    private static byte[] read(InputStream from, int most) throws IOException {
        try (InputStream in = from) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] some = new byte[16384];
            for (int n; (n = in.read(some)) > 0; ) {
                out.write(some, 0, n);
                if (out.size() > Math.min(most, MOST)) throw new IOException("longer than it should be");
            }
            return out.toByteArray();
        }
    }

    /** Written beside, then renamed, so a phone that dies in the middle never leaves half a file under a real name. */
    private void write(String name, byte[] data) throws IOException {
        File part = file(name + ".part");
        try (FileOutputStream out = new FileOutputStream(part)) { out.write(data); out.getFD().sync(); }
        if (!move(part, file(name))) throw new IOException("cannot keep " + name);
    }

    /** A phone replaces the old file in one step. Windows, where this is tried, wants it gone first. */
    private static boolean move(File from, File to) { return from.renameTo(to) || to.delete() && from.renameTo(to); }

    private static String fingerprint(byte[] data) {
        try {
            StringBuilder hex = new StringBuilder();
            for (byte b : MessageDigest.getInstance("SHA-256").digest(data)) hex.append(Character.forDigit(b >> 4 & 15, 16)).append(Character.forDigit(b & 15, 16));
            return hex.toString();
        } catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
}
