# CapexLens 360 | Manufacturing Investment Decision Simulator

CapexLens 360 is a local investment committee application for Meridian Step Footwear, a fictional three-plant Indian manufacturer. It evaluates five proposals under a ₹5 crore reference budget and links capital allocation to the evidence required before funds release. The rebuilt operating case focuses on Kolkata moulding line M-01. It uses 24 linked monthly records, a 12-month demand and capacity bridge, and two itemised fictional vendor quotes.

**[Financial model](docs/FINANCIAL_MODEL.md) · [Validation](docs/VALIDATION.md) · [Repository and LinkedIn copy](docs/PROJECT_COPY.md)**

<img width="1440" height="1907" alt="01-boardroom" src="https://github.com/user-attachments/assets/d4983fcf-b2cd-42de-9643-b030bb038cd3" />


## Run offline

1. Extract the ZIP into one folder.
2. Open the root `index.html` in a current desktop browser. Keep the `assets` folder beside it.
3. Select **Load boardroom scenario**. Use the scenario selector at the top to switch from Base to Downside or Upside. Open **Scenario Simulator** to enter custom controls.
4. Use **Export model** for scenario, project cash flows, package results and bridge values in INR. Use **Export decisions JSON** to move the demo approval history to another browser or folder. Import replaces the current local journal after validation.

No server, sign-in, API key, database or internet connection is required. Decisions are stored by this browser where local storage is supported. Local file storage behavior may vary by browser and file location. Export the decision journal before moving the app or clearing browser data. Model advice and scenario selection are separate from recorded committee decisions. The demo journal is editable by its local operator and does not confer real approval authority.

## Five-minute boardroom walkthrough

| Time | Workspace | What to demonstrate |
|---|---|---|
| 0:00–0:50 | Commercial Boardroom | Expand **View matched FYTD period and changes**. Through October 2026, net orders are up 72,512 pairs and good output is down 14,941 pairs compared with April–October 2025. Show the 153,408 open pairs at the cut-off. |
| 0:50–1:55 | Investment Register | Open **Trace orders, capacity and quote**. Compare 1.26 million pairs of current annual capacity with 1.41 million after reliability. Expand the monthly capacity bridge and quote evidence. Explain which volumes are booked and which are weighted pipeline. |
| 1:55–2:55 | Scenario Simulator | Compare the ₹360 lakh Base package at ₹194.6 lakh NPV with the Downside recommendation at ₹386.4 lakh and ₹48.7 lakh NPV. Distinguish the moulding line’s 83.0% standalone break-even from the 92.48% portfolio crossover. |
| 2:55–3:40 | Capital Allocation | Show why solar, packing and reliability displace moulding in Downside. Lower the budget to ₹360 lakh to show funding stress and reranking. |
| 3:40–4:30 | Investment Committee Decisions | Load Base. Move Moulding to Under review, then Approved with conditions. Record a ₹295 lakh project envelope, owner Riya Sen, due 4 Dec 2026, and evidence reference `DEMO-LOADING-001`. Hold the purchase order until Sales documents at least 230,956 incremental sold pairs/year after reliability recovery and Finance reruns the downside ranking. |
| 4:30–5:00 | Benefits Realisation | Show the solar pilot’s FYTD cash gap and compare it with packing’s separately tracked labour capacity. |

**FYTD** means 1 April 2026 to the fictional close on 31 October 2026. The prior comparator covers the same seven months in 2025. The forward capacity plan covers November 2026 through October 2027. DCF continues over the full forecast horizon.

## Project structure

| Path | Contents |
|---|---|
| `index.html`, `assets/` | Offline application, responsive styles, model and generated browser data |
| `CapexLens_360_Synthetic_Data.xlsx` | Editable synthetic inputs, FYTD scorecard, line actuals, capacity bridge, quote evidence and worked DCF |
| `scripts/rebuild_data.py` | Validates source tabs and rebuilds `assets/data.js` |
| `scripts/verify_model.py` | Independent Decimal DCF and seeded financial tests |
| `scripts/verify_offline.py` | Headless Chromium smoke tests, screenshots and print check |
| `docs/` | Model notes, test results and project copy |
| `screenshots/` | Seven workspace screenshots, mobile, scenario comparison and operating evidence |

## Edit the Excel source

Edit the source input cells in the workbook, recalculate and save it in Excel, then regenerate the browser payload from the extracted root.

```sh
python -m pip install -r requirements.txt
python scripts/rebuild_data.py
```

Use **Line Actuals**, **Demand Plan**, **Case Inputs**, and **Vendor Quotes** for the operating case. Their linked Excel formulas feed **Operating Case**, **FYTD Scorecard**, and the moulding and reliability finance inputs. Reload the app after rebuilding. The case selector on **DCF summary** drives the workbook’s worked moulding example. Browser and workbook scenario selectors operate independently. The worked example uses the seeded moulding rows, the first three instalments and a fixed 84-month layout. Keep those rows and horizons aligned if you extend the example. The app takes its horizon and source IDs from the validated workbook.

## Publish on GitHub Pages

1. Create a repository and copy the extracted contents into the repository root. Commit and push to `main`.
2. Under **Settings → Pages**, use **Deploy from a branch**, then choose **main** and **/ (root)**.
3. Save and open the URL displayed in Pages once deployment finishes. Confirm that the boardroom loads and the scenario selector works.<img width="1440" height="3072" alt="02-investment-register" src="https://github.com/user-attachments/assets/90d399a8-a1e6-4e06-92c4-77b00bc295bd" />
## SCREENSHOTS
<img width="1440" height="1000" alt="10-operating-evidence" src="https://github.com/user-attachments/assets/e4eba01f-e66b-4965-8b96-b4fce252ecc9" />
<img width="1440" height="1685" alt="09-base-to-downside" src="https://github.com/user-attachments/assets/ec872698-5b09-41da-8ee4-a3b8d39c349e" />
<img width="390" height="2974" alt="08-mobile-boardroom" src="https://github.com/user-attachments/assets/78691751-80cf-4fee-be3f-1deab23dd4b3" />
<img width="1440" height="1401" alt="07-benefits-realisation" src="https://github.com/user-attachments/assets/cf729edc-afa3-44da-a9b4-09a7ff907367" />
<img width="1440" height="1665" alt="06-committee-decisions" src="https://github.com/user-attachments/assets/ad504e10-6e9a-4413-8393-4bc3958c310b" />
<img width="1440" height="1497" alt="05-plant-readiness" src="https://github.com/user-attachments/assets/8a45af67-5ad9-4bb0-9f34-bcfdcd326af2" />
<img width="1440" height="1440" alt="04-capital-allocation" src="https://github.com/user-attachments/assets/7c652e6b-5a84-4c56-9ea2-d59d761a25c3" />
<img width="1440" height="1665" alt="03-scenario-simulator" src="https://github.com/user-attachments/assets/f685b92c-60ce-48f0-88e1-0d487c9f94e0" />
<img width="1440" height="3072" alt="02-investment-register" src="https://github.com/user-attachments/assets/83a329db-5cc2-48eb-bdea-398f5a974a19" />
<img width="1440" height="1907" alt="01-boardroom" src="https://github.com/user-attachments/assets/a8af9d49-dfea-41ae-a51c-fe99873383c6" />



## Licence

MIT. All business data and project names are synthetic. The app uses system fonts and original HTML/CSS charts. No third-party runtime assets are bundled.
