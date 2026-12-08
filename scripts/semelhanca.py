#!/usr/bin/env python3
"""Similarity meter for the service x city pages (pure Python, no installs).

Measures the main content of every authored page in src/data/local/ against
every other one, using Jaccard similarity on 3-word shingles (same measure as
the audit's analyze.py). Reports: max, mean, p95, how many pairs are above
10%, 20% and 30%, and the worst pairs. Runs twice: with the text as written
and with town names removed, so a page cannot pass just by naming its town.

Usage:
  python scripts/semelhanca.py                      # all authored pages, all pairs
  python scripts/semelhanca.py --against pages.json # also against a crawl dump
                                                    # (list of {"url","text"})
  python scripts/semelhanca.py --frame              # add the fixed words the
                                                    # template prints on every page
  python scripts/semelhanca.py --gate 0.10          # exit 1 if any pair is above

Exit code 1 when --gate is given and a pair is above it.
"""
import argparse, glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOCAL = os.path.join(ROOT, "src", "data", "local")
FACTS = os.path.join(ROOT, "src", "data", "facts")

# Words the new template prints on every authored page besides the authored
# text (labels, fact strip, rating line, link to the service page). Kept in
# sync by hand with src/app/services/[service]/[city]/page.tsx.
FRAME = (
    "{service} in {city}, MA. {service} for {city} homes, {n} miles of our Charlton shop. Licensed, insured, our own crew. "
    "From our shop in Charlton: {n} road miles, about {n} minutes. {county} County. More about {city}. "
    "See the photos of this job. Questions from {city} homeowners. "
    "What is included, how the job runs and what it costs are on the {service} page. Sources: "
    "5.0 from 21 Google reviews. Read all our reviews. "
    "More of our services in {city}. {service} next door. All services in {city}. "
    "Free {service} estimate in {city}. Call (508) 859-9880 or request a quote."
)


def words(t):
    return re.findall(r"[a-z0-9]+(?:'[a-z]+)?", t.lower())


def shingles(t, n=3):
    w = words(t)
    return {" ".join(w[i:i + n]) for i in range(len(w) - n + 1)}


def jac(a, b):
    if not a or not b:
        return 0.0
    i = len(a & b)
    return i / (len(a) + len(b) - i)


def body(p):
    parts = [p["answer"], p["housesHeading"], *p["houses"], p["materialHeading"], *p["material"],
             p["permitHeading"], p["permit"]]
    if p.get("nearby"):
        parts += [p.get("nearbyHeading") or "", p["nearby"]["text"]]
    for f in p["faqs"]:
        parts += [f["q"], f["a"]]
    return "\n".join(parts)


def town_names():
    names = set()
    for f in glob.glob(os.path.join(FACTS, "*.json")):
        b = os.path.basename(f)
        if b.startswith("_"):
            continue
        names.add(b[:-5].replace("-", " "))
    return sorted(names, key=len, reverse=True)


def strip_towns(t, names):
    t = t.lower()
    for n in names:
        t = re.sub(r"\b" + re.escape(n) + r"(?:'s)?\b", " ", t)
    return t


def pct(x):
    return "%.1f%%" % (100 * x)


def stats(vals):
    v = sorted(vals)
    if not v:
        return None
    return {"pairs": len(v), "max": v[-1], "mean": sum(v) / len(v), "p95": v[min(len(v) - 1, int(0.95 * len(v)))],
            ">10%": sum(1 for x in v if x > 0.10), ">20%": sum(1 for x in v if x > 0.20),
            ">30%": sum(1 for x in v if x > 0.30)}


def show(title, pairs, top=10):
    s = stats([x[0] for x in pairs])
    print("\n== " + title)
    if not s:
        print("   (no pairs)")
        return s
    print("   pairs %d | max %s | mean %s | p95 %s | above 10%%: %d | above 20%%: %d | above 30%%: %d" % (
        s["pairs"], pct(s["max"]), pct(s["mean"]), pct(s["p95"]), s[">10%"], s[">20%"], s[">30%"]))
    for v, a, b in sorted(pairs, reverse=True)[:top]:
        print("   %6s  %s  x  %s" % (pct(v), a, b))
    return s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--against")
    ap.add_argument("--frame", action="store_true")
    ap.add_argument("--gate", type=float)
    ap.add_argument("--only", help="comma list of city slugs")
    ap.add_argument("--json", help="write the numbers to this file")
    a = ap.parse_args()

    names = town_names()
    pages = {}
    for f in sorted(glob.glob(os.path.join(LOCAL, "*", "*.json"))):
        p = json.load(open(f, encoding="utf-8"))
        if a.only and p["city"] not in a.only.split(","):
            continue
        t = body(p)
        if a.frame:
            t += "\n" + FRAME.replace("{service}", p["service"].replace("-", " ")).replace("{city}", p["city"].replace("-", " "))
        pages[p["service"] + "/" + p["city"]] = t
    keys = sorted(pages)
    out = {"pages": len(keys), "frame": a.frame}
    print("%d authored pages%s" % (len(keys), " (with template frame)" if a.frame else ""))
    wc = [len(words(pages[k])) for k in keys]
    print("words per page: min %d, mean %d, max %d" % (min(wc), sum(wc) / len(wc), max(wc)))

    worst = 0.0
    for label, fn in (("text as written", lambda t: t), ("town names removed", lambda t: strip_towns(t, names))):
        sh = {k: shingles(fn(pages[k])) for k in keys}
        allp, same_city, same_service = [], [], []
        for i, x in enumerate(keys):
            for y in keys[i + 1:]:
                v = jac(sh[x], sh[y])
                allp.append((v, x, y))
                sx, cx = x.split("/"); sy, cy = y.split("/")
                if cx == cy: same_city.append((v, x, y))
                if sx == sy: same_service.append((v, x, y))
        s = show("ALL PAIRS, " + label, allp)
        out[label] = {"all": s, "same_city": show("same town, different service, " + label, same_city, 5),
                      "same_service": show("same service, different town, " + label, same_service, 5)}
        worst = max(worst, s["max"] if s else 0)
        # share of each page that appears on no other authored page
        uniq = []
        for k in keys:
            others = set().union(*[sh[o] for o in keys if o != k]) if len(keys) > 1 else set()
            uniq.append((1 - len(sh[k] & others) / max(1, len(sh[k])), k))
        uniq.sort()
        print("\n   share of each page found on no other authored page: min %s (%s), mean %s" % (
            pct(uniq[0][0]), uniq[0][1], pct(sum(u for u, _ in uniq) / len(uniq))))
        out[label]["unique_share_min"] = uniq[0][0]
        out[label]["unique_share_mean"] = sum(u for u, _ in uniq) / len(uniq)

        if a.against:
            old = json.load(open(a.against, encoding="utf-8"))
            old = [d for d in old if re.search(r"/services/[^/]+/[^/]+/?$", d["url"])]
            osh = [(re.sub(r"^https?://[^/]+", "", d["url"]).strip("/"), shingles(fn(d["text"]))) for d in old]
            cross = []
            for k in keys:
                for u, s2 in osh:
                    cross.append((jac(sh[k], s2), k, u))
            sc = show("authored pages x %d pages now live, %s" % (len(osh), label), cross)
            own = [(v, k, u) for v, k, u in cross if u == "services/" + k]
            show("each authored page x its own live version, " + label, own, 5)
            out[label]["against_live"] = sc
            worst = max(worst, sc["max"] if sc else 0)

    if a.json:
        json.dump(out, open(a.json, "w", encoding="utf-8"), indent=1)
    if a.gate is not None:
        ok = worst <= a.gate
        print("\nGATE %s: worst pair %s -> %s" % (pct(a.gate), pct(worst), "APROVADO" if ok else "REPROVADO"))
        sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
