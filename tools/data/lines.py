# The day courses and contests got lines of their own: rides that had been waiting on another line move to theirs. Run once.
import json, sys

MOVES = {"digilians": ("course", "desk"), "iti-nine": ("course", "desk"), "depi": ("course", "desk"), "hult-prize": ("contest", "podium"), "falling-walls": ("contest", "podium")}

path = sys.argv[1]
data = json.load(open(path, encoding="utf8"))
for p in data["programmes"]:
    if p["id"] in MOVES:
        p["kind"], p["scene"] = MOVES[p["id"]]
json.dump(data, open(path, "w", encoding="utf8", newline="\n"), ensure_ascii=False, indent=1)
