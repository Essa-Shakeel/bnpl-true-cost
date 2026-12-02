// BNPL and payday loan true cost: turn the fee into an APR. Pure math, no DOM.
import { irr, round2 } from './fin.js';

const v = (x) => Number(x) || 0;

/**
 * Buy-now-pay-later. The lender pays price minus down payment on day 0, less any upfront fee.
 * You repay that amount in equal installments, one every `days` days, starting one interval after day 0.
 * A late fee, if one installment is late, is charged on that installment.
 * Returns the periodic IRR, APR (periodic x periods a year) and effective annual rate.
 */
export function bnpl({ price, down, installments, days, upfront, lateFee, late }) {
  const p = Math.max(0, v(price));
  const financed = round2(p - Math.min(p, Math.max(0, v(down))));
  const n = Math.min(52, Math.max(1, Math.round(v(installments))));
  const step = Math.max(1, v(days));
  const fee = Math.max(0, v(upfront));
  const late1 = late ? Math.max(0, v(lateFee)) : 0;
  const perYear = 365 / step;

  if (financed <= 0) return { apr: 0, ear: 0, fees: round2(fee), installment: 0, warning: 'Nothing is financed, so there is no rate to work out.' };

  const each = round2(financed / n);
  const cfs = [round2(financed - fee)];
  for (let k = 1; k <= n; k++) {
    const pay = k === n ? round2(financed - each * (n - 1)) : each;
    cfs.push(-(pay + (k === 1 ? late1 : 0)));
  }
  const period = irr(cfs);
  if (!Number.isFinite(period)) {
    return { apr: Infinity, ear: Infinity, fees: round2(fee + late1), installment: each, warning: 'The upfront fee is larger than the amount financed.' };
  }
  return {
    apr: period * perYear,
    ear: (1 + period) ** perYear - 1,
    periodRate: period,
    fees: round2(fee + late1),
    installment: each,
    warning: '',
  };
}

/** Payday loan: a flat fee per $100 borrowed for a set number of days. APR = fee / 100 x 365 / days. */
export function payday({ amount, feePer100, days }) {
  const a = Math.max(0, v(amount));
  const d = Math.max(1, v(days));
  const rate = Math.max(0, v(feePer100)) / 100;
  const fee = round2(a * rate);
  return { fee, repay: round2(a + fee), apr: rate * (365 / d) };
}
