package app.mawqaf.station;

import java.util.TimeZone;

/** When to speak up about a deadline. The same rule as dueReminders in public/js/core/plan.js; `npm run android` compares the two. */
final class Due {
    static final long DAY = 86400000L;
    private static final int[] MARKS = {1, 3, 7, 14};

    private Due() {}

    /** The number of the date here, counted in days. */
    static long dayOf(long at) {
        return Math.floorDiv(at + TimeZone.getDefault().getOffset(at), DAY);
    }

    /** Days between today's date and the date on the page, the way people count. */
    static int daysLeft(long day, long now) {
        return (int) (day - dayOf(now));
    }

    /** @return the mark this deadline has reached, or 0 when it is too early or already over */
    static int mark(long at, long day, long now) {
        if (at <= now) return 0;
        int left = daysLeft(day, now);
        for (int m : MARKS) if (left <= m) return m;
        return 0;
    }

    /** Nobody wants a reminder at night. */
    static boolean awake(int hour) {
        return hour >= 9 && hour < 21;
    }
}
