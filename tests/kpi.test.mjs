import assert from 'node:assert';
import fs from 'node:fs';
import * as K from '../web/src/lib/kpi.js';
const read = (f) => JSON.parse(fs.readFileSync(new URL('../web/src/data/' + f, import.meta.url)));
const plan = read('plan.json').rows, acts = read('activities.json').activities, today = '2026-12-09';

assert.strictEqual(K.monday('2026-12-09'), '2026-12-07');
assert.strictEqual(K.monday('2026-12-13'), '2026-12-07');
assert.strictEqual(K.clock(605.2), '10:05');
assert.strictEqual(K.duration(12471), '3:27:51');

const k = K.kpis(plan, acts, today);
assert.strictEqual(k.days_to_race, 277);
assert.strictEqual(k.week, 1);
assert.strictEqual(k.done_since_h, 0.9);          // run 1877 s + swim 1196 s
assert.strictEqual(k.planned_to_date_h, 1.3);     // 3 h * 3/7
assert.strictEqual(k.adherence_pct, 66);
assert.strictEqual(k.sessions_wk, 1.5);
assert.strictEqual(k.long_swim_yd, 1925);
assert.strictEqual(k.long_ride_mi, null);
assert.strictEqual(k.long_run_mi, 4);
assert.strictEqual(k.swim_pace, K.clock((1554 + 1594) / (1050 + 1200) * 100)); // leaves out the 1:02/100yd swim

const w = K.weekly(plan, acts, today, 12);
assert.strictEqual(w[11].week_start, '2026-12-07');
assert.strictEqual(w[11].plan_h, 3);
assert.strictEqual(w[10].plan_h, null);
const a = K.alltime(acts, today);
assert.deepStrictEqual([a.activities, a.runs, a.swims, a.rides, a.strength], [87, 74, 3, 0, 10]);
assert.strictEqual(a.longest_run_mi, 13.3);
const m = K.monthly(acts, today);
assert.strictEqual(m.length, 21);
assert.strictEqual(m.reduce((s, r) => s + r.sessions, 0), 87);
assert.strictEqual(K.phases(plan).length, 6);

const run = K.disciplineStats(acts, today, 'run_h');
assert.strictEqual(run.sessions, 74);
assert.strictEqual(run.longest, 13.3);
assert.strictEqual(run.longest_day, '2026-03-21');
assert.strictEqual(run.last28.sessions, 3);
assert.strictEqual(run.months.length, 21);
assert.strictEqual(run.recent[0].day, '2026-12-07');
const swim = K.disciplineStats(acts, today, 'swim_h');
assert.strictEqual(swim.sessions, 3);
assert.strictEqual(swim.distance, 4175);
assert.strictEqual(swim.recent[0].rate, null);    // the glitched swim has no trusted pace
assert.strictEqual(K.disciplineStats(acts, today, 'bike_h').sessions, 0);
console.log('all tests pass');
