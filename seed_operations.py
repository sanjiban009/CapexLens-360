"""Generate reproducible fictional source rows for the demo workbook."""
import json
from pathlib import Path

def month(year, m, offset):
    return f'{year+(m-1+offset)//12:04}-{(m-1+offset)%12+1:02}-01'

season = [0.89, 0.89, 0.93, 0.98, 1.05, 1.09, 1.13, 1.10, 1.12, 0.99, 0.94, 0.89]
tables = {
    'Line Actuals': [['month','plant','line','planned_h','breakdown_h','changeover_h','ideal_pairs_h','gross_pairs','reject_pairs','ship_pairs','open_pairs','new_orders','cancelled_pairs','maintenance_inr','overtime_h','ot_paid_inr']],
    'Demand Plan': [['month','line','booked_pairs','pipeline_pairs','pipeline_weight','planned_h','order_ref']],
    'Case Inputs': [['as_of','plant','line','recovery','new_rate','new_hours','new_oee','selling_inr','variable_inr','repair_reduction','quote_m','quote_r','currency']],
    'Vendor Quotes': [['quote','project','equipment_inr','installation_inr','utilities_inr','contingency_inr','valid_until','basis']],
    'Source Notes': [['source','role','reference']]
}
backlog=1100
for i in range(24):
    stamp=month(2024,11,i)
    factor=season[int(stamp[5:7])-1]
    planned=round(385*factor)+(i%4)*3
    breakdown=45+(i*17)%27+(4 if i>=12 else 0)
    changeover=22+(i*7)%12
    ideal=400
    gross=round((planned-breakdown-changeover)*ideal*(.89+(i%5)*.008))
    rejects=round(gross*(.027+(i%7)*.002))
    orders=round((103000+i*810)*factor)
    cancelled=450+i%6*75
    shipped=min(gross-rejects,backlog+orders-cancelled)
    maintenance=round((breakdown-4)*3650+i*940)
    overtime=30+(i*13)%29
    tables['Line Actuals'].append([stamp,'KOL','M-01',planned,breakdown,changeover,ideal,gross,rejects,shipped,backlog,orders,cancelled,maintenance,overtime,overtime*387])
    backlog+=orders-cancelled-shipped
for i in range(12):
    stamp=month(2026,11,i)
    factor=season[int(stamp[5:7])-1]
    tables['Demand Plan'].append([stamp,'M-01',round(126000*factor),round(20600*factor)+i*220,.55,round(390*factor),f'DP-{i+1:02}'])
tables['Case Inputs'].append(['2026-10-31','KOL','M-01',.55,150,3400,.77,110,34,.89,'Q-M-026','Q-R-014','INR'])
tables['Vendor Quotes'] += [
    ['Q-M-026','M',24000000,2300000,1500000,1700000,'2026-12-18','Fictional installed cost estimate including contingency'],
    ['Q-R-014','R',4600000,750000,550000,600000,'2026-12-12','Fictional controls, spares, installation and contingency']
]
tables['Source Notes'] += [
    ['Line Actuals','24 monthly fictional line close records. Data link keys are month + plant + line.','Reproducible model fixture.'],
    ['Demand Plan','Fictional booked orders and separately weighted pipeline. Reference volumes are for a forward 12-month period.','DP-01 to DP-12 are sample plan IDs.'],
    ['OEE method','Availability × Performance × Quality with weighted time and count bases.','https://www.oee.com/calculating-oee/'],
    ['Industry context','Public disclosure illustrates how product mix affects rated capacity. No company figures feed this model.','https://nsearchives.nseindia.com/corporate/RELAXO_13112026180241_Stx_Intimation_Investor_Presentation.pdf'],
    ['Vendor Quotes','Fictional project quote IDs and pricing components.','Not supplier-issued or usable for procurement.']
]
if __name__ == '__main__':
    print(json.dumps(tables, ensure_ascii=False))
