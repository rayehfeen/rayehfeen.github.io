package app.mawqaf.station;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/** Tries the app's self-update on this computer, with a made-up site, and with a real one when its address and folder are given. */
final class RenewalCheck {
    private static final Map<String, byte[]> SITE = new TreeMap<>();
    private static final List<String> ASKED = new ArrayList<>();
    private static File dir;
    private static int count;

    private static byte[] b(String s) { return s.getBytes(StandardCharsets.UTF_8); }
    private static void must(boolean ok, String what) { if (!ok) throw new AssertionError(what); count++; }

    private static InputStream get(String path) throws IOException {
        String p = path.replaceAll("\\?.*", "");
        ASKED.add(p);
        if (!SITE.containsKey(p)) throw new IOException("404 " + p);
        return new ByteArrayInputStream(SITE.get(p));
    }

    private static String list(long made, int needs, Map<String, byte[]> files) throws Exception {
        StringBuilder s = new StringBuilder("station 1\nmade " + made + "\nneeds " + needs + "\n");
        for (Map.Entry<String, byte[]> f : files.entrySet()) {
            StringBuilder hex = new StringBuilder();
            for (byte x : MessageDigest.getInstance("SHA-256").digest(f.getValue())) hex.append(String.format("%02x", x));
            s.append(hex).append(' ').append(f.getValue().length).append(' ').append(f.getKey()).append('\n');
        }
        return s + "end " + files.size() + "\n";
    }

    private static Map<String, byte[]> files(String app, String data) {
        Map<String, byte[]> m = new TreeMap<>();
        m.put("app/index.html", b("<p>")); m.put("js/app.js", b(app)); m.put("data/fresh.json", b(data));
        return m;
    }

    private static void publish(long made, int needs, Map<String, byte[]> files) throws Exception {
        SITE.clear(); SITE.putAll(files); SITE.put("phone.txt", b(list(made, needs, files))); ASKED.clear();
    }

    private static void fresh() throws IOException {
        dir = Files.createTempDirectory("renewal").toFile();
    }

    private static String shown(Renewal r, String path) throws IOException {
        File f = r.find(path);
        return f == null ? "packed" : new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8);
    }

    private static Renewal start(String packed) { Renewal r = new Renewal(dir, packed); r.open(); return r; }

    public static void main(String[] args) throws Exception {
        String packed = list(100, 1, files("one", "[1]"));

        fresh();
        Renewal r = start(packed);
        must(shown(r, "js/app.js").equals("packed"), "a new app shows what was packed");
        publish(100, 1, files("one", "[1]"));
        must(r.check(RenewalCheck::get).isEmpty() && ASKED.size() == 1, "nothing new: only the list is read");
        publish(200, 1, files("one", "[1]"));
        must(r.check(RenewalCheck::get).isEmpty() && ASKED.size() == 1, "a later list with the same files is nothing new");

        publish(210, 1, files("two", "[1]"));
        must(r.check(RenewalCheck::get).equals("new"), "changed pages are new");
        must(ASKED.toString().equals("[phone.txt, js/app.js]"), "only the changed file is downloaded: " + ASKED);
        must(shown(r, "js/app.js").equals("packed"), "nothing changes under an open page");
        must(r.ready().equals("new"), "it waits");
        r = start(packed);
        must(shown(r, "js/app.js").equals("two") && shown(r, "app/index.html").equals("packed"), "the next opening shows it, and the rest stays packed");
        must(shown(r, "js/other.js").equals("packed"), "a file the list does not name is not ours");
        r.started();

        publish(220, 1, files("two", "[1,2]"));
        must(r.check(RenewalCheck::get).equals("quiet"), "new opportunities alone do not interrupt anyone");
        r = start(packed); r.started();
        must(shown(r, "data/fresh.json").equals("[1,2]") && shown(r, "js/app.js").equals("two"), "and they join what was there");
        must(!ASKED.contains("js/app.js"), "a file we have is not downloaded twice");
        publish(230, 1, files("two", "[1,2,3]"));
        r.check(RenewalCheck::get);
        int kept = 0;
        for (File f : dir.listFiles()) if (f.getName().length() == 64) kept++;
        must(kept == 3, "old files are cleared: " + kept);

        // A site caught in the middle of publishing, a cut line, a changed file.
        fresh(); r = start(packed);
        publish(300, 1, files("three", "[1]")); SITE.put("js/app.js", b("thief"));
        must(r.check(RenewalCheck::get).isEmpty(), "a file that is not the one named is refused");
        must(shown(start(packed), "js/app.js").equals("packed"), "and nothing is shown of it");
        publish(300, 1, files("three", "[1]")); SITE.remove("js/app.js");
        must(r.check(RenewalCheck::get).isEmpty(), "a missing file stops it");
        String whole = new String(SITE.get("phone.txt"), StandardCharsets.UTF_8);
        for (String bad : new String[] {whole.substring(0, whole.length() - 8), "", "<html>404", whole.replace("js/app.js", "../app.js"), whole.replace("js/app.js", "/js/app.js"), whole.replace("app/index.html", "app/other.html"), whole.replace("station 1", "station 2")}) {
            SITE.put("phone.txt", b(bad)); ASKED.clear();
            must(r.check(RenewalCheck::get).isEmpty() && ASKED.size() == 1, "a wrong list is not followed");
        }

        // A copy that does not open three times is thrown away and never taken again, even if only the opportunities in it change.
        fresh(); r = start(packed);
        publish(400, 1, files("broken", "[1]")); r.check(RenewalCheck::get);
        must(shown(start(packed), "js/app.js").equals("broken"), "first try");
        must(shown(start(packed), "js/app.js").equals("broken"), "second try, in case the student closed it early");
        must(shown(start(packed), "js/app.js").equals("broken"), "and a third");
        r = start(packed);
        must(shown(r, "js/app.js").equals("packed"), "then back to what was packed");
        publish(410, 1, files("broken", "[1,2]"));
        must(r.check(RenewalCheck::get).isEmpty(), "the same broken pages are not taken again");
        publish(420, 1, files("mended", "[1,2]"));
        must(r.check(RenewalCheck::get).equals("new"), "mended pages are");
        r = start(packed); r.refuse();
        must(shown(r, "js/app.js").equals("packed") && shown(start(packed), "js/app.js").equals("packed"), "the page's own silence throws it away at once");

        // A newer app file from the site always beats an older download.
        fresh(); r = start(packed);
        publish(500, 1, files("five", "[1]")); r.check(RenewalCheck::get);
        r = start(packed); r.started();
        must(shown(r, "js/app.js").equals("five"), "downloaded");
        must(shown(start(list(600, 1, files("six", "[1]"))), "js/app.js").equals("packed"), "a newer app shows its own pages");
        fresh(); r = start(packed);
        publish(500, 1, files("five", "[1]")); r.check(RenewalCheck::get);
        must(shown(start(list(600, 1, files("six", "[1]"))), "js/app.js").equals("packed"), "even when the older one was waiting");

        // Pages that need more than this app can do.
        fresh(); r = start(packed);
        publish(700, Renewal.PHONE + 1, files("seven", "[1]"));
        must(r.check(RenewalCheck::get).equals("old") && ASKED.size() == 1 && r.ready().isEmpty(), "an old app is told, and takes nothing");

        // The phone lost one of the files.
        fresh(); r = start(packed);
        publish(800, 1, files("eight", "[8]")); r.check(RenewalCheck::get);
        r = start(packed); r.started();
        must(r.find("js/app.js").delete(), "one file lost");
        must(shown(start(packed), "data/fresh.json").equals("packed"), "half a copy is never shown");

        if (args.length == 2) {
            fresh(); r = start(new String(Files.readAllBytes(new File(args[1]).toPath()), StandardCharsets.UTF_8));
            String said = r.check((p) -> new URL(args[0] + "/" + p).openStream());
            System.out.println("real site: " + said + " " + dir);
            r = start(new String(Files.readAllBytes(new File(args[1]).toPath()), StandardCharsets.UTF_8));
            System.out.println("app.js: " + shown(r, "js/app.js").length() + " letters");
        }
        System.out.println(count + " checks of the self-update");
    }
}
