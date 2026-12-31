# Short ways to write many rides down, on top of ride.py. The same law: every fact carries its sentence and its page.
import ride
from ride import *
ride.D = D = "2026-12-30"
SCENES = dict(CH="alps", SG="singapore", SA="redsea", ES="barcelona", AT="vienna", FI="helsinki", JP="tokyo", SE="stockholm", TR="istanbul", IT="italy", NL="holland", CN="beijing",
              DE="heidelberg", US="washington", CA="lab", TW="lab", GB="un", FR="europe", QA="redsea", AE="redsea", IE="europe", EG="cairo", ZA="capetown", HU="vienna", BE="europe", KR="tokyo", BN="okinawa", ID="okinawa")


def some(**k):
    return {a: b for a, b in k.items() if b is not None}


SCHOOL = lambda s, src="main", **k: level(s, ["school"], src, **k)
ENDS = lambda s, src="main", min=None, max=None: R("finish", q(s, src), **some(min=min, max=max))
FROM = lambda codes, s, src="main", of="nationality", ar=None, en=None: R("country", q(s, src), of=of, **some(text=ar and T(ar, en)), **{"in": codes.split()})
NOT = lambda codes, ar, en, s, src="main": R("country", q(s, src), of="nationality", text=T(ar, en), out=codes.split())
EGY = lambda s, src="main": FROM("EG", s, src, ar="مصري", en="You're Egyptian")
NOTE = lambda id, ar, en, s, src="main": R("note", q(s, src), id=id, text=T(ar, en))
CONF = lambda id, ar, en, why_ar, why_en, s, src="main", **k: R("confirm", q(s, src), id=id, text=T(ar, en), why=T(why_ar, why_en), **k)
AGE = lambda s, src="main", min=None, max=None: R("age", q(s, src), **some(min=min, max=max))
LANG = lambda s, src="main", any=("en",): R("language", q(s, src), anyOf=list(any))
GPA = lambda min, scale, s, src="main": R("gpa", q(s, src), min=min, scale=scale)
YEAR = lambda min, s, src="main", max=None: R("year", q(s, src), min=min, **some(max=max))
DONE = lambda min, s, src="main", by=None: R("yearsDone", q(s, src), min=min, **some(by=by))
HAS = lambda s, src="main", by=None, ar="بكالوريوس، أو هتخلصه قبل ما تبدأ", en="You'll have finished your bachelor's before you start", need="bachelor", **k: R("degree", q(s, src), need=need, **some(by=by), text=T(ar, en), **k)
WORK = lambda min, s, src="main": R("work", q(s, src), min=min)
FEES = lambda who, ar, en, s, src="main": dict(who=who, text=T(ar, en), **q(s, src))
ONLINE = lambda src="main": [NONE(src), NONE(src), NONE(src)]
AT_HOME = lambda s, src="main": [dict(who="none", text=T("في بلدك", "It's in your own country"), **q(s, src)), dict(who="none", text=T("في بلدك", "It's in your own country"), **q(s, src))]
EU = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE NO IS LI CH"
ARAB = "EG SD SA JO PS SY LB IQ YE LY TN DZ MA AE KW QA BH OM MR SO DJ KM"


# What a line looks like when the city has no drawing of its own.
BY_KIND = dict(contest="podium", course="desk")


class Shelf(Book):
    def go(self, id, kind, city, what, name, host, country, src, when, length, rules, fare, papers=(), apply=None, scene=None, window=None, **k):
        src = {"main": src} if isinstance(src, str) else src
        if window and not k.get("calls") and when[0] is None:
            k.setdefault("round", "undated")
        day, said = when
        zone = k.pop("zone", "+02:00")
        if day and len(day) == 10:  # Their page names a day and no hour, so it is the end of that day.
            day, k["noHour"] = f"{day}T23:59:00{zone}", True
        when = (day and day.replace("Z", "+00:00"), said)
        self.add(id, kind, T(*city), T(*what), T(*name), host, country, scene or BY_KIND.get(kind) or ("campus" if (kind, country) == ("bachelor", "US") else SCENES.get(country)) or "un", apply or src["main"], src, when, T(*length), rules, fare, papers, **some(window=window and T(*window)), **k)
