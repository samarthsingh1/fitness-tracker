/* Pure training maths: no DOM, no dependencies. Used by the pages and by tests/kpi.test.mjs. */

var RACE = { date: '2027-09-12', swim_yd: 2112, bike_mi: 56, run_mi: 13.1 };
var KEYS = ['swim_h', 'bike_h', 'run_h', 'strength_h'];

function toDate(s) { return new Date(String(s).slice(0, 10) + 'T00:00:00Z'); }
function iso(d) { return d.toISOString().slice(0, 10); }
function addDays(s, n) { var d = toDate(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
function monday(s) { return addDays(s, -((toDate(s).getUTCDay() + 6) % 7)); }
function daysBetween(a, b) { return Math.round((toDate(b) - toDate(a)) / 864e5); }
function round(v, n) { var k = Math.pow(10, n); return Math.round(v * k) / k; }
function pad(n) { return n < 10 ? '0' + n : '' + n; }
function localToday() {
  var t = new Date();
  return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
}
function clock(sec) {
  if (!isFinite(sec) || sec <= 0) return null;
  var s = Math.round(sec);
  return Math.floor(s / 60) + ':' + pad(s % 60);
}
function discipline(sport) {
  var s = String(sport);
  if (s === 'Swim') return 'swim_h';
  if (s.indexOf('Ride') >= 0 || s === 'Handcycle' || s === 'Velomobile') return 'bike_h';
  if (s === 'Run' || s === 'TrailRun' || s === 'VirtualRun') return 'run_h';
  if (s === 'WeightTraining' || s === 'Workout' || s === 'Crossfit') return 'strength_h';
  return '';
}
function day(a) { return String(a.start).slice(0, 10); }
function hrs(a) { return (+a.moving_s || 0) / 3600; }
/* Activities that count toward training, up to and including today. */
function counted(acts, today) {
  return (acts || []).filter(function (a) { return discipline(a.sport) && day(a) <= today; });
}
function emptyBucket(extra) {
  var o = extra || {};
  KEYS.forEach(function (k) { o[k] = 0; });
  o.sessions = 0;
  return o;
}
function closeBucket(o) {
  o.done_h = round(o.swim_h + o.bike_h + o.run_h + o.strength_h, 1);
  KEYS.forEach(function (k) { o[k] = round(o[k], 2); });
  return o;
}

function currentIndex(plan, today) {
  for (var i = 0; i < plan.length; i++) {
    if (plan[i].start <= today && today <= plan[i].end) return i;
  }
  return today < plan[0].start ? 0 : plan.length - 1;
}

/* The last n Monday-to-Sunday weeks, ending with the week that holds today. */
function weekly(plan, acts, today, n) {
  var cur = monday(today), target = {}, list = counted(acts, today), out = [];
  (plan || []).forEach(function (r) { target[r.start] = +r.hours; });
  for (var i = n - 1; i >= 0; i--) {
    var key = addDays(cur, -7 * i);
    var o = emptyBucket({ week_start: key });
    list.forEach(function (a) {
      if (monday(day(a)) !== key) return;
      o[discipline(a.sport)] += hrs(a);
      o.sessions += 1;
    });
    closeBucket(o);
    o.plan_h = target[key] == null ? null : target[key];
    out.push(o);
  }
  return out;
}

/* Every calendar month from the first counted activity to the month of today. */
function monthly(acts, today) {
  var list = counted(acts, today), out = [];
  if (!list.length) return out;
  var first = list.reduce(function (m, a) { return day(a) < m ? day(a) : m; }, today).slice(0, 7);
  var y = +first.slice(0, 4), m = +first.slice(5, 7), last = today.slice(0, 7);
  for (;;) {
    var key = y + '-' + pad(m);
    var o = emptyBucket({ month: key });
    list.forEach(function (a) {
      if (day(a).slice(0, 7) !== key) return;
      o[discipline(a.sport)] += hrs(a);
      o.sessions += 1;
    });
    out.push(closeBucket(o));
    if (key >= last) break;
    m += 1; if (m > 12) { m = 1; y += 1; }
  }
  return out;
}

function alltime(acts, today) {
  var list = counted(acts, today);
  var o = { activities: list.length, hours: 0, runs: 0, swims: 0, rides: 0, strength: 0,
    first: null, longest_run_mi: 0, longest_run_day: null };
  list.forEach(function (a) {
    var d = discipline(a.sport);
    o.hours += hrs(a);
    if (!o.first || day(a) < o.first) o.first = day(a);
    if (d === 'run_h') { o.runs += 1; if ((+a.mi || 0) > o.longest_run_mi) { o.longest_run_mi = +a.mi; o.longest_run_day = day(a); } }
    if (d === 'swim_h') o.swims += 1;
    if (d === 'bike_h') o.rides += 1;
    if (d === 'strength_h') o.strength += 1;
  });
  o.hours = round(o.hours, 1);
  o.longest_run_mi = round(o.longest_run_mi, 1);
  return o;
}

/* The KPIs. "now" is the 28 days ending today; "prev" is the 28 days before that. */
function kpis(plan, acts, today) {
  var d1 = addDays(today, -27), d0 = addDays(today, -55);
  function blank() { return { h: 0, n: 0, runS: 0, runMi: 0, swimS: 0, swimYd: 0, bikeS: 0, bikeMi: 0, longRun: 0, longRide: 0, longSwim: 0 }; }
  var now = blank(), prev = blank(), doneSince = 0;
  var planStart = plan && plan.length ? plan[0].start : null;
  counted(acts, today).forEach(function (a) {
    var d = discipline(a.sport), dd = day(a);
    var sec = +a.moving_s || 0, mi = +a.mi || 0, yd = +a.swim_yd || 0;
    if (planStart && dd >= planStart) doneSince += sec / 3600;
    var w = dd >= d1 ? now : dd >= d0 ? prev : null;
    if (!w) return;
    w.h += sec / 3600; w.n += 1;
    if (d === 'run_h') {
      w.longRun = Math.max(w.longRun, mi);
      if (mi >= 1) { w.runS += sec; w.runMi += mi; }            /* runs under 1 mi: recording noise */
    }
    if (d === 'bike_h') { w.longRide = Math.max(w.longRide, mi); w.bikeS += sec; w.bikeMi += mi; }
    if (d === 'swim_h') {
      w.longSwim = Math.max(w.longSwim, yd);
      if (yd > 0 && sec / yd * 100 >= 70) { w.swimS += sec; w.swimYd += yd; }  /* faster than 1:10/100yd: recording error */
    }
  });
  var planned = 0;
  (plan || []).forEach(function (r) {
    if (r.end < today) planned += +r.hours;
    else if (r.start <= today) planned += +r.hours * (daysBetween(r.start, today) + 1) / 7;
  });
  function pct(v, full) { return v > 0 ? Math.min(100, Math.round(v / full * 100)) : 0; }
  function orNull(v, n) { return v > 0 ? round(v, n) : null; }
  var cur = plan && plan.length ? plan[currentIndex(plan, today)] : null;
  return {
    window_start: d1,
    days_to_race: Math.max(0, daysBetween(today, RACE.date)),
    week: cur ? +cur.week : null, weeks_total: plan ? plan.length : null, phase: cur ? cur.phase : null,
    week_start: cur ? cur.start : null, plan_hours: cur ? +cur.hours : null,
    target_ride_h: cur ? +cur.long_ride_h : null, target_run_mi: cur ? +cur.long_run_mi : null, target_swim_yd: cur ? +cur.long_swim_yd : null,
    adherence_pct: planned > 0 ? Math.round(doneSince / planned * 100) : null,
    done_since_h: round(doneSince, 1), planned_to_date_h: round(planned, 1),
    hours_wk: round(now.h / 4, 1), hours_wk_prev: round(prev.h / 4, 1),
    sessions_wk: round(now.n / 4, 1), sessions_wk_prev: round(prev.n / 4, 1),
    ramp_pct: prev.h > 0 ? Math.round((now.h - prev.h) / prev.h * 100) : null,
    long_swim_yd: orNull(now.longSwim, 0), long_swim_pct: pct(now.longSwim, RACE.swim_yd),
    long_ride_mi: orNull(now.longRide, 1), long_ride_pct: pct(now.longRide, RACE.bike_mi),
    long_run_mi: orNull(now.longRun, 1), long_run_pct: pct(now.longRun, RACE.run_mi),
    run_pace: now.runMi > 0 ? clock(now.runS / now.runMi) : null,
    run_pace_prev: prev.runMi > 0 ? clock(prev.runS / prev.runMi) : null,
    swim_pace: now.swimYd > 0 ? clock(now.swimS / now.swimYd * 100) : null,
    swim_pace_prev: prev.swimYd > 0 ? clock(prev.swimS / prev.swimYd * 100) : null,
    bike_mph: now.bikeS > 0 ? round(now.bikeMi / (now.bikeS / 3600), 1) : null,
    bike_mph_prev: prev.bikeS > 0 ? round(prev.bikeMi / (prev.bikeS / 3600), 1) : null
  };
}

function phases(plan) {
  var out = [];
  (plan || []).forEach(function (r) {
    var last = out[out.length - 1];
    if (!last || last.phase !== r.phase) { last = { phase: r.phase, start: r.start, end: r.end, weeks: 0, sum: 0, focus: r.focus }; out.push(last); }
    last.end = r.end; last.weeks += 1; last.sum += +r.hours;
  });
  out.forEach(function (p) { p.avg_hours = round(p.sum / p.weeks, 1); delete p.sum; });
  return out;
}


/* One discipline ('swim_h', 'bike_h' or 'run_h'): totals, the last 28 days, a rate per month and the newest sessions.
   rate is seconds per mile for runs, seconds per 100 yd for swims and mph for rides; null where it cannot be trusted. */
function rateOf(a, key) {
  var sec = +a.moving_s || 0, mi = +a.mi || 0, yd = +a.swim_yd || 0;
  if (key === 'run_h') return mi >= 1 && sec > 0 ? sec / mi : null;
  if (key === 'swim_h') return yd > 0 && sec / yd * 100 >= 70 ? sec / yd * 100 : null;
  return sec > 0 && mi > 0 ? mi / (sec / 3600) : null;
}
function distOf(a, key) { return key === 'swim_h' ? +a.swim_yd || 0 : +a.mi || 0; }

function disciplineStats(acts, today, key) {
  var list = counted(acts, today).filter(function (a) { return discipline(a.sport) === key; });
  var d1 = addDays(today, -27);
  var o = { sessions: list.length, hours: 0, distance: 0, longest: 0, longest_day: null,
    last28: { sessions: 0, hours: 0, distance: 0 }, months: [], recent: [] };
  list.forEach(function (a) {
    var dist = distOf(a, key);
    o.hours += hrs(a); o.distance += dist;
    if (dist > o.longest) { o.longest = dist; o.longest_day = day(a); }
    if (day(a) >= d1) { o.last28.sessions += 1; o.last28.hours += hrs(a); o.last28.distance += dist; }
  });
  monthly(acts, today).forEach(function (m) {
    var sec = 0, dist = 0, n = 0, hours = 0, total = 0;
    list.forEach(function (a) {
      if (day(a).slice(0, 7) !== m.month) return;
      n += 1; hours += hrs(a); total += distOf(a, key);
      if (rateOf(a, key) != null) { sec += +a.moving_s; dist += distOf(a, key); }
    });
    var rate = dist > 0 ? (key === 'run_h' ? sec / dist : key === 'swim_h' ? sec / dist * 100 : dist / (sec / 3600)) : null;
    o.months.push({ month: m.month, sessions: n, hours: round(hours, 2), distance: round(total, key === 'swim_h' ? 0 : 1), rate: rate });
  });
  o.recent = list.slice().sort(function (a, b) { return a.start < b.start ? 1 : -1; }).slice(0, 8).map(function (a) {
    return { start: a.start, day: day(a), sport: a.sport, moving_s: +a.moving_s || 0, distance: distOf(a, key), rate: rateOf(a, key) };
  });
  o.hours = round(o.hours, 1);
  o.distance = round(o.distance, key === 'swim_h' ? 0 : 1);
  o.longest = round(o.longest, key === 'swim_h' ? 0 : 1);
  o.last28.hours = round(o.last28.hours, 1);
  o.last28.distance = round(o.last28.distance, key === 'swim_h' ? 0 : 1);
  return o;
}

function duration(sec) {
  var s = Math.round(+sec || 0), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
  return h > 0 ? h + ':' + pad(m) + ':' + pad(s % 60) : m + ':' + pad(s % 60);
}

export { RACE, KEYS, toDate, addDays, monday, daysBetween, round, clock, duration, discipline, localToday, currentIndex,
  weekly, monthly, alltime, kpis, phases, disciplineStats, rateOf, distOf };
