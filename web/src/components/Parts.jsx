import { num } from '../format.js';

export function PageHeader({ eyebrow, title, children }) {
  return (
    <header className="page-head">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 id="page-title" tabIndex={-1}>{title}</h1>
      {children && <p className="lede">{children}</p>}
    </header>
  );
}

export function Section({ id, title, sub, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{title}</h2>
      {sub && <p className="sub">{sub}</p>}
      {children}
    </section>
  );
}

/* One KPI: a label, a big figure with its unit, and a line that says what to compare it with. */
export function Tile({ label, value, unit, tight = false, foot, tone, accent = false, status, children }) {
  return (
    <article className={`tile${accent ? ' tile-accent' : ''}`}>
      <h3>{tone && <i className="dot" style={{ background: tone }} aria-hidden="true" />}{label}</h3>
      <p className="num">
        <span className={status ? `is-${status}` : undefined}>{value}</span>
        {unit && <>{tight ? '' : ' '}<span className="unit">{unit}</span></>}
      </p>
      {children}
      {foot && <p className="foot">{foot}</p>}
    </article>
  );
}

export function Meter({ percent, tone, label }) {
  const p = Math.max(0, Math.min(100, percent || 0));
  return (
    <div className="bar" role="img" aria-label={label || `${p}% of the race distance`}>
      <i style={{ transform: `scaleX(${p / 100})`, background: tone }} />
    </div>
  );
}

/* columns: { key, label, right, wrap, format }. rowClass(row, index) may return a class name. */
export function DataTable({ caption, columns, rows, rowKey, rowClass, empty = 'Nothing to show yet.' }) {
  return (
    <div className="scroll">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>{columns.map((c) => <th key={c.key} scope="col" className={c.right ? 'r' : undefined}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={columns.length}>{empty}</td></tr>}
          {rows.map((r, i) => (
            <tr key={rowKey ? rowKey(r) : i} className={rowClass ? rowClass(r, i) : undefined}>
              {columns.map((c) => {
                const v = r[c.key];
                const shown = c.format ? c.format(v, r) : typeof v === 'number' ? num(v) : v == null || v === '' ? '—' : String(v);
                return <td key={c.key} className={[c.right ? 'r' : '', c.wrap ? 'wrap' : ''].join(' ').trim() || undefined}>{shown}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Numbers({ label = 'Show the Numbers', children }) {
  return <details><summary>{label}</summary>{children}</details>;
}

export const SPLIT_COLUMNS = [
  { key: 'swim_h', label: 'Swim (h)', right: true }, { key: 'bike_h', label: 'Bike (h)', right: true },
  { key: 'run_h', label: 'Run (h)', right: true }, { key: 'strength_h', label: 'Strength (h)', right: true }
];
