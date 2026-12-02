// UI wiring for BNPL & Payday True Cost.
import { $, money, pct, kpis, table, readForm, onInput, seg, ready } from './ui.js';
import { bnpl, payday } from './calc.js';

let mode = 'bnpl';
seg($('#mode'), [['bnpl', 'Buy now, pay later'], ['payday', 'Payday loan']], mode, (v) => {
  mode = v;
  $('#bnpl').hidden = v !== 'bnpl';
  $('#payday').hidden = v !== 'payday';
  render();
});

function render() {
  const f = readForm($('#inputs'));

  if (mode === 'payday') {
    const r = payday({ amount: f.amount, feePer100: f.feePer100, days: f.termDays });
    kpis($('#kpis'), [
      { label: 'Fee to borrow', value: money(r.fee), tone: 'bad' },
      { label: 'Repay on payday', value: money(r.repay) },
      { label: 'APR', value: pct(r.apr), tone: 'main' },
    ]);
    $('#verdict').textContent = `A fee of ${money(f.feePer100, 0)} per $100 for ${Math.max(1, Math.round(f.termDays))} days is ${pct(r.apr)} a year. On ${money(f.amount)} you repay ${money(r.repay)} on payday.`;
    table($('#table'), ['Item', 'Amount'], [
      ['Borrowed', money(f.amount)],
      ['Fee', money(r.fee)],
      ['Repay on payday', money(r.repay)],
    ], { num: [1] });
    return;
  }

  const r = bnpl({ price: f.price, down: f.down, installments: f.installments, days: f.days, upfront: f.upfront, lateFee: f.lateFee, late: f.late });
  const financed = Math.max(0, f.price - f.down);
  const n = Math.min(52, Math.max(1, Math.round(f.installments)));
  const step = Math.max(1, Math.round(f.days));
  const lastDue = Math.round((financed - r.installment * (n - 1)) * 100) / 100;

  kpis($('#kpis'), [
    { label: 'APR', value: pct(r.apr), tone: 'main' },
    { label: 'Effective annual rate', value: pct(r.ear) },
    { label: 'Fees you pay', value: money(r.fees), tone: r.fees > 0 ? 'bad' : 'good' },
    { label: 'Each installment', value: money(r.installment) },
  ]);

  $('#verdict').textContent = r.warning || (r.fees === 0
    ? 'No fees on this plan, so the true cost is zero. Check the terms before you rely on that.'
    : `The fees come to ${money(r.fees)} on ${money(financed)} financed, which works out to ${pct(r.apr)} a year.`);

  const rows = [[`Day 0`, 'Lender pays you, less the upfront fee', money(financed - f.upfront)]];
  for (let k = 1; k <= n; k++) {
    const amt = k === n ? lastDue : r.installment;
    rows.push([`Day ${k * step}`, 'You repay', money(k === 1 && f.late ? amt + f.lateFee : amt)]);
  }
  table($('#table'), ['When', 'What happens', 'Amount'], rows, { num: [2] });
}

onInput($('#inputs'), render);
render();
ready();
