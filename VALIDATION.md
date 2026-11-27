# Validation record

Verified 27 November 2026 in headless Chromium 131 with the browser context offline and explicit HTTP/HTTPS interception. The app was opened directly from the extracted archive using its file URL. No remote requests or page errors were observed. Desktop screenshots use a 1440 × 1000 viewport. The mobile capture uses 390 × 844.

| Check | Result |
|---|---|
| Workbook source and browser payload | 5 projects, 11 payments and 8 historical actuals validated and rebuilt. Excel source dates are real Excel dates. |
| Independent valuation | A Python Decimal component-PV calculation matched all 10 Base and Downside project NPVs within ₹0.01. The cached Excel Base NPV matched the app. The workbook’s recalculated Base values were read back from XLSX. |
| Operating case and FYTD | 24 monthly line closes, 12 forward months, two quote roll-ups and the linked financial-driver formulas reconciled. April–October FYTD and matched prior-period browser values agreed with the workbook. |
| Base recommendation | Moulding + reliability at ₹360.0 lakh committed, ₹140.0 lakh headroom and ₹194.6 lakh NPV. |
| Downside recommendation | Solar + packing + reliability at ₹386.4 lakh committed, ₹113.6 lakh headroom and ₹48.7 lakh NPV. |
| Fixed-package bridge | Base package’s downside NPV of −₹119.4 lakh and ₹314.0 lakh total value at risk reconcile to the four ordered effects. Utilisation has the largest effect, about −₹242.8 lakh. |
| Exact budget | Moulding + reliability remains feasible at a ₹360.0 lakh cap with zero headroom. |
| Invalid packages | Moulding alone fails its dependency. Packing plus vision fails mutual exclusion. Moulding plus solar plus reliability exceeds shared crew capacity. |
| Overrun | At a ₹360 lakh envelope and 12% overrun, the Base package needs ₹403.2 lakh. The allocator reports ₹43.2 lakh shortfall and selects a funded replacement. |
| No investment | Zero funding selects no investment. A modelled all-negative case also selects no investment. |
| IRR and payback | All-negative and non-conventional sign patterns suppress IRR. Downside moulding discounted payback is not reached. |
| Break-even | Downside moulding threshold is 82.9658%. The stressed portfolio crossover is 92.4816% (230,956 pairs). The model returns no threshold if NPV stays negative at 150%. |
| Connected UI | Base, Downside and Custom changes updated recommendations, charts, capital allocation, shortfall and insights. Drill-through preserved the current scenario. |
| Decision workflow | Checked reason requirement, conditional approval, verification guard, history persistence after reload, unchanged original snapshot after scenario switch, JSON export/import and invalid import rejection. |
| Cash timing and benefits | FY capex timing displayed. Solar underperformance surfaced a corrective action. Packing tracked capacity hours separately. A plant with no historical pilot produced an empty state. |
| Print and mobile | A4 output contained the board decision, owners, release dates and downside replacement on one page. Mobile navigation and table scrolling worked without page-wide horizontal overflow. |
| GitHub Pages readiness | Root entry point, relative assets, licence and publishing steps are included. Deployment is reserved for the repository owner. |

[Sample one-page board brief](BOARD_BRIEF_BASE.pdf)

## Repeat the checks

The runtime needs no dependencies. The verification scripts use Python, Node.js, OpenPyXL, Playwright, pypdf and a local Chromium executable.

```sh
python -m pip install -r requirements.txt playwright pypdf
python scripts/rebuild_data.py
python scripts/verify_model.py
python scripts/verify_offline.py . /tmp/capex-captures /tmp/capex-brief.pdf --chromium /path/to/chromium
```

The financial checks expect the supplied synthetic fixture values. The workbook was checked with an Excel-compatible calculation runtime and read back from the exported XLSX. Native Microsoft Excel and other browser engines were outside the verification environment.
