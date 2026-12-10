# Road to 70.3 Santa Cruz

A multi-page React training dashboard and a 40-week plan for a 70.3 triathlon in Santa Cruz on
Sunday, September 12, 2027 (1.2 mi swim, 56 mi bike, 13.1 mi run).

## The dashboard (`web/`)

React 19 with Vite. No other runtime dependencies: routing is a small hash router and the charts are
hand-drawn SVG components.

| Page | Address | What it shows |
| --- | --- | --- |
| Overview | `#/` | Days to race, this week, plan adherence, race-distance readiness, next four weeks |
| Progress | `#/progress` | Sessions and hours per week, change in hours, completed against plan, hours per month |
| Swim, Bike, Run | `#/swim` `#/bike` `#/run` | Longest session, pace or speed, distance and pace per month, latest sessions |
| Plan | `#/plan` | Planned hours by discipline, phases, all 40 weeks |
| Activities | `#/activities` | Every activity, filtered by sport and paged; the filter and page are in the address |
| About | `#/about` | Where the numbers come from and what each KPI means |

    cd web
    npm install
    npm run dev      # local development
    npm test         # KPI maths
    npm run build    # writes web/dist

Layout: `src/lib/kpi.js` is the KPI maths (pure functions), `src/useTraining.js` computes everything
once, `src/components/` holds tiles, tables and charts, `src/pages/` holds one file per page.

### Hosting

- GitHub Pages: `.github/workflows/pages.yml` builds and publishes `web/dist` on every push to `main`.
  Turn it on under Settings > Pages > Source: GitHub Actions. Pages on a free account needs a public repository.
- Vercel: import the repository and set the root directory to `web`. Vite is detected; no other settings.

### Not yet verified

The Vite build and the Pages workflow have not been run: the machine this was written on could not
install packages. The app itself was bundled with esbuild (`node tools/build_preview.mjs`, which writes
a single-file `preview.html`) and every page was opened in Chrome at phone and desktop widths.

### Data

`web/src/data/activities.json` is a Strava snapshot read on 2026-12-09 (94 activities since 2025-04-26).
Names and places are left out. It does not refresh by itself: re-read Strava, update
`tools/build_activities.py` and run it. Distances for the 31 newest activities were converted from
meters by that script.

## The plan

`python3 plan/generate_plan.py` writes `data/plan.json`; copy it to `web/src/data/plan.json`. It starts
from the Strava baseline at 2026-12-09 (about 1.8 h a week, longest recent run 4.1 mi, no rides):
3 h a week rising to 10, then a two-week taper.

## Also here

`dashboard/index.html` is the page of the Claude dashboard, which reads Strava live.
