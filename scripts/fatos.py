# -*- coding: utf-8 -*-
"""Fact lock ("trava de fatos"): one closed fact sheet per town.

Reads the measured data already in the repository and writes
src/data/facts/<town>.json. A writer may use ONLY what is in that sheet, in
src/data/facts/_services.json and in src/data/facts/_company.json.
Nothing here is typed by hand: every value is copied or computed from

  src/lib/cities.ts        name, county, ZIP
  src/lib/city-facts.ts    town-centre coordinates
  src/lib/town-data.ts     Census ACS 2020-24 housing, OSRM route, USGS elevation
  src/lib/town-extra.ts    Census fuel/value/structure, MassGIS utilities, DOER
                           energy code, 780 CMR snow/wind, MHC inventory, NOAA climate
  src/lib/projects.ts      our photographed jobs (title, town, description)

Usage:  python scripts/fatos.py            (all towns)
        python scripts/fatos.py worcester  (print one sheet)
Pure Python, no dependencies.
"""
import json, math, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
LIB = os.path.join(ROOT, "src", "lib")
OUT = os.path.join(ROOT, "src", "data", "facts")


def read(name):
    return open(os.path.join(LIB, name), encoding="utf-8").read()


# ── geography, same maths as src/lib/geo.ts ─────────────────────────────
m = re.search(r"lat:\s*([-\d.]+),\s*lng:\s*([-\d.]+)", read("constants.ts"))
HQ = (float(m.group(1)), float(m.group(2)))
COAST = [(42.34, -70.96), (42.28, -70.9), (42.25, -70.92), (42.44, -70.92), (42.53, -70.87)]
COMPASS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"]


def miles(a, b):
    r = math.radians
    dlat, dlng = r(b[0] - a[0]), r(b[1] - a[1])
    s = math.sin(dlat / 2) ** 2 + math.cos(r(a[0])) * math.cos(r(b[0])) * math.sin(dlng / 2) ** 2
    return 2 * 3958.7613 * math.asin(math.sqrt(s))


def js_round(x):
    return int(math.floor(x + 0.5))


def compass(a, b):
    r = math.radians
    dlng = r(b[1] - a[1])
    y = math.sin(dlng) * math.cos(r(b[0]))
    x = math.cos(r(a[0])) * math.sin(r(b[0])) - math.sin(r(a[0])) * math.cos(r(b[0])) * math.cos(dlng)
    deg = (math.degrees(math.atan2(y, x)) + 360) % 360
    return COMPASS[js_round(deg / 45) % 8]


# ── parse the TypeScript data files ──────────────────────────────────────
CITIES = []
for mm in re.finditer(r"\{ name: '([^']+)', slug: '([a-z-]+)', county: '(\w+)',.*?zip: '(\d+)'", read("cities.ts")):
    CITIES.append({"name": mm.group(1), "slug": mm.group(2), "county": mm.group(3), "zip": mm.group(4)})
COORDS = {mm.group(1): (float(mm.group(2)), float(mm.group(3)))
          for mm in re.finditer(r"'([a-z-]+)': \{ county: '\w+', coords: \[([-\d.]+), ([-\d.]+)\]", read("city-facts.ts"))}

TOWN_DATA = {}
for mm in re.finditer(r"^  '([a-z-]+)': (\{.*\}),\s*$", read("town-data.ts"), re.M):
    body = re.sub(r"([{,]\s*)(\w+):", r'\1"\2":', mm.group(2)).replace("'", '"')
    TOWN_DATA[mm.group(1)] = json.loads(body)

TOWN_EXTRA = {}
for mm in re.finditer(r'^  "([a-z-]+)": (\{.*\}),\s*$', read("town-extra.ts"), re.M):
    TOWN_EXTRA[mm.group(1)] = json.loads(mm.group(2))

PROJECT_TOWNS = {mm.group(1): (float(mm.group(2)), float(mm.group(3)))
                 for mm in re.finditer(r"'([^']+, [A-Z]{2})': \[([-\d.]+), ([-\d.]+)\]", read("project-geo.ts"))}

# Which of the nine services each photographed job really shows. Typed once,
# from the job's own description in projects.ts; a job is never stretched to
# cover a service it does not show.
PROJECT_SERVICES = {
    "worcester-ma-siding": ["siding", "siding-replacement", "exterior-trim"],
    "framingham-ma-siding": ["siding", "siding-replacement"],
    "natick-ma-siding": ["siding", "siding-replacement"],
    "hudson-ma-siding": ["siding"],
    "marlborough-ma-siding": ["fiber-cement-siding"],
    "reading-ma-cedar": ["cedar-shingle-siding"],
    "woburn-ma-siding-windows": ["siding", "windows", "exterior-trim", "clapboard-siding"],
    "norfolk-ma-doors": ["doors"],
    "atkinson-nh-siding": ["siding-replacement"],
    "manchester-nh-siding": ["siding-replacement"],
}
PROJECTS = []
ptxt = read("projects.ts")
for mm in re.finditer(r"id: '([^']+)',\s*slug: '([^']+)',\s*title: '([^']+)',\s*location: '([^']+)',.*?description:\s*'(.*?)',\n", ptxt, re.S):
    PROJECTS.append({"id": mm.group(1), "slug": mm.group(2), "title": mm.group(3), "location": mm.group(4),
                     "description": mm.group(5).replace("\\'", "'"), "services": PROJECT_SERVICES.get(mm.group(1), [])})


RESEARCHED = json.load(open(os.path.join(OUT, "_researched.json"), encoding="utf-8")) if os.path.exists(os.path.join(OUT, "_researched.json")) else {}


def exposure(c, coast):
    if coast <= 6: return "coastal"
    if coast <= 14: return "near-coastal"
    if c[1] <= -71.75 and c[0] >= 42.2: return "upland"
    return "inland"


def pct(a, b):
    return js_round(100.0 * a / b) if b else 0


def sheet(city):
    slug = city["slug"]
    c = COORDS[slug]
    t = TOWN_DATA.get(slug)
    e = TOWN_EXTRA.get(slug)
    coast = js_round(min(miles(a, c) for a in COAST))
    s = {
        "town": city["name"], "slug": slug, "county": city["county"], "zip": city["zip"],
        "isShopTown": slug == "charlton",
        "fromShop": {
            "straightMiles": js_round(miles(HQ, c)), "direction": None if slug == "charlton" else compass(HQ, c),
            "roadMiles": t["route"]["miles"] if t and t.get("route") else None,
            "minutesNoTraffic": t["route"]["minutes"] if t and t.get("route") else None,
            "mainRoads": t["route"]["roads"] if t and t.get("route") else [],
        },
        "milesFromCoast": coast, "exposureBand": exposure(c, coast),
        "elevationFt": t["elevFt"] if t else None,
    }
    if t:
        h = t["housing"]
        s["housing"] = {
            "homes": h["units"], "typicalYearBuilt": h["medianYear"],
            "pctBuiltBefore1940": h["pre1940"], "pctBuiltBefore1960": h["pre1960"], "pctBuiltBefore1980": h["pre1980"],
            "pctOwnerOccupied": h["owner"], "pctSingleFamily": h["single"], "pctIn2to4FamilyBuildings": h["twoFour"],
            "pctByDecade": dict(zip(["pre1940", "1940s", "1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"], t["decades"])),
            "source": "US Census Bureau, ACS 2020-2024 5-year (B25034, B25035, B25003, B25024)",
        }
    if e:
        u, f, heated = e["census"]["units"], e["census"]["fuel"], e["census"]["heated"]
        s["structures"] = {k: int(v) for k, v in u.items()}
        s["heating"] = {"occupiedHomes": int(heated),
                        "homes": {k: int(v) for k, v in f.items() if v},
                        "pct": {k: pct(v, heated) for k, v in f.items() if v and pct(v, heated) >= 1},
                        "source": "ACS 2020-2024 (B25040)"}
        s["medianHomeValue"] = int(e["census"]["medianValue"]) if e["census"].get("medianValue") else None
        s["utilities"] = {"electric": e.get("electric"), "gas": e.get("gas"), "municipalLightPlant": e.get("mlp"),
                          "source": "MassGIS utility provider layers"}
        if e.get("energy"):
            s["energyCode"] = dict(e["energy"], source="Mass. DOER adoption list, 2026-11-03")
        if e.get("cmr"):
            s["buildingCode"] = {"groundSnowPsf": e["cmr"]["pg"], "flatRoofSnowPsf": e["cmr"]["pf"], "designWindMph": e["cmr"]["vult"],
                                 "source": "780 CMR 10th ed., Table 301.2(2)"}
        if e.get("mhc"):
            mh = e["mhc"]
            s["historic"] = {"inventoried": mh["inventoried"], "datedBefore1800": mh["before1800"], "dated1800s": mh["c19"],
                             "dated1900to1949": mh["early20"], "oldestDatedYear": mh["oldest"],
                             "stylesMostRecorded": mh["styles"], "localHistoricDistricts": mh["lhd"],
                             "nationalRegisterDistricts": mh["nr"],
                             "source": "Massachusetts Historical Commission inventory (MACRIS) via MassGIS"}
        if e.get("climate"):
            cl = e["climate"]
            s["climate"] = {"frostNightsPerYear": js_round(cl["frostNights"]), "frostNightsRange": [cl["frostNightsMin"], cl["frostNightsMax"]],
                            "daysNeverAboveFreezing": js_round(cl["iceDays"]), "nightsAtOrBelowZeroF": js_round(cl["zeroNights"]),
                            "precipitationInches": js_round(cl["precipIn"]),
                            "source": "NOAA RCC-ACIS, PRISM grid at the town centre, 1991-2020 averages"}
    if slug in RESEARCHED:
        s["researched"] = RESEARCHED[slug]
    near = sorted(((js_round(miles(c, COORDS[o["slug"]])), o["name"], compass(c, COORDS[o["slug"]])) for o in CITIES if o["slug"] != slug))[:6]
    s["nearestTownsWeServe"] = [{"town": n, "miles": d, "direction": dr} for d, n, dr in near]
    jobs = []
    for p in PROJECTS:
        pc = PROJECT_TOWNS.get(p["location"])
        if not pc: continue
        jobs.append({"id": p["id"], "title": p["title"], "town": p["location"], "milesFromTownCentre": js_round(miles(c, pc)),
                     "direction": compass(c, pc) if miles(c, pc) > 1 else "here", "shows": p["services"],
                     "whatWasDone": p["description"], "url": "/projects/%s/" % p["slug"],
                     "outOfState": p["location"].endswith("NH")})
    s["ourPhotographedJobs"] = sorted(jobs, key=lambda j: j["milesFromTownCentre"])
    return s


def numbers(o, acc):
    if isinstance(o, dict):
        for v in o.values(): numbers(v, acc)
    elif isinstance(o, list):
        for v in o: numbers(v, acc)
    elif isinstance(o, (int, float)) and not isinstance(o, bool):
        acc.add(str(int(o)) if float(o).is_integer() else str(o))
    elif isinstance(o, str):
        for x in re.findall(r"\d[\d,]*(?:\.\d+)?", o): acc.add(x.replace(",", ""))


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    if len(sys.argv) > 1:
        c = [x for x in CITIES if x["slug"] == sys.argv[1]][0]
        print(json.dumps(sheet(c), indent=1, ensure_ascii=False)); sys.exit()
    for c in CITIES:
        s = sheet(c)
        acc = set(); numbers(s, acc)
        s["_allowedNumbers"] = sorted(acc, key=lambda x: (len(x), x))
        json.dump(s, open(os.path.join(OUT, c["slug"] + ".json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(len(CITIES), "fact sheets ->", os.path.relpath(OUT, ROOT), "| towns with extra data:", len(TOWN_EXTRA), "| jobs:", len(PROJECTS))
