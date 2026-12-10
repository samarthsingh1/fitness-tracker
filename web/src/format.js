import { toDate } from './lib/kpi.js';

export var NBSP = ' ';
var number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

export function num(v) { return v == null || v === '' || (typeof v === 'number' && !isFinite(v)) ? '—' : number.format(v); }
export function signed(v) { return v == null ? '—' : (v > 0 ? '+' : '') + number.format(v); }
export function text(v) { return v == null || v === '' ? '—' : String(v); }

function dateFmt(opts) {
  var f = new Intl.DateTimeFormat(undefined, Object.assign({ timeZone: 'UTC' }, opts));
  return function (s) { return s ? f.format(toDate(s)) : '—'; };
}
export var dayShort = dateFmt({ month: 'short', day: 'numeric' });
export var dayMedium = dateFmt({ month: 'short', day: 'numeric', year: 'numeric' });
export var dayLong = dateFmt({ month: 'long', day: 'numeric', year: 'numeric' });
export var monthOnly = dateFmt({ month: 'short' });
export function monthShort(m) { return dateFmt({ month: 'short', year: '2-digit' })(m + '-01'); }
export function monthLong(m) { return dateFmt({ month: 'long', year: 'numeric' })(m + '-01'); }
