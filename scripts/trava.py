# -*- coding: utf-8 -*-
"""Fact-lock gate for the service x town pages in src/data/local/<service>/<town>.json.

A page passes only if:
  - it has every field, 3-5 "houses" paragraphs, exactly 3 questions;
  - the body is 350-700 words (new pages aim for 450-700) and the meta description is <= 155 characters;
  - every NUMBER in it exists in that town's fact sheet (src/data/facts/<town>.json),
    in the short universal list below, or is declared in "derived" as a sum of
    numbers that are themselves allowed (e.g. {"52": "19+18+15"});
  - it names no claim the owner has not confirmed (price, warranty years, founding
    year, certifications, unevidenced brands...) and none of the banned words;
  - the job it points to exists, is in Massachusetts, and really shows that service
    (or the text says plainly that it does not);
  - it does not mention a town that is neither a neighbour nor the town of one of our jobs.

Usage:  python scripts/trava.py                 (all pages)
        python scripts/trava.py siding/worcester (one page)
Exit code 1 if any page fails. Pure Python.
"""
import glob, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
LOCAL = os.path.join(ROOT, "src", "data", "local")
FACTS = os.path.join(ROOT, "src", "data", "facts")
SERVICES = ["siding", "fiber-cement-siding", "cedar-shingle-siding", "clapboard-siding", "siding-replacement",
            "siding-repair", "exterior-trim", "windows", "doors"]
MIN_WORDS, MAX_WORDS, MAX_META = 350, 700, 155  # new pages: 450-700 (order of 22/12)

# Numbers any page may use: the lead-rule year, our registration and phone, the
# shop's street number, the c.142A contract threshold, the Mass Save amount, the
# years of the rebate/credit rules, the climate record period, and law citations.
# Decade years are the breakpoints of the Census fields in the fact sheet.
UNIVERSAL = set("1978 204634 508 859 9880 13 1000 75 2025 2026 31 142 40 780 310 7.15 1991 2020 1 1800 1900 1940 1950 1960 1970 1979 1980 1990 2000 2010".split())

COMPANY = json.load(open(os.path.join(FACTS, "_company.json"), encoding="utf-8"))
BANNED_WORDS = COMPANY["forbiddenWords"]
BANNED_PATTERNS = [
    (r"\b(since|established in|founded in)\s+(19|20)\d\d", "founding year"),
    (r"\b\d+\+?\s*(years?|yrs?) (of experience|in business)", "years in business"),
    (r"\b\d+\+\s*(projects|homes|jobs)", "job count"),
    (r"\b\d+\s*-?\s*years?\b[^.]{0,30}\bwarrant", "warranty in years"),
    (r"\bwarrant\w*[^.]{0,40}\b\d+\s*-?\s*years?\b", "warranty in years"),
    (r"\$\s?\d[\d,]*\s*(-|to|–)\s*\$?\d", "price range"),
    (r"per (square|sq\.?) ?(foot|ft)", "price per square foot"),
    (r"\bfinanc", "financing"),
    (r"\b(CertainTeed|Alside|Therma-Tru|AZEK|Andersen|Harvey)\b", "brand without evidence"),
    (r"\bElite Preferred|preferred (installer|contractor)", "manufacturer status"),
    (r"\bCSL\b|Construction Supervisor", "CSL (not confirmed)"),
    (r"lead-safe (certified|firm)|RRP[- ]certified", "lead-safe certification (not confirmed)"),
    (r"\bfully insured\b|\blicensed, bonded\b", "insurance wording (not confirmed)"),
    (r"\b(one|two|three|four|five|\d+)( to (one|two|three|four|five|\d+))? (days?|weeks?) (on site|to complete|from start)", "job duration"),
    (r"\bNew Hampshire\b|, NH\b", "New Hampshire job on a Massachusetts page"),
]
# Phrases that read as machine-written or as filler. Not facts, but they fail the page.
TELLS = [r"\bnot just\b", r"\bmore than just\b", r"\bwhether you('| a)re\b", r"\blook no further\b", r"\bwhen it comes to\b",
         r"\bin today'?s\b", r"\bnestled\b", r"\bboasts?\b", r"\bseamless", r"\bpeace of mind\b", r"\bcurb appeal\b",
         r"\btransform(s|ed|ing)? your\b", r"\belevate\b", r"\bunlock\b", r"\bstate[- ]of[- ]the[- ]art\b", r"\bsecond to none\b",
         r"\bdream home\b", r"\bone-stop\b", r"\btop-notch\b", r"\bhigh-quality\b", r"\bquality craftsmanship\b", r"!", "—"]

ALL_TOWNS = {}
for f in glob.glob(os.path.join(FACTS, "*.json")):
    b = os.path.basename(f)
    if b.startswith("_"): continue
    d = json.load(open(f, encoding="utf-8"))
    ALL_TOWNS[d["slug"]] = d
TOWN_NAMES = {d["town"] for d in ALL_TOWNS.values()}
# Town names that are also ordinary words, counties or part of other names: reported, not failed.
AMBIGUOUS = {"Reading", "Norfolk", "Worcester", "Harvard", "Lincoln", "Sterling", "Berlin", "Bedford", "Concord", "Wayland"}


def body_parts(p):
    parts = [p["answer"]] + list(p["houses"]) + list(p["material"]) + [p["permit"]]
    if p.get("nearby"): parts.append(p["nearby"]["text"])
    for q in p["faqs"]: parts += [q["q"], q["a"]]
    return parts


def word_count(p):
    return len(re.findall(r"[A-Za-z0-9$%'’.,#()/-]+", " ".join(body_parts(p))))


def check(path):
    errs, warns = [], []
    rel = os.path.relpath(path, LOCAL).replace("\\", "/")[:-5]
    try:
        p = json.load(open(path, encoding="utf-8"))
    except Exception as e:
        return rel, 0, ["invalid JSON: %s" % e], []
    svc, town = rel.split("/")
    for k in ("service", "city", "meta", "answer", "housesHeading", "houses", "materialHeading", "material",
              "permitHeading", "permit", "nearbyHeading", "nearby", "faqs", "sources"):
        if k not in p: errs.append("missing field: " + k)
    if errs: return rel, 0, errs, warns
    if p["service"] != svc or p["city"] != town: errs.append("service/city do not match the file path")
    if svc not in SERVICES: errs.append("unknown service")
    sheet = ALL_TOWNS.get(town)
    if not sheet: return rel, 0, errs + ["no fact sheet for town"], warns
    if not 3 <= len(p["houses"]) <= 5: errs.append("houses must have 3 to 5 paragraphs")
    if len(p["faqs"]) != 3: errs.append("exactly 3 questions required")
    if len(p["meta"]) > MAX_META: errs.append("meta is %d characters (max %d)" % (len(p["meta"]), MAX_META))
    n = word_count(p)
    if not MIN_WORDS <= n <= MAX_WORDS: errs.append("body is %d words (must be %d-%d)" % (n, MIN_WORDS, MAX_WORDS))
    heads = [p[k] for k in ("housesHeading", "materialHeading", "permitHeading", "nearbyHeading") if p.get(k)]
    text = " ".join(body_parts(p) + heads + [p["meta"]])
    if sheet["town"] not in p["answer"]: errs.append("the answer does not name the town")

    # numbers
    allowed = set(sheet["_allowedNumbers"]) | UNIVERSAL
    for k, formula in (p.get("derived") or {}).items():
        terms = re.split(r"[+-]", formula)
        if not all(t.strip() in allowed for t in terms): errs.append("derived %s uses a number that is not in the fact sheet: %s" % (k, formula))
        elif eval(formula, {"__builtins__": {}}) != float(k) and eval(formula, {"__builtins__": {}}) != int(float(k)):
            errs.append("derived %s does not equal %s" % (k, formula))
        else: allowed.add(k)
    for tok in re.findall(r"(?<![\w#])\d[\d,]*(?:\.\d+)?", text):
        t = tok.replace(",", "").rstrip(".")
        if t not in allowed and t.lstrip("0") not in allowed:
            errs.append("number not in the fact sheet: " + tok)

    # banned claims
    for w in BANNED_WORDS:
        if re.search(r"(?<![\w-])" + re.escape(w) + r"(?![\w-])", text, re.I): errs.append("banned word: " + w)
    for pat, why in BANNED_PATTERNS:
        m = re.search(pat, text, re.I)
        if m: errs.append("%s: \"%s\"" % (why, m.group(0)))
    for pat in TELLS:
        m = re.search(pat, text, re.I)
        if m: errs.append("filler / machine phrasing: \"%s\"" % m.group(0))

    # nearby job
    jobs = {j["id"]: j for j in sheet["ourPhotographedJobs"]}
    if p["nearby"]:
        j = jobs.get(p["nearby"].get("projectId"))
        if not j: errs.append("nearby job is not one of our photographed jobs")
        elif j["outOfState"]: errs.append("nearby job is outside Massachusetts")
        elif svc not in j["shows"]: warns.append("nearby job %s does not show %s; the text must say so plainly" % (j["id"], svc))
        if not p.get("nearbyHeading"): errs.append("nearby text without a heading")

    # other towns
    ok_towns = {sheet["town"], "Charlton"} | {x["town"] for x in sheet["nearestTownsWeServe"]} | {j["town"].split(",")[0] for j in jobs.values()}
    # district, street and office names from the fact sheet are not town mentions
    scrub = text
    for nm in (sheet.get("historic") or {}).get("localHistoricDistricts", []) + (sheet.get("historic") or {}).get("nationalRegisterDistricts", []):
        for part in re.split(r"[,-]", nm.replace("Historic District", "")):
            if part.strip(): scrub = scrub.replace(part.strip(), " ")
    scrub = re.sub(r"\b[A-Z][a-z]+ (Street|Square|Avenue|Road|Estate|County)\b", " ", scrub)
    for name in TOWN_NAMES - ok_towns:
        if re.search(r"\b" + re.escape(name) + r"\b", scrub):
            (warns if name in AMBIGUOUS else errs).append("mentions a town that is neither a neighbour nor a job town: " + name)
    return rel, n, errs, warns


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    files = [os.path.join(LOCAL, a + ".json") for a in args] or sorted(glob.glob(os.path.join(LOCAL, "*", "*.json")))
    bad = 0
    for f in files:
        rel, n, errs, warns = check(f)
        print("%-4s %-42s %4d words" % ("FAIL" if errs else "ok", rel, n))
        for e in errs: print("       x", e)
        for w in warns: print("       ?", w)
        bad += bool(errs)
    print("\n%d pages, %d failed" % (len(files), bad))
    print("REPROVADO" if bad else "APROVADO")
    sys.exit(1 if bad else 0)
