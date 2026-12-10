"""Generate a week-by-week IRONMAN 70.3 Santa Cruz 2027 training plan.

Periodization fitted to the Strava baseline read on 2026-12-09
(ten full weeks, 2026-09-28 to 2026-12-06: 18.0 h of swim, run and strength,
about 1.8 h a week; longest run 4.1 mi; three swims; no rides). Units are
imperial, as the Strava profile prefers:
  - Weeks run Monday-Sunday from PLAN_START to the race week.
  - Total hours ramp linearly from START_HOURS to PEAK_HOURS, with every
    4th week a recovery week at 70% until the peak block.
  - Discipline split shifts by phase toward bike and run.
  - Long ride, long run and long swim progress toward race-distance
    readiness, then cut back through the taper.
Output: data/plan.json as {rows, meta}; meta carries this script's text.
"""
import json
import pathlib
from datetime import date, timedelta

RACE_DAY = date(2027, 9, 12)          # Sunday
PLAN_START = date(2026, 12, 7)        # Monday of the week the plan was made
START_HOURS, PEAK_HOURS = 3.0, 10.0

# (name, last week of phase, focus, split swim/bike/run/strength)
PHASES = [
    ("Prep", 8, "Build the routine: start riding, easy runs, swim technique, keep two strength sessions", (0.25, 0.30, 0.25, 0.20)),
    ("Base", 20, "Aerobic volume: longer easy rides and runs, steady swim endurance", (0.20, 0.45, 0.25, 0.10)),
    ("Build", 32, "Race-specific work: tempo and race-pace intervals, brick sessions, open-water swims", (0.18, 0.50, 0.27, 0.05)),
    ("Peak", 37, "Biggest weeks: race-pace long ride with run off the bike, cold-water practice", (0.17, 0.52, 0.28, 0.03)),
    ("Taper", 39, "Cut volume, keep short race-pace efforts, arrive fresh", (0.20, 0.48, 0.30, 0.02)),
    ("Race", 40, "Short openers, travel, bike check-in, race on Sunday", (0.25, 0.40, 0.35, 0.00)),
]
LATE_HOURS = {36: 9.0, 37: 8.0, 38: 6.5, 39: 5.0, 40: 3.0}
LATE_RIDE = {36: 3.0, 37: 2.5, 38: 2.0, 39: 1.25, 40: 0.75}
LATE_RUN = {35: 10, 36: 9, 37: 8, 38: 7, 39: 5, 40: 3}  # miles
LATE_SWIM = {38: 2000, 39: 1500, 40: 1000}  # yards


def rnd(x, step):
    return round(round(x / step) * step, 2)


def lerp(a, b, w, w_end):
    return a + (b - a) * min(w - 1, w_end - 1) / (w_end - 1)


def phase_of(w):
    for name, last, focus, split in PHASES:
        if w <= last:
            return name, focus, split


def build():
    n_weeks = ((RACE_DAY - timedelta(days=6)) - PLAN_START).days // 7 + 1
    assert n_weeks == 40, n_weeks
    rows = []
    for w in range(1, n_weeks + 1):
        start = PLAN_START + timedelta(weeks=w - 1)
        phase, focus, split = phase_of(w)
        recovery = w % 4 == 0 and w <= 32
        cut = 0.7 if recovery else 1.0

        hours = LATE_HOURS.get(w, lerp(START_HOURS, PEAK_HOURS, w, 35) * cut)
        hours = rnd(hours, 0.5)
        swim = rnd(hours * split[0], 0.25)
        bike = rnd(hours * split[1], 0.25)
        run = rnd(hours * split[2], 0.25)
        strength = round(hours - swim - bike - run, 2)  # remainder, so the parts sum to the total
        if strength < 0:
            bike, strength = round(bike + strength, 2), 0.0

        ride = LATE_RIDE.get(w, lerp(0.75, 3.5, w, 33) * (0.75 if recovery else 1))
        ride = min(rnd(ride, 0.25), rnd(bike * 0.8, 0.25))
        long_run = LATE_RUN.get(w, lerp(4, 12, w, 34) * (0.75 if recovery else 1))
        long_swim = LATE_SWIM.get(w, lerp(1000, 2400, w, 30))

        load = "Race" if phase == "Race" else "Taper" if phase == "Taper" else "Recovery" if recovery else "Load"
        rows.append({
            "week": w,
            "start": start.isoformat(),
            "end": (start + timedelta(days=6)).isoformat(),
            "phase": phase,
            "load": load,
            "focus": focus,
            "hours": hours,
            "swim_h": swim,
            "bike_h": bike,
            "run_h": run,
            "strength_h": strength,
            "long_ride_h": ride,
            "long_run_mi": rnd(long_run, 0.5),
            "long_swim_yd": int(rnd(long_swim, 50)),
        })
    return rows


if __name__ == "__main__":
    here = pathlib.Path(__file__).resolve()
    rows = build()
    for r in rows:
        assert abs(r["swim_h"] + r["bike_h"] + r["run_h"] + r["strength_h"] - r["hours"]) < 1e-9, r
        assert r["bike_h"] > 0 and r["long_ride_h"] <= r["bike_h"], r
    assert rows[-1]["end"] == RACE_DAY.isoformat()
    meta = [
        {"label": "generate_plan.py", "value": here.read_text(), "type": "code", "lang": "python"},
        {"label": "Input", "value": "Strava activities 2026-09-28 to 2026-12-06, read 2026-12-09: about 1.8 h a week, longest run 4.1 mi, no rides"},
    ]
    out = here.parent.parent / "data" / "plan.json"
    out.write_text(json.dumps({"rows": rows, "meta": meta}, indent=1))
    print(len(rows), "weeks ->", out)
    for r in rows:
        print(r["week"], r["start"], r["phase"], r["load"], r["hours"], r["swim_h"], r["bike_h"], r["run_h"], r["strength_h"], r["long_ride_h"], r["long_run_mi"], r["long_swim_yd"])
