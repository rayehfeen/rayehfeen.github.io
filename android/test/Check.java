package app.mawqaf.station;

import java.util.Scanner;

/** Runs the app's plain rules on this computer: one question a line in, one answer a line out. */
final class Check {
    public static void main(String[] args) {
        StringBuilder out = new StringBuilder();
        try (Scanner in = new Scanner(System.in, "UTF-8")) {
            while (in.hasNextLine()) {
                String[] q = in.nextLine().split("\t", -1);
                switch (q[0]) {
                    case "due": out.append(Due.mark(Long.parseLong(q[1]), Long.parseLong(q[2]), Long.parseLong(q[3]))).append(' ').append(Due.daysLeft(Long.parseLong(q[2]), Long.parseLong(q[3]))); break;
                    case "awake": out.append(Due.awake(Integer.parseInt(q[1]))); break;
                    case "file": out.append(Served.file(q[1])); break;
                    case "type": out.append(Served.type(q[1])).append(' ').append(Served.isText(Served.type(q[1]))); break;
                    case "list": out.append(Served.isList(q[1], q[2])); break;
                    case "name": out.append(Served.safeName(q[1])); break;
                    default: out.append(Served.isId(q[1]));
                }
                out.append('\n');
            }
        }
        System.out.print(out);
    }
}
