import { PageHeader, Section, Tile, DataTable, Numbers, SPLIT_COLUMNS } from '../components/Parts.jsx';
import { StackedBars, Legend, NAMES } from '../components/Charts.jsx';
import { KEYS } from '../lib/kpi.js';
import { num, signed, text, dayShort, dayLong, monthShort, monthLong, NBSP } from '../format.js';
import { adherenceStatus } from './Overview.jsx';

const split = (r) => KEYS.map((k) => `${NAMES[k]} ${num(+r[k] || 0)}${NBSP}h`);

export default function Progress({ data }) {
  const { kpi: k, weekly, monthly, all } = data;
  return (
    <>
      <PageHeader eyebrow="Progress" title="Consistency & Volume">
        Each KPI covers the last 28{NBSP}days, next to the 28{NBSP}days before, so you can see which way things are moving.
      </PageHeader>

      <section aria-label="Consistency numbers">
        <div className="tiles">
          <Tile label="Plan Adherence" value={num(k.adherence_pct)} unit="%" tight status={adherenceStatus(k.adherence_pct)}
            foot={`${num(k.done_since_h)}${NBSP}h done of ${num(k.planned_to_date_h)}${NBSP}h planned since December${NBSP}7`} />
          <Tile label="Sessions per Week" value={num(k.sessions_wk)} foot={`Before: ${num(k.sessions_wk_prev)}`} />
          <Tile label="Hours per Week" value={num(k.hours_wk)} unit="h" foot={`Before: ${num(k.hours_wk_prev)}${NBSP}h`} />
          <Tile label="Change in Hours" value={signed(k.ramp_pct)} unit="%" tight foot={`Last 28${NBSP}days against the 28 before`} />
        </div>
      </section>

      <Section id="weekly" title="Completed Hours per Week"
        sub={`The last 12${NBSP}weeks by moving time. Swims, rides, runs and weight training count; walks and hikes do not. The line across a bar is the plan’s target for that week.`}>
        <Legend target />
        <StackedBars rows={weekly} keys={KEYS} label={(r) => dayShort(r.week_start)} target={(r) => r.plan_h}
          aria="Stacked bars of completed training hours per week by discipline for the last 12 weeks, with the plan target marked on weeks since the plan began."
          tip={(r) => [`Week of ${dayShort(r.week_start)}`,
            [`Done ${num(r.done_h)}${NBSP}h in ${r.sessions} sessions`].concat(r.plan_h != null ? [`Plan ${num(r.plan_h)}${NBSP}h`] : [], split(r))]} />
        <Numbers>
          <DataTable caption="Completed hours per week, last 12 weeks" rows={weekly} rowKey={(r) => r.week_start}
            columns={[{ key: 'week_start', label: 'Week Of', format: dayShort }, { key: 'sessions', label: 'Sessions', right: true },
              { key: 'done_h', label: 'Done (h)', right: true }, { key: 'plan_h', label: 'Plan (h)', right: true }].concat(SPLIT_COLUMNS)} />
        </Numbers>
      </Section>

      <Section id="monthly" title="Hours per Month Since the First Activity"
        sub={`Since ${dayLong(all.first)}: ${num(all.activities)} sessions and ${num(all.hours)}${NBSP}h, made up of ${num(all.runs)} runs, ${num(all.swims)} swims, ${num(all.rides)} rides and ${num(all.strength)} strength sessions. Longest run: ${num(all.longest_run_mi)}${NBSP}mi on ${dayLong(all.longest_run_day)}.`}>
        <Legend />
        <StackedBars rows={monthly} keys={KEYS} label={(r) => monthShort(r.month)} labelWidth={52}
          aria="Stacked bars of training hours per month by discipline, from the first activity to this month."
          tip={(r) => [monthLong(r.month), [`Total ${num(r.done_h)}${NBSP}h in ${r.sessions} sessions`].concat(split(r))]} />
        <Numbers>
          <DataTable caption="Training hours per month" rows={monthly} rowKey={(r) => r.month}
            columns={[{ key: 'month', label: 'Month', format: monthLong }, { key: 'sessions', label: 'Sessions', right: true },
              { key: 'done_h', label: 'Total (h)', right: true }].concat(SPLIT_COLUMNS)} />
        </Numbers>
      </Section>
    </>
  );
}
