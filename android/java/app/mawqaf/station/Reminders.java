package app.mawqaf.station;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.util.Log;
import java.util.Calendar;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Looks at the saved deadlines a few times a day, even when the app is closed, and speaks up 14, 7, 3 and 1 days before. */
public final class Reminders extends JobService {
    private static final int JOB = 1;
    private static final String CHANNEL = "deadlines";

    private static SharedPreferences box(Context c) { return c.getSharedPreferences("reminders", Context.MODE_PRIVATE); }

    /** Keeps the list the page gives: programme, day, city and words. Nothing about the student. */
    static void keep(Context c, String json) {
        box(c).edit().putString("items", json).apply();
        JobScheduler jobs = c.getSystemService(JobScheduler.class);
        if ("[]".equals(json)) jobs.cancel(JOB);
        else if (jobs.getPendingJob(JOB) == null) {
            jobs.schedule(new JobInfo.Builder(JOB, new ComponentName(c, Reminders.class)).setPeriodic(4 * 3600000L).setPersisted(true).build());
        }
    }

    @Override public boolean onStartJob(JobParameters params) {
        try { show(this, System.currentTimeMillis()); } catch (JSONException e) { Log.w("station", "reminders", e); }
        return false;
    }

    @Override public boolean onStopJob(JobParameters params) { return true; }

    private static void show(Context c, long now) throws JSONException {
        NotificationManager phone = c.getSystemService(NotificationManager.class);
        if (!Due.awake(Calendar.getInstance().get(Calendar.HOUR_OF_DAY)) || !phone.areNotificationsEnabled()) return;
        phone.createNotificationChannel(new NotificationChannel(CHANNEL, c.getString(R.string.deadlines), NotificationManager.IMPORTANCE_DEFAULT));
        Set<String> sent = new HashSet<>(box(c).getStringSet("sent", new HashSet<>()));
        JSONArray items = new JSONArray(box(c).getString("items", "[]"));
        for (int i = 0; i < items.length(); i++) {
            JSONObject it = items.getJSONObject(i);
            String id = it.getString("id");
            long at = it.getLong("time");
            long day = it.optLong("day", Due.dayOf(at));
            int mark = Due.mark(at, day, now);
            if (mark == 0 || !Served.isId(id) || !sent.add(id + ":" + mark)) continue;
            Intent open = new Intent(c, MainActivity.class).putExtra("id", id).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            PendingIntent tap = PendingIntent.getActivity(c, id.hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            phone.notify(id, JOB, new Notification.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.bell_bus).setColor(c.getColor(R.color.teal))
                .setContentTitle(it.getString("title")).setContentText(it.getJSONObject("words").optString(String.valueOf(Due.daysLeft(day, now))))
                .setContentIntent(tap).setAutoCancel(true).build());
        }
        box(c).edit().putStringSet("sent", sent).apply();
    }
}
