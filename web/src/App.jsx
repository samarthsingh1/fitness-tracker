import { useEffect, useRef } from 'react';
import { useRoute } from './router.js';
import { useTraining } from './useTraining.js';
import { dayMedium } from './format.js';
import Overview from './pages/Overview.jsx';
import Progress from './pages/Progress.jsx';
import Discipline from './pages/Discipline.jsx';
import Plan from './pages/Plan.jsx';
import Activities from './pages/Activities.jsx';
import About from './pages/About.jsx';

const PAGES = [
  { path: '/', label: 'Overview' },
  { path: '/progress', label: 'Progress' },
  { path: '/swim', label: 'Swim', tone: 'var(--swim)' },
  { path: '/bike', label: 'Bike', tone: 'var(--bike)' },
  { path: '/run', label: 'Run', tone: 'var(--run)' },
  { path: '/plan', label: 'Plan' },
  { path: '/activities', label: 'Activities' },
  { path: '/about', label: 'About' }
];

function Page({ route, data }) {
  switch (route.path) {
    case '/': return <Overview data={data} />;
    case '/progress': return <Progress data={data} />;
    case '/swim': return <Discipline data={data} which="swim" />;
    case '/bike': return <Discipline data={data} which="bike" />;
    case '/run': return <Discipline data={data} which="run" />;
    case '/plan': return <Plan data={data} />;
    case '/activities': return <Activities data={data} query={route.query} />;
    case '/about': return <About data={data} />;
    default:
      return (
        <div className="page-head">
          <h1 id="page-title" tabIndex={-1}>Page Not Found</h1>
          <p className="lede">Nothing lives at this address. <a href="#/">Go to the Overview</a>.</p>
        </div>
      );
  }
}

export default function App() {
  const route = useRoute();
  const data = useTraining();
  const first = useRef(true);
  const current = PAGES.find((p) => p.path === route.path);

  // On a page change: name the tab, go to the top, and move focus to the new heading for keyboard and screen-reader users.
  useEffect(() => {
    document.title = (current ? current.label + ' · ' : '') + 'Road to 70.3 Santa Cruz';
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    const heading = document.getElementById('page-title');
    if (heading) heading.focus({ preventScroll: true });
  }, [route.path, current]);

  return (
    <div className="shell">
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('page-title')?.focus(); }}>Skip to Content</a>
      <aside className="side">
        <a className="brand" href="#/">
          <span className="brand-mark" aria-hidden="true">70.3</span>
          <span><b>Santa Cruz</b><small>{data.kpi.days_to_race} days to go</small></span>
        </a>
        <nav aria-label="Pages">
          {PAGES.map((p) => (
            <a key={p.path} href={'#' + p.path} aria-current={p.path === route.path ? 'page' : undefined}>
              <i className="dot" style={{ background: p.tone || 'transparent' }} aria-hidden="true" />{p.label}
            </a>
          ))}
        </nav>
        <p className="side-foot">Strava snapshot<br />{dayMedium(data.asOf)}</p>
      </aside>
      <main id="main"><Page route={route} data={data} /></main>
    </div>
  );
}
