# Short ways to write a ride down. Every fact carries its sentence and its page; a page that is silent is written as silent.
import json
D = "2026-12-25"
T = lambda ar, en: {"ar": ar, "en": en}
q = lambda s, src="main": {"quote": s, "src": src}
OURS = {"ours": True, "src": "main"}
R = lambda kind, quote, **k: dict(kind=kind, **k, **quote)
SILENT = lambda src="main": dict(who="unknown", text=T("صفحتهم مش كاتبة", "Their page doesn't say"), **q(None, src))
NONE = lambda src="main": dict(who="none", text=T("مش محتاج، من بيتك", "Not needed, since you do it from home"), **q(None, src))
THEM = lambda ar, en, s, src="main": dict(who="them", text=T(ar, en), **q(s, src))
PART = lambda ar, en, s, src="main": dict(who="part", text=T(ar, en), **q(s, src))
YOU = lambda ar, en, s, src="main": dict(who="you", text=T(ar, en), **q(s, src))
P = lambda id, s=None, src="main", note=None, **k: dict(id=id, **({"note": note} if note else {}), **k, **q(s, src))
PAY = lambda ar, en, s=None, src="main": dict(who="pay", text=T(ar, en), **q(s, src))


def LETTERS(n, s, src="main", note=None):
    return [P("letter", s, src, note=note, n=i + 1) for i in range(n)]


WANT = lambda id, s, src="main": dict(id=id, **q(s, src))

HEALTH = ["medicine", "dentistry", "pharmacy", "nursing", "physiotherapy", "medical-lab", "public-health", "vet"]
LIFE = ["biology", "biochemistry", "biotech", "bioinformatics"]
HARD = ["chemistry", "physics", "maths", "statistics", "geology", "environment"]
ENG = ["electrical-eng", "mechanical-eng", "computer-eng", "civil-eng", "chemical-eng", "biomedical-eng", "industrial-eng", "materials-eng"]
COMP = ["cs", "ai-data", "information-systems"]
FARM = ["agriculture", "food-science"]
MONEY = ["business", "accounting", "economics", "law", "politics"]
ARTS = ["languages", "media", "psychology", "sociology", "education", "archaeology", "arts-design", "tourism"]


def major(s, ar, en, yes, ask=(), other="no", src="main", **k):
    return R("major", q(s, src), text=T(ar, en), yes=list(yes), ask=list(ask), other=other, **k)


def level(s, ins, src="main", **k):
    return R("level", q(s, src), **{"in": ins}, **k)


class Book:
    """The rides written by one file. Saving replaces only the rides this file wrote."""

    def __init__(self):
        self.new = []

    def add(self, id, kind, city, what, name, host, country, scene, apply, sources, when, length, rules, fare, papers=(), **k):
        date, said = when
        opens = k.pop("opens", None)
        housing, travel, living, *fees = fare
        self.new.append({k2: v for k2, v in dict(
            id=id, kind=kind, city=city, what=what, name=name, host=host, country=country, scene=scene, email=None, checked=D, added=k.pop("added", D),
            apply=apply, sources=sources, deadline=date, deadlineFrom=said, opens=opens, length=length, **k, rules=rules, papers=[x for p in papers for x in (p if isinstance(p, list) else [p])],
            fare=dict(housing=housing, travel=travel, living=living, **({"fees": fees[0]} if fees else {}))).items() if v is not None or k2 in ("country", "email", "deadline")})

    def save(self, path):
        d = json.load(open(path, encoding="utf8"))
        # A ride that was there keeps its place, so a change shows only itself.
        new = {p["id"]: p for p in self.new}
        d["programmes"] = [new.pop(p["id"], p) for p in d["programmes"]] + list(new.values())
        json.dump(d, open(path, "w", encoding="utf8", newline="\n"), ensure_ascii=False, indent=1)
        print(len(self.new), "written,", len(d["programmes"]), "in all")
