/**
 * Income planner math (the "Goals" screen model).
 *
 * Works forward from a weekly activity plan to a projected annual commission,
 * then compares it against the advisor's annual goal to decide whether they're
 * on target. Worked example (defaults):
 *   appts/wk   = 8 leads × 50% show        = 4
 *   sales/wk   = 4 appts × 30% close       = 1.2
 *   comm/sale  = $250,000 × 7%             = $17,500
 *   comm/wk    = 1.2 × $17,500             = $21,000
 *   projected  = $21,000 × 48 weeks        = $1,008,000  (+$8,000 vs $1M goal)
 */

export interface PlannerInputs {
  annualGoal: number;
  leadsPerWeek: number;
  showRate: number; // 0..1
  closeRate: number; // 0..1
  avgCase: number; // average case size ($)
  commissionRate: number; // 0..1
  workingWeeks: number;
}

export const DEFAULT_PLANNER_INPUTS: PlannerInputs = {
  annualGoal: 1_000_000,
  leadsPerWeek: 8,
  showRate: 0.5,
  closeRate: 0.3,
  avgCase: 250_000,
  commissionRate: 0.07,
  workingWeeks: 48,
};

export interface PlannerResult {
  apptsPerWeek: number;
  salesPerWeek: number;
  commissionPerSale: number;
  soldPerWeek: number;
  commissionPerWeek: number;
  projectedAnnual: number;
  pctOfGoal: number; // e.g. 100.8
  delta: number; // projectedAnnual − annualGoal
  onTarget: boolean;
}

/**
 * The minimum whole leads/week needed to hit the annual goal, holding the
 * other inputs fixed. Used by the "Find leads needed" scenario mode.
 */
export function minLeadsPerWeek(i: PlannerInputs): number {
  const perLeadPerWeek =
    i.showRate * i.closeRate * i.avgCase * i.commissionRate * i.workingWeeks;
  if (perLeadPerWeek <= 0) return 0;
  return Math.ceil(i.annualGoal / perLeadPerWeek);
}

export function computeIncomePlan(i: PlannerInputs): PlannerResult {
  const apptsPerWeek = i.leadsPerWeek * i.showRate;
  const salesPerWeek = apptsPerWeek * i.closeRate;
  const commissionPerSale = i.avgCase * i.commissionRate;
  const soldPerWeek = salesPerWeek * i.avgCase;
  const commissionPerWeek = salesPerWeek * commissionPerSale;
  const projectedAnnual = commissionPerWeek * i.workingWeeks;
  const pctOfGoal = i.annualGoal > 0 ? (projectedAnnual / i.annualGoal) * 100 : 0;
  const delta = projectedAnnual - i.annualGoal;
  return {
    apptsPerWeek,
    salesPerWeek,
    commissionPerSale,
    soldPerWeek,
    commissionPerWeek,
    projectedAnnual,
    pctOfGoal,
    delta,
    onTarget: delta >= 0,
  };
}
