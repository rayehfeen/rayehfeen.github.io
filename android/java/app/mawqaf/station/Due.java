package app.mawqaf.station;

/** When to speak up about a deadline. The same rule as dueReminders in public/js/core/plan.js; `npm run android` compares the two. */
final class Due {
    static final long DAY = 86400000L;
    private static final int[] MARKS = {1, 3, 7, 14};

    private Due() {}

    static int daysLeft(long at, long now) {
        return (int) Math.ceil((at - now) / (double) DAY);
    }

    /** @return the mark this deadline has reached, or 0 when it is too early or already over */
    static int mark(long at, long now) {
        if (at <= now) return 0;
        int left = daysLeft(at, now);
        for (int m : MARKS) if (left <= m) return m;
        return 0;
    }

    /** Nobody wants a reminder at night. */
    static boolean awake(int hour) {
        return hour >= 9 && hour < 21;
    }
}
