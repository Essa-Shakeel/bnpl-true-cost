# BNPL & Payday True Cost

Turn 'just a small fee' into a real APR for buy-now-pay-later and payday loans.

**Live demo: [essa-shakeel.github.io/bnpl-true-cost/](https://essa-shakeel.github.io/bnpl-true-cost/)**

[![BNPL & Payday True Cost screenshot](assets/preview.png)](https://essa-shakeel.github.io/bnpl-true-cost/)

[![tests](https://github.com/Essa-Shakeel/bnpl-true-cost/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/bnpl-true-cost/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #17 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Debt.

## Features

- Turns the fees on a buy-now-pay-later plan into an APR and effective annual rate
- Counts upfront and late fees in the true cost of the plan
- Shows each cash flow by day, from the lender payout to each installment
- Payday loan mode: APR from the fee per $100 and the loan term
- Flags a plan whose upfront fee is larger than the amount financed

## How it works

BNPL: the periodic rate `r` solves `sum(cash flow_t / (1 + r)^t) = 0` by bisection, with day 0 receiving the amount financed less the upfront fee. APR = `r x 365 / days between payments`, and effective annual rate = `(1 + r)^(365 / days) - 1`. Payday: APR = `fee / 100 x 365 / days`.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/bnpl-true-cost.git
cd bnpl-true-cost
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
