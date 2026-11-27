globalThis.DATA = {
  "Plants": [
    {
      "id": "KOL",
      "name": "Kolkata Moulding",
      "lead": "Riya Sen",
      "location": "West Bengal"
    },
    {
      "id": "BHU",
      "name": "Bhubaneswar Assembly",
      "lead": "Arjun Das",
      "location": "Odisha"
    },
    {
      "id": "DUR",
      "name": "Durgapur Finishing",
      "lead": "Mira Bose",
      "location": "West Bengal"
    }
  ],
  "Projects": [
    {
      "id": "M",
      "name": "Automated sole moulding line",
      "plant": "KOL",
      "owner": "Riya Sen",
      "commission": "2027-08-01",
      "capex": 29500000,
      "resource": 2,
      "risk": "Order book may not fill the added capacity",
      "approval": "CFO and COO"
    },
    {
      "id": "S",
      "name": "Rooftop solar installation",
      "plant": "DUR",
      "owner": "Neel Roy",
      "commission": "2027-07-01",
      "capex": 15500000,
      "resource": 1,
      "risk": "Generation and utility interconnection",
      "approval": "CFO and Utilities"
    },
    {
      "id": "P",
      "name": "Automated packing line",
      "plant": "BHU",
      "owner": "Arjun Das",
      "commission": "2027-06-01",
      "capex": 12500000,
      "resource": 1,
      "risk": "Shift staffing and installation window",
      "approval": "COO and HR"
    },
    {
      "id": "V",
      "name": "Vision-based quality inspection",
      "plant": "BHU",
      "owner": "Isha Pal",
      "commission": "2027-09-01",
      "capex": 8500000,
      "resource": 1,
      "risk": "False rejects at production speeds",
      "approval": "Quality and COO"
    },
    {
      "id": "R",
      "name": "Critical equipment reliability upgrade",
      "plant": "KOL",
      "owner": "Dev Paul",
      "commission": "2027-05-01",
      "capex": 6500000,
      "resource": 1,
      "risk": "Shutdown availability and spare parts",
      "approval": "Engineering and COO"
    }
  ],
  "Drivers": [
    {
      "id": "M",
      "revenue": 27470410,
      "input": 8490854,
      "energy": 0,
      "scrap": 0,
      "labour": 0,
      "other": 0,
      "opex": 5500000,
      "wc": 3296449.1999999997,
      "terminal": 2000000,
      "operational": "Demand remaining after reliability, supported by booked orders and weighted pipeline",
      "target": 249731,
      "unit": "incremental pairs sold per year"
    },
    {
      "id": "S",
      "revenue": 0,
      "input": 0,
      "energy": 6300000,
      "scrap": 0,
      "labour": 0,
      "other": 0,
      "opex": 700000,
      "wc": 0,
      "terminal": 1000000,
      "operational": "Net metered kWh displaced",
      "target": 840000,
      "unit": "kWh displaced per year"
    },
    {
      "id": "P",
      "revenue": 0,
      "input": 0,
      "energy": 0,
      "scrap": 0,
      "labour": 4700000,
      "other": 500000,
      "opex": 700000,
      "wc": 0,
      "terminal": 500000,
      "operational": "Overtime hours and agency payroll removed",
      "target": 18800,
      "unit": "paid hours removed per year"
    },
    {
      "id": "V",
      "revenue": 0,
      "input": 0,
      "energy": 0,
      "scrap": 3900000,
      "labour": 0,
      "other": 350000,
      "opex": 850000,
      "wc": 0,
      "terminal": 350000,
      "operational": "Avoided scrap kilograms and false reject rate",
      "target": 26000,
      "unit": "kg of scrap avoided per year"
    },
    {
      "id": "R",
      "revenue": 0,
      "input": 0,
      "energy": 0,
      "scrap": 0,
      "labour": 0,
      "other": 2475624,
      "opex": 550000,
      "wc": 0,
      "terminal": 400000,
      "operational": "Downtime hours avoided and emergency repair spend",
      "target": 210,
      "unit": "downtime hours avoided per year"
    }
  ],
  "Payments": [
    {
      "id": "M",
      "date": "2026-12-01",
      "share": 0.25
    },
    {
      "id": "M",
      "date": "2027-04-01",
      "share": 0.45
    },
    {
      "id": "M",
      "date": "2027-08-01",
      "share": 0.3
    },
    {
      "id": "S",
      "date": "2027-01-01",
      "share": 0.3
    },
    {
      "id": "S",
      "date": "2027-07-01",
      "share": 0.7
    },
    {
      "id": "P",
      "date": "2027-02-01",
      "share": 0.4
    },
    {
      "id": "P",
      "date": "2027-06-01",
      "share": 0.6
    },
    {
      "id": "V",
      "date": "2027-01-01",
      "share": 0.3
    },
    {
      "id": "V",
      "date": "2027-09-01",
      "share": 0.7
    },
    {
      "id": "R",
      "date": "2026-12-01",
      "share": 0.4
    },
    {
      "id": "R",
      "date": "2027-05-01",
      "share": 0.6
    }
  ],
  "Scenarios": [
    {
      "name": "Base",
      "delay": 0,
      "util": 100,
      "overrun": 0,
      "input": 100,
      "energy": 100,
      "scrap": 100,
      "rate": 12,
      "budget": 50000000
    },
    {
      "name": "Downside",
      "delay": 6,
      "util": 58,
      "overrun": 12,
      "input": 112,
      "energy": 93,
      "scrap": 85,
      "rate": 12,
      "budget": 50000000
    },
    {
      "name": "Upside",
      "delay": 0,
      "util": 112,
      "overrun": 0,
      "input": 96,
      "energy": 110,
      "scrap": 112,
      "rate": 12,
      "budget": 50000000
    }
  ],
  "Policy": [
    {
      "valuation": "2026-12-01",
      "horizon": 84,
      "tax": 0.25,
      "depYears": 5,
      "resourceLimit": 3,
      "threshold": 0.9
    }
  ],
  "Constraints": [
    {
      "type": "requires",
      "id": "M",
      "other": "R",
      "description": "Reliability upgrade protects the moulding line utilities"
    },
    {
      "type": "excludes",
      "id": "P",
      "other": "V",
      "description": "Packing and vision compete for the same conveyor retrofit"
    }
  ],
  "Gates": [
    {
      "id": "M",
      "gate": "Demand forecast",
      "due": "2026-12-04",
      "status": "Open",
      "evidence": "Sales-backed residual order plan after recovery of existing moulding capacity"
    },
    {
      "id": "M",
      "gate": "Installed price",
      "due": "2026-12-08",
      "status": "Open",
      "evidence": "Firm installed-price vendor quote"
    },
    {
      "id": "S",
      "gate": "Utility capacity",
      "due": "2026-12-07",
      "status": "Open",
      "evidence": "Signed load study and grid interconnection letter"
    },
    {
      "id": "S",
      "gate": "Roof survey",
      "due": "2026-12-10",
      "status": "Ready",
      "evidence": "Structural survey SOL-01"
    },
    {
      "id": "P",
      "gate": "Labour plan",
      "due": "2026-12-08",
      "status": "Open",
      "evidence": "Signed overtime and agency payroll reduction plan"
    },
    {
      "id": "P",
      "gate": "Installation slot",
      "due": "2026-12-11",
      "status": "Open",
      "evidence": "Reserved conveyor shutdown window"
    },
    {
      "id": "V",
      "gate": "Trial acceptance",
      "due": "2026-12-10",
      "status": "Open",
      "evidence": "Line-speed trial and verified scrap baseline"
    },
    {
      "id": "R",
      "gate": "Shutdown allocation",
      "due": "2026-12-05",
      "status": "Open",
      "evidence": "Engineering shutdown approval and spare parts list"
    },
    {
      "id": "R",
      "gate": "Vendor quote",
      "due": "2026-12-09",
      "status": "Ready",
      "evidence": "Firm quote REL-03"
    }
  ],
  "Pilots": [
    {
      "id": "SOL-P",
      "name": "Solar metering pilot",
      "plant": "DUR",
      "owner": "Neel Roy",
      "planned": "2026-04-01",
      "actual": "2026-05-01",
      "budget": 1100000,
      "spend": 1180000,
      "driver": "Grid electricity displaced",
      "unit": "kWh"
    },
    {
      "id": "PKG-P",
      "name": "Packing shift pilot",
      "plant": "BHU",
      "owner": "Arjun Das",
      "planned": "2026-04-01",
      "actual": "2026-04-01",
      "budget": 500000,
      "spend": 475000,
      "driver": "Labour capacity released",
      "unit": "hours"
    }
  ],
  "Actuals": [
    {
      "id": "SOL-P",
      "month": "2026-07-01",
      "base": 92000,
      "forecast": 82000,
      "actual": 75000,
      "driverQty": 10000
    },
    {
      "id": "SOL-P",
      "month": "2026-08-01",
      "base": 92000,
      "forecast": 82000,
      "actual": 79000,
      "driverQty": 10533
    },
    {
      "id": "SOL-P",
      "month": "2026-09-01",
      "base": 92000,
      "forecast": 83000,
      "actual": 69000,
      "driverQty": 9200
    },
    {
      "id": "SOL-P",
      "month": "2026-10-01",
      "base": 92000,
      "forecast": 83000,
      "actual": 84000,
      "driverQty": 11200
    },
    {
      "id": "PKG-P",
      "month": "2026-07-01",
      "base": 0,
      "forecast": 0,
      "actual": 0,
      "driverQty": 102
    },
    {
      "id": "PKG-P",
      "month": "2026-08-01",
      "base": 0,
      "forecast": 0,
      "actual": 0,
      "driverQty": 114
    },
    {
      "id": "PKG-P",
      "month": "2026-09-01",
      "base": 0,
      "forecast": 0,
      "actual": 0,
      "driverQty": 117
    },
    {
      "id": "PKG-P",
      "month": "2026-10-01",
      "base": 0,
      "forecast": 0,
      "actual": 0,
      "driverQty": 110
    }
  ],
  "Dictionary": [
    {
      "table": "Projects",
      "field": "capex",
      "definition": "Approved control estimate in INR before scenario overrun"
    },
    {
      "table": "Projects",
      "field": "resource",
      "definition": "Shared Engineering installation crew slots over the programme"
    },
    {
      "table": "Drivers",
      "field": "revenue/input",
      "definition": "Annual incremental revenue / variable input cost at reference utilisation"
    },
    {
      "table": "Drivers",
      "field": "energy/scrap/labour/other",
      "definition": "Annual cash savings at reference assumptions. Labour is contracted cash reduction only."
    },
    {
      "table": "Drivers",
      "field": "opex/wc/terminal",
      "definition": "Annual fixed operating cash cost / working capital at full load / gross disposal proceeds"
    },
    {
      "table": "Scenarios",
      "field": "util/input/energy/scrap",
      "definition": "Percent of reference case"
    },
    {
      "table": "Scenarios",
      "field": "overrun/rate",
      "definition": "Percent uplift / nominal effective annual hurdle"
    },
    {
      "table": "Payments",
      "field": "share",
      "definition": "Fraction of project capex. Final payment moves with delay."
    },
    {
      "table": "Policy",
      "field": "threshold",
      "definition": "Minimum actual-to-baseline cash savings ratio"
    },
    {
      "table": "Actuals",
      "field": "base/forecast/actual",
      "definition": "Monthly approved, latest forecast and verified cash benefits in INR"
    },
    {
      "table": "Actuals",
      "field": "driverQty",
      "definition": "Monthly physical actual in the pilot unit"
    },
    {
      "table": "All",
      "field": "dates",
      "definition": "ISO month-start dates except approval gate due dates. Synthetic data."
    },
    {
      "table": "Plants",
      "field": "id/location/lead",
      "definition": "Stable plant identifier, site geography and accountable site lead"
    },
    {
      "table": "Projects",
      "field": "id/name/plant/owner",
      "definition": "Proposal key, display name, plant foreign key and accountable investment owner"
    },
    {
      "table": "Projects",
      "field": "commission/risk/approval",
      "definition": "Base commissioning month, leading schedule or operating risk and committee sign-off roles"
    },
    {
      "table": "Drivers",
      "field": "target/unit/operational",
      "definition": "Reference annual physical target, its unit and the metric to verify. Cash drivers control the DCF."
    },
    {
      "table": "Payments",
      "field": "id/date",
      "definition": "Project key and planned cash settlement date"
    },
    {
      "table": "Scenarios",
      "field": "name/delay/budget",
      "definition": "Case label, months of delay and installed capital envelope in INR"
    },
    {
      "table": "Policy",
      "field": "valuation/horizon/depYears",
      "definition": "Valuation date, forecast length in months and tax depreciation life in years"
    },
    {
      "table": "Policy",
      "field": "tax/resourceLimit",
      "definition": "Cash tax fraction and maximum shared Engineering crew slot load"
    },
    {
      "table": "Constraints",
      "field": "type/id/other",
      "definition": "Directed dependency or pairwise exclusion between project keys"
    },
    {
      "table": "Gates",
      "field": "id/gate/due/status/evidence",
      "definition": "Project key, review stage, due date, source readiness and required proof"
    },
    {
      "table": "Pilots",
      "field": "id/name/plant/owner",
      "definition": "Historical pilot key, display name, plant key and benefits owner"
    },
    {
      "table": "Pilots",
      "field": "planned/actual/budget/spend",
      "definition": "Planned and actual commissioning months, approved capex and actual INR spend"
    },
    {
      "table": "Pilots",
      "field": "driver/unit",
      "definition": "Historical operational measure and physical unit"
    },
    {
      "table": "Actuals",
      "field": "id/month",
      "definition": "Pilot key and reporting month"
    }
  ],
  "Line Actuals": [
    {
      "month": "2024-11-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 362,
      "breakdown_h": 45,
      "changeover_h": 22,
      "ideal_pairs_h": 400,
      "gross_pairs": 105020,
      "reject_pairs": 2836,
      "ship_pairs": 97470,
      "open_pairs": 1100,
      "new_orders": 96820,
      "cancelled_pairs": 450,
      "maintenance_inr": 149650,
      "overtime_h": 30,
      "ot_paid_inr": 11610
    },
    {
      "month": "2024-12-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 346,
      "breakdown_h": 62,
      "changeover_h": 29,
      "ideal_pairs_h": 400,
      "gross_pairs": 91596,
      "reject_pairs": 2656,
      "ship_pairs": 88940,
      "open_pairs": 0,
      "new_orders": 92391,
      "cancelled_pairs": 525,
      "maintenance_inr": 212640,
      "overtime_h": 43,
      "ot_paid_inr": 16641
    },
    {
      "month": "2025-01-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 349,
      "breakdown_h": 52,
      "changeover_h": 24,
      "ideal_pairs_h": 400,
      "gross_pairs": 98935,
      "reject_pairs": 3067,
      "ship_pairs": 95438,
      "open_pairs": 2926,
      "new_orders": 93112,
      "cancelled_pairs": 600,
      "maintenance_inr": 177080,
      "overtime_h": 56,
      "ot_paid_inr": 21672
    },
    {
      "month": "2025-02-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 352,
      "breakdown_h": 69,
      "changeover_h": 31,
      "ideal_pairs_h": 400,
      "gross_pairs": 92131,
      "reject_pairs": 3040,
      "ship_pairs": 89091,
      "open_pairs": 0,
      "new_orders": 93833,
      "cancelled_pairs": 675,
      "maintenance_inr": 240070,
      "overtime_h": 40,
      "ot_paid_inr": 15480
    },
    {
      "month": "2025-03-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 358,
      "breakdown_h": 59,
      "changeover_h": 26,
      "ideal_pairs_h": 400,
      "gross_pairs": 100682,
      "reject_pairs": 3524,
      "ship_pairs": 97158,
      "open_pairs": 4067,
      "new_orders": 98803,
      "cancelled_pairs": 750,
      "maintenance_inr": 204510,
      "overtime_h": 53,
      "ot_paid_inr": 20511
    },
    {
      "month": "2025-04-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 380,
      "breakdown_h": 49,
      "changeover_h": 33,
      "ideal_pairs_h": 400,
      "gross_pairs": 106088,
      "reject_pairs": 3925,
      "ship_pairs": 102163,
      "open_pairs": 4962,
      "new_orders": 104909,
      "cancelled_pairs": 825,
      "maintenance_inr": 168950,
      "overtime_h": 37,
      "ot_paid_inr": 14319
    },
    {
      "month": "2025-05-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 410,
      "breakdown_h": 66,
      "changeover_h": 28,
      "ideal_pairs_h": 400,
      "gross_pairs": 113507,
      "reject_pairs": 4427,
      "ship_pairs": 109080,
      "open_pairs": 6883,
      "new_orders": 113253,
      "cancelled_pairs": 450,
      "maintenance_inr": 231940,
      "overtime_h": 50,
      "ot_paid_inr": 19350
    },
    {
      "month": "2025-06-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 429,
      "breakdown_h": 56,
      "changeover_h": 23,
      "ideal_pairs_h": 400,
      "gross_pairs": 126840,
      "reject_pairs": 3425,
      "ship_pairs": 123415,
      "open_pairs": 10606,
      "new_orders": 118450,
      "cancelled_pairs": 525,
      "maintenance_inr": 196380,
      "overtime_h": 34,
      "ot_paid_inr": 13158
    },
    {
      "month": "2025-07-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 435,
      "breakdown_h": 46,
      "changeover_h": 30,
      "ideal_pairs_h": 400,
      "gross_pairs": 131250,
      "reject_pairs": 3806,
      "ship_pairs": 127444,
      "open_pairs": 5116,
      "new_orders": 123712,
      "cancelled_pairs": 600,
      "maintenance_inr": 160820,
      "overtime_h": 47,
      "ot_paid_inr": 18189
    },
    {
      "month": "2025-08-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 427,
      "breakdown_h": 63,
      "changeover_h": 25,
      "ideal_pairs_h": 400,
      "gross_pairs": 125023,
      "reject_pairs": 3876,
      "ship_pairs": 121147,
      "open_pairs": 784,
      "new_orders": 121319,
      "cancelled_pairs": 675,
      "maintenance_inr": 223810,
      "overtime_h": 31,
      "ot_paid_inr": 11997
    },
    {
      "month": "2025-09-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 437,
      "breakdown_h": 53,
      "changeover_h": 32,
      "ideal_pairs_h": 400,
      "gross_pairs": 125312,
      "reject_pairs": 4135,
      "ship_pairs": 121177,
      "open_pairs": 281,
      "new_orders": 124432,
      "cancelled_pairs": 750,
      "maintenance_inr": 188250,
      "overtime_h": 44,
      "ot_paid_inr": 17028
    },
    {
      "month": "2025-10-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 390,
      "breakdown_h": 70,
      "changeover_h": 27,
      "ideal_pairs_h": 400,
      "gross_pairs": 105246,
      "reject_pairs": 3684,
      "ship_pairs": 101562,
      "open_pairs": 2786,
      "new_orders": 110791,
      "cancelled_pairs": 825,
      "maintenance_inr": 251240,
      "overtime_h": 57,
      "ot_paid_inr": 22059
    },
    {
      "month": "2025-11-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 362,
      "breakdown_h": 64,
      "changeover_h": 22,
      "ideal_pairs_h": 400,
      "gross_pairs": 100022,
      "reject_pairs": 3701,
      "ship_pairs": 96321,
      "open_pairs": 11190,
      "new_orders": 105957,
      "cancelled_pairs": 450,
      "maintenance_inr": 230280,
      "overtime_h": 41,
      "ot_paid_inr": 15867
    },
    {
      "month": "2025-12-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 346,
      "breakdown_h": 54,
      "changeover_h": 29,
      "ideal_pairs_h": 400,
      "gross_pairs": 96153,
      "reject_pairs": 3750,
      "ship_pairs": 92403,
      "open_pairs": 20376,
      "new_orders": 101042,
      "cancelled_pairs": 525,
      "maintenance_inr": 194720,
      "overtime_h": 54,
      "ot_paid_inr": 20898
    },
    {
      "month": "2026-01-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 349,
      "breakdown_h": 71,
      "changeover_h": 24,
      "ideal_pairs_h": 400,
      "gross_pairs": 93675,
      "reject_pairs": 2529,
      "ship_pairs": 91146,
      "open_pairs": 28490,
      "new_orders": 101763,
      "cancelled_pairs": 600,
      "maintenance_inr": 257710,
      "overtime_h": 38,
      "ot_paid_inr": 14706
    },
    {
      "month": "2026-02-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 352,
      "breakdown_h": 61,
      "changeover_h": 31,
      "ideal_pairs_h": 400,
      "gross_pairs": 92560,
      "reject_pairs": 2684,
      "ship_pairs": 89876,
      "open_pairs": 38507,
      "new_orders": 102484,
      "cancelled_pairs": 675,
      "maintenance_inr": 222150,
      "overtime_h": 51,
      "ot_paid_inr": 19737
    },
    {
      "month": "2026-03-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 358,
      "breakdown_h": 51,
      "changeover_h": 26,
      "ideal_pairs_h": 400,
      "gross_pairs": 100935,
      "reject_pairs": 3129,
      "ship_pairs": 97806,
      "open_pairs": 50440,
      "new_orders": 107843,
      "cancelled_pairs": 750,
      "maintenance_inr": 186590,
      "overtime_h": 35,
      "ot_paid_inr": 13545
    },
    {
      "month": "2026-04-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 380,
      "breakdown_h": 68,
      "changeover_h": 33,
      "ideal_pairs_h": 400,
      "gross_pairs": 101110,
      "reject_pairs": 3337,
      "ship_pairs": 97773,
      "open_pairs": 59727,
      "new_orders": 114435,
      "cancelled_pairs": 825,
      "maintenance_inr": 249580,
      "overtime_h": 48,
      "ot_paid_inr": 18576
    },
    {
      "month": "2026-05-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 410,
      "breakdown_h": 58,
      "changeover_h": 28,
      "ideal_pairs_h": 400,
      "gross_pairs": 118454,
      "reject_pairs": 4146,
      "ship_pairs": 114308,
      "open_pairs": 75564,
      "new_orders": 123459,
      "cancelled_pairs": 450,
      "maintenance_inr": 214020,
      "overtime_h": 32,
      "ot_paid_inr": 12384
    },
    {
      "month": "2026-06-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 429,
      "breakdown_h": 75,
      "changeover_h": 23,
      "ideal_pairs_h": 400,
      "gross_pairs": 122073,
      "reject_pairs": 4517,
      "ship_pairs": 117556,
      "open_pairs": 84265,
      "new_orders": 129045,
      "cancelled_pairs": 525,
      "maintenance_inr": 277010,
      "overtime_h": 45,
      "ot_paid_inr": 17415
    },
    {
      "month": "2026-07-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 435,
      "breakdown_h": 65,
      "changeover_h": 30,
      "ideal_pairs_h": 400,
      "gross_pairs": 121040,
      "reject_pairs": 4721,
      "ship_pairs": 116319,
      "open_pairs": 95229,
      "new_orders": 134696,
      "cancelled_pairs": 600,
      "maintenance_inr": 241450,
      "overtime_h": 58,
      "ot_paid_inr": 22446
    },
    {
      "month": "2026-08-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 427,
      "breakdown_h": 55,
      "changeover_h": 25,
      "ideal_pairs_h": 400,
      "gross_pairs": 124642,
      "reject_pairs": 3365,
      "ship_pairs": 121277,
      "open_pairs": 113006,
      "new_orders": 132011,
      "cancelled_pairs": 675,
      "maintenance_inr": 205890,
      "overtime_h": 42,
      "ot_paid_inr": 16254
    },
    {
      "month": "2026-09-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 437,
      "breakdown_h": 72,
      "changeover_h": 32,
      "ideal_pairs_h": 400,
      "gross_pairs": 120679,
      "reject_pairs": 3500,
      "ship_pairs": 117179,
      "open_pairs": 123065,
      "new_orders": 135318,
      "cancelled_pairs": 750,
      "maintenance_inr": 268880,
      "overtime_h": 55,
      "ot_paid_inr": 21285
    },
    {
      "month": "2026-10-01",
      "plant": "KOL",
      "line": "M-01",
      "planned_h": 390,
      "breakdown_h": 62,
      "changeover_h": 27,
      "ideal_pairs_h": 400,
      "gross_pairs": 110046,
      "reject_pairs": 3411,
      "ship_pairs": 106635,
      "open_pairs": 140454,
      "new_orders": 120414,
      "cancelled_pairs": 825,
      "maintenance_inr": 233320,
      "overtime_h": 39,
      "ot_paid_inr": 15093
    }
  ],
  "Demand Plan": [
    {
      "month": "2026-11-01",
      "line": "M-01",
      "booked_pairs": 118440,
      "pipeline_pairs": 19364,
      "pipeline_weight": 0.55,
      "planned_h": 367,
      "order_ref": "DP-01"
    },
    {
      "month": "2026-12-01",
      "line": "M-01",
      "booked_pairs": 112140,
      "pipeline_pairs": 18554,
      "pipeline_weight": 0.55,
      "planned_h": 347,
      "order_ref": "DP-02"
    },
    {
      "month": "2027-01-01",
      "line": "M-01",
      "booked_pairs": 112140,
      "pipeline_pairs": 18774,
      "pipeline_weight": 0.55,
      "planned_h": 347,
      "order_ref": "DP-03"
    },
    {
      "month": "2027-02-01",
      "line": "M-01",
      "booked_pairs": 112140,
      "pipeline_pairs": 18994,
      "pipeline_weight": 0.55,
      "planned_h": 347,
      "order_ref": "DP-04"
    },
    {
      "month": "2027-03-01",
      "line": "M-01",
      "booked_pairs": 117180,
      "pipeline_pairs": 20038,
      "pipeline_weight": 0.55,
      "planned_h": 363,
      "order_ref": "DP-05"
    },
    {
      "month": "2027-04-01",
      "line": "M-01",
      "booked_pairs": 123480,
      "pipeline_pairs": 21288,
      "pipeline_weight": 0.55,
      "planned_h": 382,
      "order_ref": "DP-06"
    },
    {
      "month": "2027-05-01",
      "line": "M-01",
      "booked_pairs": 132300,
      "pipeline_pairs": 22950,
      "pipeline_weight": 0.55,
      "planned_h": 410,
      "order_ref": "DP-07"
    },
    {
      "month": "2027-06-01",
      "line": "M-01",
      "booked_pairs": 137340,
      "pipeline_pairs": 23994,
      "pipeline_weight": 0.55,
      "planned_h": 425,
      "order_ref": "DP-08"
    },
    {
      "month": "2027-07-01",
      "line": "M-01",
      "booked_pairs": 142380,
      "pipeline_pairs": 25038,
      "pipeline_weight": 0.55,
      "planned_h": 441,
      "order_ref": "DP-09"
    },
    {
      "month": "2027-08-01",
      "line": "M-01",
      "booked_pairs": 138600,
      "pipeline_pairs": 24640,
      "pipeline_weight": 0.55,
      "planned_h": 429,
      "order_ref": "DP-10"
    },
    {
      "month": "2027-09-01",
      "line": "M-01",
      "booked_pairs": 141120,
      "pipeline_pairs": 25272,
      "pipeline_weight": 0.55,
      "planned_h": 437,
      "order_ref": "DP-11"
    },
    {
      "month": "2027-10-01",
      "line": "M-01",
      "booked_pairs": 124740,
      "pipeline_pairs": 22814,
      "pipeline_weight": 0.55,
      "planned_h": 386,
      "order_ref": "DP-12"
    }
  ],
  "Case Inputs": [
    {
      "as_of": "2026-10-31",
      "plant": "KOL",
      "line": "M-01",
      "recovery": 0.55,
      "new_rate": 150,
      "new_hours": 3400,
      "new_oee": 0.77,
      "selling_inr": 110,
      "variable_inr": 34,
      "repair_reduction": 0.89,
      "quote_m": "Q-M-026",
      "quote_r": "Q-R-014",
      "currency": "INR"
    }
  ],
  "Vendor Quotes": [
    {
      "quote": "Q-M-026",
      "project": "M",
      "equipment_inr": 24000000,
      "installation_inr": 2300000,
      "utilities_inr": 1500000,
      "contingency_inr": 1700000,
      "valid_until": "2026-12-18",
      "basis": "Fictional installed cost estimate including contingency"
    },
    {
      "quote": "Q-R-014",
      "project": "R",
      "equipment_inr": 4600000,
      "installation_inr": 750000,
      "utilities_inr": 550000,
      "contingency_inr": 600000,
      "valid_until": "2026-12-12",
      "basis": "Fictional controls, spares, installation and contingency"
    }
  ],
  "Source Notes": [
    {
      "source": "Line Actuals",
      "role": "24 monthly fictional line close records. Data link keys are month + plant + line.",
      "reference": "Reproducible model fixture."
    },
    {
      "source": "Demand Plan",
      "role": "Fictional booked orders and separately weighted pipeline. Reference volumes are for a forward 12-month period.",
      "reference": "DP-01 to DP-12 are sample plan IDs."
    },
    {
      "source": "OEE method",
      "role": "Availability × Performance × Quality with weighted time and count bases.",
      "reference": "https://www.oee.com/calculating-oee/"
    },
    {
      "source": "Industry context",
      "role": "Public disclosure illustrates how product mix affects rated capacity. No company figures feed this model.",
      "reference": "https://nsearchives.nseindia.com/corporate/RELAXO_13112026180241_Stx_Intimation_Investor_Presentation.pdf"
    },
    {
      "source": "Vendor Quotes",
      "role": "Fictional project quote IDs and pricing components.",
      "reference": "Not supplier-issued or usable for procurement."
    }
  ]
};
