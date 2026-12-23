#!/usr/bin/env python3
"""Batch helper for writing the service x city pages town by town.

  python scripts/lote.py pending                 # towns with no authored pages yet, nearest first
  python scripts/lote.py prompt <town> [<town>]  # print the standard writer brief for those towns
  python scripts/lote.py check <town>            # fact lock + similarity gate for one town's pages
  python scripts/lote.py build                   # both gates on everything, then compile the TS module

One writer takes ONE town (nine pages). A town is finished only when
`check` prints APROVADO twice. Nothing here publishes anything.
"""
import glob, json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FACTS = os.path.join(ROOT, "src", "data", "facts")
LOCAL = os.path.join(ROOT, "src", "data", "local")
SERVICES = ["siding", "fiber-cement-siding", "cedar-shingle-siding", "clapboard-siding", "siding-replacement",
            "siding-repair", "exterior-trim", "windows", "doors"]

BRIEF = """You are writing nine web pages for Maia Construction (siding, trim, windows and doors; shop in
Charlton, MA), one for each service in the town of {name}, MA. American English. You write as a siding
specialist who has read this town's fact sheet, not as a marketer.

READ FIRST, IN FULL
- src/data/facts/{slug}.json        every number you may use about the town
- src/data/facts/_services.json     what each service is, the rules that apply, and the boundaries between services
- src/data/facts/_company.json      confirmed company facts, evidenced brands, forbidden claims and words
- three finished examples: src/data/local/siding/charlton.json, src/data/local/windows/worcester.json,
  src/data/local/exterior-trim/framingham.json (read for the standard, do not reuse their sentences)

IF THE FACT SHEET HAS NO "researched" BLOCK
Look up the town's building department on the town's own website (name of the office, street address, how
permits are filed) and add it to src/data/facts/_researched.json with the URL and today's date. If you cannot
confirm it on an official page, write the permit paragraph without naming an office.

WRITE ONE FILE PER SERVICE: src/data/local/<service>/{slug}.json
Fields: service, city, meta (<=155 chars), answer (2-3 sentences that answer the search alone),
housesHeading, houses (3 paragraphs: what this town's houses do to this kind of job), materialHeading,
material (1 paragraph: product or material choice here), permitHeading, permit (office and the local rules
that apply to this service), nearbyHeading, nearby {{projectId, text}} (one job from "ourPhotographedJobs"
whose "shows" includes this service; if none fits, pick the nearest and say plainly what it does and does not
show, or set both to null), faqs (3 questions a homeowner in this town would ask about this service),
sources, and "derived" when you add numbers together (e.g. {{"52": "19+18+15"}}).
Body length: 450 to 700 words (owner's order of 22/12: robust, detailed, professional; written as a
specialist of the trade: materials, steps, the town's climate/soil/houses with a source, what to ask at the
estimate, common mistakes; no filler, no robotic sentences).

RULES THAT THE GATES ENFORCE
1. Every number comes from the fact sheet or the two shared files. No prices, no number of days, no warranty
   years, no count of jobs, no founding year.
2. No claim about what "most homeowners here" do or what "we usually find" in this town: we have no record
   of it. Describe what the housing data implies and say "often" or "can" where it is an inference.
3. Split the town's facts across the nine pages. Each headline fact (median year, decade shares, building
   types, heating fuel, home value, wind or snow figure, historic inventory, frost and ice counts, elevation,
   route) leads on ONE page, the one where it changes the job, and appears on at most one other.
4. Stay inside the service: siding = vinyl as a product; siding-replacement = the decision and the tear-off;
   siding-repair = symptoms and matching; clapboard = the profile and its trim; and so on (see
   boundariesBetweenServices). Do not explain another service's subject.
5. No sentence may repeat between your nine pages or copy one from an existing page.
6. Banned: best, #1, premier, certified, bonded, same-day, guarantee, trusted, "not just", "whether you",
   rhetorical question-and-answer, em dashes in headings, exclamation marks.

THEN RUN
  python scripts/lote.py check {slug}
and fix every line it reports until it prints APROVADO for both gates. Report which facts you could not
confirm instead of writing around them.
"""


def run(args):
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    return subprocess.run([sys.executable] + args, env=env).returncode


def towns():
    out = []
    for f in glob.glob(os.path.join(FACTS, "*.json")):
        slug = os.path.basename(f)[:-5]
        if slug.startswith("_"):
            continue
        d = json.load(open(f, encoding="utf-8"))
        done = sum(os.path.exists(os.path.join(LOCAL, s, slug + ".json")) for s in SERVICES)
        miles = (d.get("fromShop") or {}).get("straightMiles") or 0
        out.append((miles, slug, d.get("town", slug), done))
    return sorted(out)


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "pending"
    if cmd == "pending":
        t = towns()
        left = [x for x in t if x[3] < len(SERVICES)]
        print("%d towns, %d finished, %d to write (%d pages)" % (
            len(t), len(t) - len(left), len(left), sum(len(SERVICES) - x[3] for x in left)))
        for miles, slug, name, done in left:
            print("  %-22s %3s mi  %d/9" % (slug, miles, done))
    elif cmd == "prompt":
        for slug in sys.argv[2:]:
            d = json.load(open(os.path.join(FACTS, slug + ".json"), encoding="utf-8"))
            print(BRIEF.format(slug=slug, name=d.get("town", slug)))
    elif cmd == "check":
        slug = sys.argv[2]
        pages = [sv + "/" + slug for sv in SERVICES if os.path.exists(os.path.join(LOCAL, sv, slug + ".json"))]
        if len(pages) < len(SERVICES):
            print("only %d of 9 pages exist for %s" % (len(pages), slug))
        a = run([os.path.join(ROOT, "scripts", "trava.py")] + pages) if pages else 1
        b = run([os.path.join(ROOT, "scripts", "semelhanca.py"), "--gate", "0.10"])
        sys.exit(1 if (a or b) else 0)
    elif cmd == "build":
        sys.exit(run([os.path.join(ROOT, "scripts", "gera_local.py")]))
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
