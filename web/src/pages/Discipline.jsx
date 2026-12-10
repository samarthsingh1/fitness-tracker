import { PageHeader, Section, Tile, Meter, DataTable, Numbers } from '../components/Parts.jsx';
import { StackedBars, LineChart } from '../components/Charts.jsx';
import { RACE, clock, duration } from '../lib/kpi.js';
import { num, dayMedium, monthShort, monthLong, NBSP } from '../format.js';

const INFO = {
  swim: { key: 'swim_h', title: 'Swim', tone: 'var(--swim)', unit: 'yd', race: RACE.swim_yd, raceText: `2,112${NBSP}yd`,
    rateLabel: 'Pace', rateUnit: `/100${NBSP}yd`, rate: clock, now: 'swim_pace', prev: 'swim_pace_prev', longest: 'long_swim_yd', pct: 'long_swim_pct',
    target: (k) => `${num(k.target_swim_yd)}${NBSP}yd`, note: `Swims faster than 1:10 per 100${NBSP}yd are treated as recording errors and left out of pace.` },
  bike: { key: 'bike_h', title: 'Bike', tone: 'var(--bike)', unit: 'mi', race: RACE.bike_mi, raceText: `56${NBSP}mi`,
    rateLabel: 'Speed', rateUnit: 'mph', rate: (v) => num(Math.round(v * 10) / 10), now: 'bike_mph', prev: 'bike_mph_prev', longest: 'long_ride_mi', pct: 'long_ride_pct',
    target: (k) => `${num(k.target_ride_h)}${NBSP}h`, note: 'Speed is distance over moving time.' },
  run: { key: 'run_h', title: 'Run', tone: 'var(--run)', unit: 'mi', race: RACE.run_mi, raceText: `13.1${NBSP}mi`,
    rateLabel: 'Pace', rateUnit: '/mi', rate: clock, now: 'run_pace', prev: 'run_pace_prev', longest: 'long_run_mi', pct: 'long_run_pct',
    target: (k) => `${num(k.target_run_mi)}${NBSP}mi`, note: `Runs under 1${NBSP}mi are treated as recording noise and left out of pace.` }
};

export default function Discipline({ data, which }) {
  const info = INFO[which], s = data.discipline[which], k = data.kpi;
  const rate = (v) => (v == null ? '—' : info.rate(v));
  const tones = { distance: info.tone };
  return (
    <>
      <PageHeader eyebrow="Discipline" title={info.title}>
        The race leg is {info.raceText}. This week’s long-session target is {info.target(k)}.
      </PageHeader>

      {s.sessions === 0 && (
        <p className="empty">No {info.title.toLowerCase()} sessions are logged yet. Record one on Strava and refresh the data file; every number on this page fills in from there.</p>
      )}

      <section aria-label={`${info.title} numbers`}>
        <div className="tiles">
          <Tile label="Longest, Last 28 Days" tone={info.tone} value={num(k[info.longest])} unit={info.unit} foot={`${k[info.pct]}% of the ${info.raceText} race leg`}>
            <Meter percent={k[info.pct]} tone={info.tone} />
          </Tile>
          <Tile label={`${info.rateLabel}, Last 28 Days`} value={k[info.now] == null ? '—' : String(k[info.now])} unit={info.rateUnit} foot={`Before: ${k[info.prev] == null ? '—' : k[info.prev]}${NBSP}${info.rateUnit}`} />
          <Tile label="Sessions, Last 28 Days" value={num(s.last28.sessions)} foot={`${num(s.last28.distance)}${NBSP}${info.unit} in ${num(s.last28.hours)}${NBSP}h`} />
          <Tile label="All Time" value={num(s.distance)} unit={info.unit} foot={`${num(s.sessions)} sessions, ${num(s.hours)}${NBSP}h. Longest: ${num(s.longest || null)}${NBSP}${info.unit}${s.longest_day ? ' on ' + dayMedium(s.longest_day) : ''}`} />
        </div>
      </section>

      <Section id="distance" title={`Distance per Month (${info.unit})`} sub="Every month since your first activity on Strava.">
        <StackedBars rows={s.months} keys={['distance']} tones={tones} label={(r) => monthShort(r.month)} labelWidth={52}
          aria={`Bars of ${info.title.toLowerCase()} distance per month.`}
          tip={(r) => [monthLong(r.month), [`${num(r.distance)}${NBSP}${info.unit} in ${r.sessions} sessions`, `${num(r.hours)}${NBSP}h`]]} />
      </Section>

      <Section id="rate" title={`${info.rateLabel} per Month (${info.rateUnit})`} sub={info.note + ' Months without a usable session are left as gaps.'}>
        <LineChart rows={s.months} value={(r) => r.rate} label={(r) => monthShort(r.month)} format={rate} tone={info.tone}
          aria={`Line of ${info.title.toLowerCase()} ${info.rateLabel.toLowerCase()} per month.`}
          tip={(r) => [monthLong(r.month), [`${rate(r.rate)}${NBSP}${info.rateUnit}`, `${r.sessions} sessions`]]} />
        <Numbers>
          <DataTable caption={`${info.title} by month`} rows={s.months} rowKey={(r) => r.month}
            columns={[{ key: 'month', label: 'Month', format: monthLong }, { key: 'sessions', label: 'Sessions', right: true },
              { key: 'distance', label: `Distance (${info.unit})`, right: true }, { key: 'hours', label: 'Hours', right: true },
              { key: 'rate', label: `${info.rateLabel} (${info.rateUnit})`, right: true, format: rate }]} />
        </Numbers>
      </Section>

      <Section id="recent" title="Latest Sessions">
        <DataTable caption={`The ${s.recent.length || ''} most recent ${info.title.toLowerCase()} sessions`} rows={s.recent} rowKey={(r) => r.start}
          empty={`No ${info.title.toLowerCase()} sessions yet.`}
          columns={[{ key: 'day', label: 'Date', format: dayMedium }, { key: 'distance', label: `Distance (${info.unit})`, right: true },
            { key: 'moving_s', label: 'Moving Time', right: true, format: duration }, { key: 'rate', label: `${info.rateLabel} (${info.rateUnit})`, right: true, format: rate }]} />
      </Section>
    </>
  );
}
