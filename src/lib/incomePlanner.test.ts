import assert from 'node:assert/strict';
import test from 'node:test';
import { computeIncomePlan, DEFAULT_PLANNER_INPUTS, minLeadsPerWeek } from './incomePlanner.ts';

test('defaults project $1,008,000 — on target vs the $1M goal', () => {
  const r = computeIncomePlan(DEFAULT_PLANNER_INPUTS);
  assert.equal(r.apptsPerWeek, 4);
  assert.equal(r.salesPerWeek, 1.2);
  assert.equal(r.commissionPerSale, 17_500);
  assert.equal(r.soldPerWeek, 300_000);
  assert.equal(r.commissionPerWeek, 21_000);
  assert.equal(r.projectedAnnual, 1_008_000);
  assert.equal(Math.round(r.pctOfGoal * 10) / 10, 100.8);
  assert.equal(r.delta, 8_000);
  assert.ok(r.onTarget);
});

test('fewer leads/week falls behind the goal', () => {
  const r = computeIncomePlan({ ...DEFAULT_PLANNER_INPUTS, leadsPerWeek: 6 });
  assert.ok(r.projectedAnnual < DEFAULT_PLANNER_INPUTS.annualGoal);
  assert.ok(r.delta < 0);
  assert.ok(!r.onTarget);
});

test('minLeadsPerWeek: 8 at 30% close, 5 at 50% close', () => {
  assert.equal(minLeadsPerWeek(DEFAULT_PLANNER_INPUTS), 8);
  assert.equal(minLeadsPerWeek({ ...DEFAULT_PLANNER_INPUTS, closeRate: 0.5 }), 5);
});

test('a higher close rate lifts the projection', () => {
  const base = computeIncomePlan(DEFAULT_PLANNER_INPUTS);
  const better = computeIncomePlan({ ...DEFAULT_PLANNER_INPUTS, closeRate: 0.5 });
  assert.ok(better.projectedAnnual > base.projectedAnnual);
});
