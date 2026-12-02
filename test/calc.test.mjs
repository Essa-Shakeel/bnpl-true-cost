import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bnpl, payday } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

test('payday: 15 per 100 for 14 days is a 391.07% APR', () => {
  // APR = 15/100 x 365 / 14 = 0.15 x 26.0714 = 3.910714, which is 391.07%.
  near(payday({ amount: 100, feePer100: 15, days: 14 }).apr, 3.910714, 0.00001);
});

test('payday: 500 borrowed at 15 per 100 costs a 75 fee and repays 575', () => {
  const r = payday({ amount: 500, feePer100: 15, days: 14 });
  near(r.fee, 75);
  near(r.repay, 575);
});

test('BNPL with no fees has a 0% APR', () => {
  // The lender pays out 300 on day 0 (400 price less the 100 down), then takes 100 at 14, 28 and 42 days.
  // With no fees the cash flows net to zero at a 0% rate.
  const r = bnpl({ price: 400, down: 100, installments: 3, days: 14, upfront: 0, lateFee: 0, late: false });
  near(r.apr, 0, 1e-9);
  near(r.fees, 0);
});

test('BNPL with a 4.99 upfront fee: the periodic rate makes the net present value zero', () => {
  // Financed 659.25, fee 4.99, so day 0 receives 654.26. Three payments of 219.75 every 14 days.
  // The rate r solves 654.26 = 219.75 / (1 + r) + 219.75 / (1 + r)^2 + 219.75 / (1 + r)^3.
  const r = bnpl({ price: 879, down: 219.75, installments: 3, days: 14, upfront: 4.99, lateFee: 0, late: false });
  const p = r.periodRate;
  const npv = 654.26 - [1, 2, 3].reduce((t, k) => t + 219.75 / (1 + p) ** k, 0);
  near(npv, 0, 0.001);
  near(r.apr, p * (365 / 14), 1e-9);
  assert.ok(r.apr > 0 && r.apr < 1);
  near(r.fees, 4.99);
});

test('BNPL late fee is counted in fees and raises the APR', () => {
  const base = bnpl({ price: 300, down: 0, installments: 2, days: 30, upfront: 0, lateFee: 25, late: false });
  const late = bnpl({ price: 300, down: 0, installments: 2, days: 30, upfront: 0, lateFee: 25, late: true });
  near(base.apr, 0, 1e-9);
  near(late.fees, 25);
  assert.ok(late.apr > base.apr);
});

test('BNPL upfront fee larger than the amount financed is flagged as infinite', () => {
  const r = bnpl({ price: 100, down: 0, installments: 2, days: 14, upfront: 150, lateFee: 0, late: false });
  assert.equal(r.apr, Infinity);
  assert.ok(r.warning.length > 0);
});
