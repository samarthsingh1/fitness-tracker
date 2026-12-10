import { useMemo } from 'react';
import planFile from './data/plan.json';
import activityFile from './data/activities.json';
import * as K from './lib/kpi.js';

/* Everything the pages read, worked out once from the two data files and today's date. */
export function useTraining() {
  return useMemo(function () {
    var today = K.localToday(), plan = planFile.rows, acts = activityFile.activities;
    return {
      today: today, plan: plan, acts: acts, asOf: activityFile.as_of,
      kpi: K.kpis(plan, acts, today),
      weekly: K.weekly(plan, acts, today, 12),
      monthly: K.monthly(acts, today),
      all: K.alltime(acts, today),
      phases: K.phases(plan),
      now: K.currentIndex(plan, today),
      discipline: {
        swim: K.disciplineStats(acts, today, 'swim_h'),
        bike: K.disciplineStats(acts, today, 'bike_h'),
        run: K.disciplineStats(acts, today, 'run_h')
      }
    };
  }, []);
}
