"""Convert the editable workbook to a validated, offline JavaScript payload."""
import datetime as dt
import json
import math
import re
from pathlib import Path
from openpyxl import load_workbook
from operations import read_operations

ROOT = Path(__file__).resolve().parents[1]

def need(condition, message):
    if not condition:
        raise ValueError(message)

def numeric(value, low, high=1e12):
    return type(value) in (int, float) and math.isfinite(value) and low <= value <= high

def date(value, month=False):
    parsed = dt.date.fromisoformat(value)
    return not month or parsed.day == 1

def main():
    source = load_workbook(ROOT / 'CapexLens_360_Synthetic_Data.xlsx', read_only=True, data_only=True)
    schema = json.loads((ROOT / 'scripts/seed.json').read_text())
    data = {}
    for name, layout in schema.items():
        headers, *rows = source[name].values
        need(list(headers) == layout[0], f'{name}: required columns differ')
        data[name] = [dict(zip(headers, row)) for row in rows if any(x is not None for x in row)]
        need(bool(data[name]), f'{name}: no records')
        for row in data[name]:
            for key, value in row.items():
                if isinstance(value, (dt.date, dt.datetime)):
                    row[key] = value.isoformat()[:10]
                need(row[key] is not None and row[key] != '', f'{name}.{key}: required value')
    def keys(table, field='id'):
        values = [r[field] for r in data[table]]
        need(len(values) == len(set(values)), f'{table}: duplicate key')
        return set(values)
    ids, plants, pilots = keys('Projects'), keys('Plants'), keys('Pilots')
    need(all(isinstance(k,str) and re.fullmatch(r'[A-Z0-9-]+',k) for k in ids|plants|pilots), 'IDs must use uppercase letters, digits or hyphens')
    need(1 <= len(ids) <= 12 and keys('Drivers') == ids, 'Project and driver keys differ or project count unsupported')
    need(keys('Scenarios','name') == {'Base','Downside','Upside'}, 'Named scenarios missing')
    need(len(data['Policy']) == 1, 'Expected one policy row')
    policy = data['Policy'][0]
    need(date(policy['valuation'],True) and type(policy['horizon']) is int and 12 <= policy['horizon'] <= 240 and numeric(policy['tax'],0,1) and type(policy['depYears']) is int and 1 <= policy['depYears'] <= 30 and numeric(policy['resourceLimit'],0,100) and numeric(policy['threshold'],0,1), 'Invalid policy')
    def serial(value):
        day = dt.date.fromisoformat(value)
        return day.year*12+day.month
    for p in data['Projects']:
        need(p['plant'] in plants and date(p['commission'],True) and p['commission'] >= policy['valuation'] and numeric(p['capex'],1) and numeric(p['resource'],0,100), f'Invalid project {p["id"]}')
        need(serial(p['commission'])+24 < serial(policy['valuation'])+policy['horizon'], f'Forecast cannot accommodate the permitted 24-month delay for {p["id"]}')
        payments = [x for x in data['Payments'] if x['id']==p['id']]
        need(bool(payments) and abs(sum(x['share'] for x in payments)-1)<1e-8 and max(x['date'] for x in payments)==p['commission'] and any(g['id']==p['id'] for g in data['Gates']), f'Invalid payment schedule or missing gates for {p["id"]}')
    for d in data['Drivers']:
        need(all(numeric(v,0) for k,v in d.items() if k not in ('id','operational','unit')), 'Invalid driver')
    for p in data['Payments']:
        need(p['id'] in ids and date(p['date'],True) and p['date'] >= policy['valuation'] and numeric(p['share'],0,1), 'Invalid payment')
    need(len({(p['id'],p['date']) for p in data['Payments']})==len(data['Payments']), 'Duplicate payment date')
    for s in data['Scenarios']:
        for k, bounds in dict(delay=(0,24),util=(0,150),overrun=(0,100),input=(0,200),energy=(0,200),scrap=(0,200),rate=(0,50),budget=(0,1e9)).items():
            need(numeric(s[k],*bounds) and (k!='delay' or s[k]%1==0), f'Invalid scenario {s["name"]}.{k}')
    graph = {p:[] for p in ids}
    for c in data['Constraints']:
        need(c['id'] in ids and c['other'] in ids and c['id'] != c['other'] and c['type'] in ('requires','excludes'), 'Invalid constraint')
        if c['type']=='requires':
            graph[c['id']].append(c['other'])
    def visit(node, path):
        need(node not in path, 'Cyclic project dependency')
        for other in graph[node]:
            visit(other, path | {node})
    for node in graph:
        visit(node,set())
    for g in data['Gates']:
        need(g['id'] in ids and date(g['due']) and g['status'] in ('Open','Ready'), 'Invalid gate')
    for p in data['Pilots']:
        need(p['plant'] in plants and date(p['planned'],True) and date(p['actual'],True) and numeric(p['budget'],0) and numeric(p['spend'],0), 'Invalid pilot')
    for a in data['Actuals']:
        need(a['id'] in pilots and date(a['month'],True) and all(numeric(a[k],0) for k in ('base','forecast','actual','driverQty')), 'Invalid actual')
        need(a['month'] >= next(p['actual'] for p in data['Pilots'] if p['id']==a['id']), 'Actual precedes pilot commissioning')
    need(len({(a['id'],a['month']) for a in data['Actuals']})==len(data['Actuals']), 'Duplicate pilot month')
    data.update(read_operations(source,need,numeric,date,data))
    (ROOT/'assets/data.js').write_text('globalThis.DATA = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
    print(f'Validated {len(ids)} projects, {len(data["Payments"])} payments and {len(data["Actuals"])} actuals, 24 historical months and 12 forward months.')

if __name__ == '__main__':
    main()
