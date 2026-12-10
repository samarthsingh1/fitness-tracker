import { useEffect, useRef, useState } from 'react';
import { num } from '../format.js';

export const TONES = { swim_h: 'var(--swim)', bike_h: 'var(--bike)', run_h: 'var(--run)', strength_h: 'var(--strength)' };
export const NAMES = { swim_h: 'Swim', bike_h: 'Bike', run_h: 'Run', strength_h: 'Strength' };

/* Width of an element, kept current as the layout changes. */
function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    setWidth(node.clientWidth);
    if (!('ResizeObserver' in window)) return undefined;
    const observer = new ResizeObserver((entries) => setWidth(Math.round(entries[0].contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

function niceMax(v) {
  if (!(v > 0)) return 1;
  const step = Math.pow(10, Math.floor(Math.log10(v))), n = v / step;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 4 ? 4 : n <= 5 ? 5 : n <= 8 ? 8 : 10) * step;
}

function Tip({ tip, host }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ left: 0, top: 0 });
  useEffect(() => {
    if (!tip || !ref.current || !host.current) return;
    const box = host.current.getBoundingClientRect(), w = ref.current.offsetWidth, hgt = ref.current.offsetHeight;
    let left = tip.x + 14;
    if (left + w > box.width) left = Math.max(0, tip.x - w - 14);
    setPos({ left, top: Math.max(0, Math.min(tip.y - 12, box.height - hgt)) });
  }, [tip, host]);
  if (!tip) return null;
  return (
    <div className="tip" ref={ref} style={{ transform: `translate(${pos.left}px, ${pos.top}px)` }}>
      <b>{tip.head}</b>
      {tip.lines.map((line) => <div key={line}>{line}</div>)}
    </div>
  );
}

function useTip(host) {
  const [tip, setTip] = useState(null);
  function open(event, content) {
    const box = host.current.getBoundingClientRect();
    setTip({ x: event.clientX - box.left, y: event.clientY - box.top, head: content[0], lines: content[1] });
  }
  return [tip, open, () => setTip(null)];
}

function Axis({ top, y, left, right, format }) {
  return [0, 1, 2, 3, 4].map((g) => {
    const v = top * g / 4;
    return (
      <g key={g}>
        <line className="gridline" x1={left} x2={right} y1={y(v)} y2={y(v)} />
        <text x={left - 6} y={y(v) + 4} textAnchor="end">{format ? format(v) : num(v)}</text>
      </g>
    );
  });
}

/* Stacked bars. keys are the stacked fields; target(row) draws a line across a bar; now outlines one bar;
   groups labels runs of rows along the top; tip(row) returns [heading, lines]. */
export function StackedBars({ rows, keys, tones = TONES, label, labelWidth = 46, labelOnChange = false, target, now, groups, tip, height = 230, aria }) {
  const [host, hostWidth] = useWidth();
  const [shown, open, close] = useTip(host);
  const W = Math.max(280, hostWidth - 16), H = height;
  const m = { top: groups ? 26 : 10, right: 6, bottom: 24, left: 34 };
  const iw = W - m.left - m.right, ih = H - m.top - m.bottom;
  const step = iw / Math.max(1, rows.length), bw = Math.max(2, step * (rows.length > 30 ? 0.8 : 0.68));
  const total = (r) => keys.reduce((s, k) => s + (+r[k] || 0), 0);
  const top = niceMax(rows.reduce((mx, r) => Math.max(mx, total(r), target ? target(r) || 0 : 0), 0));
  const y = (v) => m.top + ih - v / top * ih;
  const x = (i) => m.left + i * step + (step - bw) / 2;
  const every = Math.max(1, Math.ceil(labelWidth / step));
  let previous = null;

  return (
    <div className="chart" ref={host} style={{ minHeight: H + 16 }}>
      {hostWidth > 0 && (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
          <Axis top={top} y={y} left={m.left} right={W - m.right} />
          {groups && groups.map((grp, n) => {
            const x0 = m.left + grp.at * step, x1 = m.left + (n + 1 < groups.length ? groups[n + 1].at : rows.length) * step;
            return (
              <g key={grp.name}>
                {grp.at > 0 && <line className="phase-line" x1={x0} x2={x0} y1={m.top - 14} y2={m.top + ih} />}
                {x1 - x0 > grp.name.length * 7 + 8 && <text x={x0 + 4} y={m.top - 8}>{grp.name}</text>}
              </g>
            );
          })}
          {rows.map((r, i) => {
            let base = 0;
            const t = target ? target(r) : null;
            return (
              <g key={i}>
                {keys.map((k) => {
                  const v = +r[k] || 0;
                  if (v <= 0) return null;
                  const rect = <rect key={k} x={x(i)} width={bw} y={y(base + v)} height={Math.max(0, y(base) - y(base + v))} rx={Math.min(3, bw / 3)} style={{ fill: tones[k] }} />;
                  base += v;
                  return rect;
                })}
                {t != null && <line className="target" x1={x(i) - 3} x2={x(i) + bw + 3} y1={y(t)} y2={y(t)} />}
                {now === i && <rect className="now" x={x(i) - 2} width={bw + 4} y={y(base) - 2} height={y(0) - y(base) + 2} rx="3" />}
              </g>
            );
          })}
          {rows.map((r, i) => {
            const textLabel = label(r, i);
            if (labelOnChange) {
              if (textLabel === previous) return null;
              previous = textLabel;
              if (i > 0 && i < every) return null;
            } else if ((rows.length - 1 - i) % every) return null;
            return <text key={i} x={m.left + i * step + step / 2} y={H - 6} textAnchor="middle">{textLabel}</text>;
          })}
          {tip && rows.map((r, i) => (
            <rect key={i} className="hit" x={m.left + i * step} width={step} y={m.top} height={ih}
              onPointerMove={(e) => open(e, tip(r))} onPointerDown={(e) => open(e, tip(r))} onPointerLeave={close} />
          ))}
        </svg>
      )}
      <Tip tip={shown} host={host} />
    </div>
  );
}

/* A line through the rows that have a value; gaps are left as gaps, never joined. */
export function LineChart({ rows, value, label, labelWidth = 52, format, tone = 'var(--ink)', tip, height = 210, aria }) {
  const [host, hostWidth] = useWidth();
  const [shown, open, close] = useTip(host);
  const W = Math.max(280, hostWidth - 16), H = height;
  const m = { top: 12, right: 10, bottom: 24, left: 44 };
  const iw = W - m.left - m.right, ih = H - m.top - m.bottom;
  const step = iw / Math.max(1, rows.length);
  const values = rows.map(value);
  const present = values.filter((v) => v != null);
  const top = niceMax(present.length ? Math.max.apply(null, present) : 1);
  const y = (v) => m.top + ih - v / top * ih;
  const x = (i) => m.left + i * step + step / 2;
  const every = Math.max(1, Math.ceil(labelWidth / step));
  const segments = [];
  let run = [];
  values.forEach((v, i) => {
    if (v == null) { if (run.length) segments.push(run); run = []; } else run.push(`${x(i)},${y(v)}`);
  });
  if (run.length) segments.push(run);

  return (
    <div className="chart" ref={host} style={{ minHeight: H + 16 }}>
      {hostWidth > 0 && (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
          <Axis top={top} y={y} left={m.left} right={W - m.right} format={format} />
          {segments.map((pts, i) => <polyline key={i} points={pts.join(' ')} fill="none" style={{ stroke: tone }} strokeWidth="2" strokeLinejoin="round" />)}
          {values.map((v, i) => v != null && <circle key={i} cx={x(i)} cy={y(v)} r="3.5" style={{ fill: tone }} />)}
          {rows.map((r, i) => ((rows.length - 1 - i) % every ? null : <text key={i} x={x(i)} y={H - 6} textAnchor="middle">{label(r)}</text>))}
          {tip && rows.map((r, i) => (
            <rect key={i} className="hit" x={m.left + i * step} width={step} y={m.top} height={ih}
              onPointerMove={(e) => open(e, tip(r))} onPointerDown={(e) => open(e, tip(r))} onPointerLeave={close} />
          ))}
        </svg>
      )}
      <Tip tip={shown} host={host} />
    </div>
  );
}

export function Legend({ keys = ['swim_h', 'bike_h', 'run_h', 'strength_h'], target = false }) {
  return (
    <ul className="legend" aria-hidden="true">
      {keys.map((k) => <li key={k}><i className="dot" style={{ background: TONES[k] }} />{NAMES[k]}</li>)}
      {target && <li><i className="tick" />Plan Target</li>}
    </ul>
  );
}
