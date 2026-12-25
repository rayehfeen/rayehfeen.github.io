package app.mawqaf.station;

/** Which file of the app answers which address, and what kind of file it is. */
final class Served {
    private Served() {}

    /** @return the file inside the app, or null when the address must not be answered */
    static String file(String path) {
        if (path == null || !path.startsWith("/") || path.contains("..") || path.contains("\\")) return null;
        String p = path.substring(1);
        return "www/" + (p.isEmpty() || p.endsWith("/") ? p + "index.html" : p);
    }

    static String type(String file) {
        switch (file.substring(file.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": case "mjs": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "woff2": return "font/woff2";
            case "txt": return "text/plain";
            default: return "application/octet-stream";
        }
    }

    static boolean isText(String type) {
        return type.startsWith("text/") || type.startsWith("application/") && !type.endsWith("octet-stream") || type.equals("image/svg+xml");
    }

    /** The one thing the app may read from the internet: the lists on our own site. */
    static boolean isList(String site, String address) {
        return !site.isEmpty() && address != null && address.startsWith(site + "/data/") && address.substring(site.length() + 6).matches("[a-z]+\\.json");
    }

    /** A plain file name, whatever was asked for. */
    static String safeName(String name) {
        String n = name == null ? "" : name.replaceAll("[^A-Za-z0-9._-]", "");
        while (n.startsWith(".")) n = n.substring(1);
        return n.isEmpty() ? "file" : n;
    }

    /** Only an id of ours may come from a tapped reminder into the page's address. */
    static boolean isId(String id) {
        return id != null && id.matches("[a-z0-9-]{2,60}");
    }
}
