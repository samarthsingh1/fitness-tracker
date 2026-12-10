import { PageHeader, Section } from '../components/Parts.jsx';
import { dayLong, NBSP } from '../format.js';

export default function About({ data }) {
  return (
    <>
      <PageHeader eyebrow="About" title="How This Dashboard Works" />
      <Section id="data" title="Where the Numbers Come From">
        <p className="prose">Training data is a snapshot from <span translate="no">Strava</span> taken on {dayLong(data.asOf)}. It does not refresh by itself: the numbers change when the data file in the repository is updated. Activity names and places are left out.</p>
        <p className="prose">Hours are moving time. Swims, rides, runs and weight training count toward training hours; walks and hikes do not. Weeks run Monday to Sunday.</p>
      </Section>
      <Section id="kpis" title="What Each KPI Means">
        <dl className="defs">
          <dt>Plan Adherence</dt><dd>Hours done since the plan began, divided by the hours the plan asked for up to today. The current week counts only up to today’s share of it.</dd>
          <dt>Race-Distance Readiness</dt><dd>Your longest single swim, ride and run in the last 28{NBSP}days, as a share of the race leg: 2,112{NBSP}yd, 56{NBSP}mi and 13.1{NBSP}mi.</dd>
          <dt>Hours and Sessions per Week</dt><dd>The last 28{NBSP}days divided by four, next to the same figure for the 28{NBSP}days before.</dd>
          <dt>Change in Hours</dt><dd>Total hours in the last 28{NBSP}days against the 28 before. A large jump is a reason to back off; a large drop is a missed block.</dd>
          <dt>Pace and Speed</dt><dd>Moving time over distance across all sessions in the window. Runs under 1{NBSP}mi and swims faster than 1:10 per 100{NBSP}yd are treated as recording errors and left out.</dd>
        </dl>
      </Section>
      <Section id="plan" title="How the Plan Was Built">
        <p className="prose">The plan was written on December{NBSP}9, 2026 from the history at that date: about 1.8{NBSP}h a week over the ten weeks to December{NBSP}6, a longest recent run of 4.1{NBSP}mi, three swims and no rides. Weekly hours ramp from 3 to 10 over 35{NBSP}weeks, with every fourth week cut to 70%, then taper. Bike time grows fastest because riding starts from zero and the bike is 56 of the 70.3{NBSP}miles. The plan does not adjust itself as you train.</p>
        <p className="prose">This is a personal training log and is not affiliated with the race organizer.</p>
      </Section>
    </>
  );
}
