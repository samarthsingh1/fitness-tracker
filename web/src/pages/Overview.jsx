import { PageHeader, Section, Tile, Meter, DataTable } from '../components/Parts.jsx';
import { num, text, dayShort, NBSP } from '../format.js';

export const PLAN_COLUMNS = [
  { key: 'week', label: 'Week' }, { key: 'start', label: 'Starts', format: dayShort }, { key: 'phase', label: 'Phase' }, { key: 'load', label: 'Type' },
  { key: 'hours', label: 'Hours', right: true }, { key: 'long_ride_h', label: 'Long Ride (h)', right: true },
  { key: 'long_run_mi', label: 'Long Run (mi)', right: true }, { key: 'long_swim_yd', label: 'Long Swim (yd)', right: true }
];

export function adherenceStatus(v) { return v == null ? undefined : v >= 90 ? 'ok' : v >= 70 ? 'warn' : 'bad'; }

export default function Overview({ data }) {
  const { kpi: k, weekly, plan, now } = data;
  const week = weekly[weekly.length - 1];
  return (
    <>
      <PageHeader eyebrow={`Sunday, September${NBSP}12, 2027 · Santa Cruz, California`} title="Road to 70.3 Santa Cruz">
        A 1.2{NBSP}mi swim, a 56{NBSP}mi bike and a 13.1{NBSP}mi run. This is week <b>{text(k.week)}</b> of <b>{text(k.weeks_total)}</b>, in the <b>{text(k.phase)}</b> phase.
      </PageHeader>

      <section aria-label="Headline numbers">
        <div className="tiles">
          <Tile accent label="Days to Race" value={num(k.days_to_race)} foot={`Until September${NBSP}12, 2027`} />
          <Tile label="Done This Week" value={num(week.done_h)} unit="h" foot={`Of ${num(k.plan_hours)}${NBSP}h planned, week of ${dayShort(k.week_start)}`} />
          <Tile label="Plan Adherence" value={num(k.adherence_pct)} unit="%" tight status={adherenceStatus(k.adherence_pct)}
            foot={`${num(k.done_since_h)}${NBSP}h done of ${num(k.planned_to_date_h)}${NBSP}h planned since December${NBSP}7, counting this week up to today`} />
          <Tile label="Hours per Week" value={num(k.hours_wk)} unit="h" foot={`Last 28${NBSP}days. The 28${NBSP}days before: ${num(k.hours_wk_prev)}${NBSP}h`} />
        </div>
      </section>

      <Section id="readiness" title="Race-Distance Readiness"
        sub={`Your longest swim, ride and run in the last 28${NBSP}days, as a share of the race distance. A bar fills when one session covers the whole leg.`}>
        <div className="tiles tiles-3">
          <Tile label="Longest Swim" tone="var(--swim)" value={num(k.long_swim_yd)} unit="yd"
            foot={<>{k.long_swim_pct}% of the 2,112{NBSP}yd swim. This week’s target: {num(k.target_swim_yd)}{NBSP}yd. <a href="#/swim">Swim Details</a></>}>
            <Meter percent={k.long_swim_pct} tone="var(--swim)" />
          </Tile>
          <Tile label="Longest Ride" tone="var(--bike)" value={num(k.long_ride_mi)} unit="mi"
            foot={<>{k.long_ride_pct}% of the 56{NBSP}mi bike. This week’s target: {num(k.target_ride_h)}{NBSP}h. <a href="#/bike">Bike Details</a></>}>
            <Meter percent={k.long_ride_pct} tone="var(--bike)" />
          </Tile>
          <Tile label="Longest Run" tone="var(--run)" value={num(k.long_run_mi)} unit="mi"
            foot={<>{k.long_run_pct}% of the 13.1{NBSP}mi run. This week’s target: {num(k.target_run_mi)}{NBSP}mi. <a href="#/run">Run Details</a></>}>
            <Meter percent={k.long_run_pct} tone="var(--run)" />
          </Tile>
        </div>
      </Section>

      <Section id="next" title="This Week & the Next Three" sub="Weekly targets from the plan. Long sessions are the single longest ride, run and swim of the week.">
        <DataTable caption="Targets for this week and the next three" columns={PLAN_COLUMNS} rows={plan.slice(now, now + 4)}
          rowKey={(r) => r.week} rowClass={(r, i) => (i === 0 ? 'is-now' : undefined)} />
        <p className="more"><a href="#/plan">See the Whole Plan</a></p>
      </Section>
    </>
  );
}
