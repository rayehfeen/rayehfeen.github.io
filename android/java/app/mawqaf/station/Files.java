package app.mawqaf.station;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;

/** Lends one file at a time to the app the student picks, such as the calendar. */
public final class Files extends ContentProvider {
    static Uri lend(Context c, String name, byte[] data) throws IOException {
        File f = new File(folder(c), Served.safeName(name));
        try (FileOutputStream out = new FileOutputStream(f)) { out.write(data); }
        return new Uri.Builder().scheme("content").authority("app.mawqaf.station.files").appendPath(f.getName()).build();
    }

    private static File folder(Context c) throws IOException {
        File dir = new File(c.getCacheDir(), "lent");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("no folder");
        return dir;
    }

    private File find(Uri uri) throws FileNotFoundException {
        try {
            File f = new File(folder(getContext()), Served.safeName(uri.getLastPathSegment()));
            if (f.isFile()) return f;
        } catch (IOException e) { /* reported below */ }
        throw new FileNotFoundException(uri.toString());
    }

    @Override public boolean onCreate() { return true; }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        return ParcelFileDescriptor.open(find(uri), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public String getType(Uri uri) {
        return String.valueOf(uri.getLastPathSegment()).endsWith(".ics") ? "text/calendar" : "application/octet-stream";
    }

    @Override public Cursor query(Uri uri, String[] columns, String where, String[] args, String order) {
        String[] want = columns == null ? new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE} : columns;
        MatrixCursor table = new MatrixCursor(want, 1);
        try {
            File f = find(uri);
            Object[] row = new Object[want.length];
            for (int i = 0; i < want.length; i++) {
                if (OpenableColumns.DISPLAY_NAME.equals(want[i])) row[i] = f.getName();
                else if (OpenableColumns.SIZE.equals(want[i])) row[i] = f.length();
            }
            table.addRow(row);
        } catch (FileNotFoundException e) { /* an empty table */ }
        return table;
    }

    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String where, String[] args) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String where, String[] args) { throw new UnsupportedOperationException(); }
}
