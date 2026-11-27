# Financial model and KPI guide

## Valuation conventions

- Valuation starts 1 December 2026 at month 0. The common horizon is 84 months through 1 December 2033. Month 84 is the terminal date. Financial years run April to March and cash is bucketed by its calendar payment date.
- Monthly operating cash arrives on the first day after each completed operating month. Cash benefits start one month after commissioning. Delay moves the final instalment, working-capital placement and the operating period. Signed earlier instalments retain their dates. The fixed terminal date means delay removes operating months.
- Nominal INR flows use flat reference prices within each scenario. Rate inputs express an effective annual nominal hurdle. Divide annual drivers by 12. Discount each cash event by `(1 + annual rate)^(month/12)`.
- The capital envelope applies to total installed commitments inclusive of overrun. Each instalment is rounded to a rupee and the final payment is the remainder. Working capital affects economic NPV and is funded outside the equipment capital envelope.
- Incremental revenue and variable input cost scale with utilisation. Input costs additionally scale with the input-price index. Energy and scrap cash savings scale with their own indices. Cash labour reductions, other savings and fixed opex remain fixed under these controls.
- Approved baseline labour savings use identified overtime or agency payroll removal. Capacity-only hours, pilot capacity evidence and changes in throughput are tracked separately. Moulding’s throughput contribution is included in its incremental sales and input margin. Reliability savings use avoided emergency repair cash costs. Avoided downtime is the operational driver and creates no separate added revenue in that proposal.
- Cash tax is 25% of operating margin less straight-line tax depreciation over five years. The group can use tax losses immediately. This makes the depreciation deduction a cash tax shield. Taxes exclude GST and financing. Working capital is placed at commissioning and recovered at the horizon. Disposal proceeds are taxed at the policy rate using a zero disposal tax-basis convention.
- Net project cash equals revenue plus savings less variable inputs, fixed opex, cash tax and capex, plus changes in working capital and net disposal proceeds. No residual enterprise value is included.

## KPIs

| KPI | Definition |
|---|---|
| Recommended capital commitment | Total selected project equipment capex under current cost overrun |
| Headroom | Current capital budget less installed commitment |
| NPV | Sum of discounted monthly project cash flows, including terminal cash |
| Downside NPV | Fixed named Downside valuation of the displayed project or package |
| IRR | Effective annual rate with NPV zero. One cash-flow sign change is required. Multiple sign changes are flagged as ambiguous. A missing bracketed root is shown as unavailable. |
| Discounted payback | Fractional year from valuation to sustained recovery of cumulative discounted cash within the forecast. A package that remains negative at the horizon has no payback in the horizon. |
| Readiness | Ready gates divided by total gates for selected projects. Source readiness gates are separate from committee evidence records. |
| Package contribution | Best feasible NPV including the project less the best feasible NPV excluding it |
| Utilisation break-even | Minimum utilisation in 0–150% that produces standalone NPV ≥ 0, with remaining inputs fixed |
| Value at risk | Named Base NPV less named Downside NPV of the fixed Base package. A deterministic scenario difference. |
| Pilot savings attainment | Verified monthly cash benefits divided by approved baseline over the selected period |
| Annualised pilot cash | Actual cash / observed months × 12 for cash-generating baselines. Seasonal generation is not modelled. |

## Scenario and constraint rules

Base uses 100% reference utilisation, zero delay and overrun, and a 12% hurdle. Downside uses a six-month delay, 58% utilisation, 12% capex overrun, 112% input cost, 93% energy tariff and 85% scrap savings. Upside uses 112% utilisation, 96% input cost, 110% energy tariff and 112% scrap savings. The workbook holds the canonical scenario inputs.

The allocator enumerates all 32 combinations, including zero investment. Moulding requires reliability. Packing and vision use the same conveyor retrofit window and are mutually exclusive. A programme-wide Engineering crew limit permits three slots, with moulding using two and each other project using one. The capex envelope is inclusive at equality. Tie-breaks use lower capital, followed by workbook order. No shared costs or overlapping savings are included. The lower-risk comparison seeks a funded nonempty package with strictly higher named downside NPV.

The fixed Base package bridge applies utilisation, commissioning delay, cost overrun, then operating assumptions (input cost, tariff, scrap savings and hurdle) in that order. The intermediate effects depend on this sequence. Budget is a feasibility constraint and creates no direct difference in project cash flow. The replacement recommendation is calculated separately. Optimising under uncertainty here means comparing deterministic scenarios. It does not assign scenario probabilities.

## FYTD manufacturing case

The fictional operating close covers April–October 2026 and compares against April–October 2025. The 24 source months span November 2024–October 2026. Net orders exclude cancellations. Closing backlog rolls forward from opening backlog plus new orders less cancellations and shipments. Weighted OEE uses good pairs divided by rated pairs in planned time on this constant-rate line. Scrap rate uses rejects divided by gross production. The seven-month cutoff applies to operating performance only.

The November 2026–October 2027 demand plan adds booked orders and probability-weighted pipeline for each month. Trailing 12-month good pairs per run hour and the historical run-time fraction translate scheduled hours into good-pair capacity. Reliability is assumed to recover 55% of breakdown hours at historical good output per run hour. The forecast compares booked and expected demand against post-reliability capacity. Positive monthly residual demand is capped by available new line capacity. Unverified historical backlog is excluded pending ageing and a deduplication check against the demand plan.

Current capacity is approximately 1,260,214 pairs and rises to 1,406,215 after reliability. Booked residual demand is 105,785 pairs and the Base expected residual is 249,731 pairs. The current scenario scales this incremental volume, subject to the rated new-line good-pair ceiling of 392,700 per year. The forward case sets an annual steady-state commercial reference. The current DCF uses a constant monthly run rate after commissioning and does not extend the forward calendar’s seasonal shape to subsequent years.

CapexLens uses fictional source inputs. Public references establish the OEE method and industry context. They supply no demand, price, plant throughput or realised costs to the model. [OEE calculation method](https://www.oee.com/calculating-oee/) · [Relaxo investor disclosure on capacity and product mix](https://nsearchives.nseindia.com/corporate/RELAXO_13112026180241_Stx_Intimation_Investor_Presentation.pdf)

## Worked moulding cash flow and approval threshold

Under Base, the ₹29,500,000 installed quote pays in three tranches of ₹7,375,000, ₹13,275,000 and ₹8,850,000 in December 2026, April 2027 and August 2027. The ₹6,500,000 reliability estimate also traces to an itemised quote. All quote records are fictional. Reliability books only avoidable maintenance cash savings, ₹2,475,624 annually. Its recovered throughput is used once to reduce the demand credited to the new line.

At 249,731 incremental pairs, reference revenue is ₹27,470,410 (₹110 per pair). Variable costs are ₹8,490,854 (₹34 per pair) and fixed opex is ₹5,500,000. The model holds 12% of incremental annual revenue as working capital. It applies depreciation and cash taxes under the conventions above and recovers working capital in the terminal month.

Moulding Base NPV is ₹18,107,845.61 with 30.6% IRR and 4.24 years of discounted payback. Its Downside NPV is −₹12,168,212.13. The standalone Downside zero-NPV point is 82.9658% of reference volume. The stronger portfolio test solves for the point where the best funded package with moulding equals the best funded package without it under the same named Downside assumptions. For this fixture that is 92.4816% or 230,956 whole incremental pairs/year. The booked residual supports about 105,785 pairs, leaving about 125,171 additional firm pairs. Revalidate this hurdle after quote, shift or order changes.

## Interaction and record scope

Plant and financial-year controls apply to evidence, annual flows, payment timing and historical actuals as relevant. Capital is ranked programme-wide under the full lifecycle forecast. A drill-through preserves the scenario, budget and year and selects the owning plant if needed.

Committee events capture workflow stage, reviewer note, approved amount, owner, due date, evidence and an immutable capture of scenario and model metrics. Proposed is the starting state and has no event. Deferral or rejection requires a reason. An approval following a conditional approval requires documented verification of the original condition. Workbook gates can be refreshed by editing their underlying source data and rebuilding the payload.
