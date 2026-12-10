import { PageHeader, Section, DataTable } from '../components/Parts.jsx';
import { StackedBars, Legend, NAMES } from '../components/Charts.jsx';
import { KEYS } from '../lib/kpi.js';
import { num, dayShort, monthOnly, NBSP } from '../format.js';
import { PLAN_COLUMNS } from './Overview.jsx';

export default function Plan({ data }) {
  const { plan, phases, now } = data;
  const groups = [];
  plan.forEach((r, i) => { if (i === 0 || plan[i - 1].phase !== r.phase) groups.push({ at: i, name: r.phase }); });
  return (
    <>
      <PageHeader eyebrow="Plan" title="The 40-Week Plan">
        From December{NBSP}7, 2026 to race week: 3{NBSP}hours a week rising to 10, then a two-week taper. Every fourth week is lighter until the peak block.
      </PageHeader>

      <Section id="shape" title="Planned Hours per Week" sub="By discipline. The outlined bar is this week.">
        <Legend />
        <StackedBars rows={plan} keys={KEYS} height={290} now={now} groups={groups} labelOnChange labelWidth={34} label={(r) => monthOnly(r.start)}
          aria="Stacked bars of planned weekly training hours by discipline for 40 weeks, rising from 3 hours to 10 before the taper."
          tip={(r) => [`Week ${r.week} · ${dayShort(r.start)} to ${dayShort(r.end)}`,
            [r.phase + (r.load === 'Recovery' ? ', recovery week' : ''), `Total ${num(r.hours)}${NBSP}h`].concat(KEYS.map((key) => `${NAMES[key]} ${num(+r[key] || 0)}${NBSP}h`))]} />
      </Section>

      <Section id="phases" title="Phases">
        <DataTable caption="Average hours are per week across the phase, recovery weeks included" rows={phases} rowKey={(r) => r.phase}
          columns={[{ key: 'phase', label: 'Phase' }, { key: 'start', label: 'Starts', format: dayShort }, { key: 'end', label: 'Ends', format: dayShort },
            { key: 'weeks', label: 'Weeks', right: true }, { key: 'avg_hours', label: 'Avg Hours', right: true }, { key: 'focus', label: 'Focus', wrap: true }]} />
      </Section>

      <Section id="weeks" title="Every Week" sub="This week is in bold.">
        <DataTable caption="All 40 weeks of the plan" columns={PLAN_COLUMNS} rows={plan} rowKey={(r) => r.week} rowClass={(r, i) => (i === now ? 'is-now' : undefined)} />
      </Section>
    </>
  );
}
