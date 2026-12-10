import { useEffect, useState } from 'react';

/* A small hash router: "#/plan?page=2" -> { path: '/plan', query: URLSearchParams }.
   Hash routes need no server rewrites, so the same build runs on GitHub Pages and Vercel. */
function read() {
  var raw = window.location.hash.replace(/^#/, '') || '/';
  var cut = raw.indexOf('?');
  return { path: cut < 0 ? raw : raw.slice(0, cut), query: new URLSearchParams(cut < 0 ? '' : raw.slice(cut + 1)) };
}

export function useRoute() {
  var [route, setRoute] = useState(read);
  useEffect(function () {
    function onChange() { setRoute(read()); }
    window.addEventListener('hashchange', onChange);
    return function () { window.removeEventListener('hashchange', onChange); };
  }, []);
  return route;
}

export function href(path, params) {
  var q = new URLSearchParams();
  Object.keys(params || {}).forEach(function (k) { if (params[k] != null && params[k] !== '') q.set(k, params[k]); });
  var s = q.toString();
  return '#' + path + (s ? '?' + s : '');
}
