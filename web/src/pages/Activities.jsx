import { PageHeader, DataTable } from '../components/Parts.jsx';
import { discipline, duration } from '../lib/kpi.js';
import { href } from '../router.js';
import { num, dayMedium } from '../format.js';

const FILTERS = [
  { id: '', label: 'All' }, { id: 'run', label: 'Run', key: 'run_h' }, { id: 'swim', label: 'Swim', key: 'swim_h' },
  { id: 'bike', label: 'Bike', key: 'bike_h' }, { id: 'strength', label: 'Strength', key: 'strength_h' }, { id: 'other', label: 'Other', key: '' }
];
const KIND = { run_h: 'Run', swim_h: 'Swim', bike_h: 'Bike', strength_h: 'Strength', '': 'Other' };
const PER_PAGE = 25;

/* The filter and the page number live in the address, so a view can be linked to and the back button works. */
export default function Activities({ data, query }) {
  const sport = FILTERS.some((f) => f.id === query.get('sport')) ? query.get('sport') : '';
  const filter = FILTERS.find((f) => f.id === sport);
  const rows = data.acts
    .filter((a) => !sport || discipline(a.sport) === filter.key)
    .slice().sort((a, b) => (a.start < b.start ? 1 : -1))
    .map((a) => ({ start: a.start, day: a.start.slice(0, 10), kind: KIND[discipline(a.sport)], sport: a.sport, mi: a.mi || null, swim_yd: a.swim_yd, moving_s: a.moving_s, elapsed_s: a.elapsed_s }));
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, parseInt(query.get('page'), 10) || 1));
  const link = (p, s = sport) => href('/activities', { sport: s, page: p > 1 ? p : null });

  return (
    <>
      <PageHeader eyebrow="Log" title="Activities">
        Every activity in the Strava snapshot, newest first. Names and places are left out. Walks and hikes show as Other and do not count toward training hours.
      </PageHeader>
      <nav className="filters" aria-label="Filter by sport">
        {FILTERS.map((f) => <a key={f.id} href={link(1, f.id)} aria-current={f.id === sport ? 'true' : undefined}>{f.label}</a>)}
      </nav>
      <p className="sub" role="status">{num(rows.length)} activities. Page {page} of {pages}.</p>
      <DataTable caption="Distance is in miles; swims also show yards" rows={rows.slice((page - 1) * PER_PAGE, page * PER_PAGE)} rowKey={(r) => r.start}
        empty="No activities of this kind yet."
        columns={[{ key: 'day', label: 'Date', format: dayMedium }, { key: 'kind', label: 'Kind' }, { key: 'sport', label: 'Strava Sport' },
          { key: 'mi', label: 'Miles', right: true }, { key: 'swim_yd', label: 'Swim (yd)', right: true },
          { key: 'moving_s', label: 'Moving Time', right: true, format: duration }, { key: 'elapsed_s', label: 'Elapsed Time', right: true, format: duration }]} />
      <nav className="pager" aria-label="Pages of activities">
        {page > 1 ? <a href={link(page - 1)}>Newer</a> : <span aria-disabled="true">Newer</span>}
        {page < pages ? <a href={link(page + 1)}>Older</a> : <span aria-disabled="true">Older</span>}
      </nav>
    </>
  );
}
