"""Independent Decimal valuation and edge-case checks for the supplied demo."""
import datetime as dt
import json
import subprocess
from decimal import Decimal as D
from pathlib import Path
from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]

def browser():
    script = """
    require('./assets/data.js'); require('./assets/operations.js'); require('./assets/model.js');
    const {named:n,evaluate:E,irr,threshold,bridge}=Model, b=E(n.Base), d=E(n.Downside);
    const lookup=(e,ids)=>e.combinations.find(x=>x.ids.join()===ids);
    const exact=E({...n.Base,budget:36000000});
    const over=E({...n.Base,budget:36000000,overrun:12});
    const zero=E({...n.Base,budget:0});
    const destroyed=E({...n.Base,util:0,energy:0,scrap:0,overrun:100,rate:50});
    const critical=E({...n.Downside,overrun:100,rate:50,input:200});
    console.log(JSON.stringify({
       base:b.best,down:d.best,exact:exact.best,over:over.best,overM:lookup(over,'M,R'),
       requires:lookup(b,'M'),excludes:lookup(b,'P,V'),crew:lookup(b,'M,S,R'),
       noBudget:zero.best,noValue:destroyed.best,irrEmpty:irr([-100,-1,0]),irrMulti:irr([-100,230,-132]),
       noPayback:d.econ.M.payback,breakEven:threshold(d.econ.M.p,n.Downside),noThreshold:threshold(critical.econ.M.p,{...n.Downside,overrun:100,rate:50,input:200}),
       bridge:bridge(b.best.ids),operating:Operations,
       stressHurdle:threshold(d.econ.M.p,n.Downside,d.best.npv-d.feasible.find(x=>x.ids.includes('M')).npv+d.econ.M.npv),
       baseNPVs:Object.values(b.econ).map(e=>e.npv),downsideNPVs:Object.values(d.econ).map(e=>e.npv)
    }));
    """
    return json.loads(subprocess.check_output(['node','-e',script],cwd=ROOT))

def read(name, book):
    headers, *rows = book[name].values
    return [dict(zip(headers,row)) for row in rows]

def serial(day):
    return day.year*12 + day.month

def independent(book, scenario, project, assumptions, payment_rows):
    """Use component-level PV sums instead of building JS monthly flow rows."""
    val, horizon, tax, dep, *_ = list(book['Policy'].values)[1]
    tax = D(str(tax))
    horizon = int(horizon)
    rate = D(1)+D(str(scenario['rate']))/100
    def pv(value, offset):
        return value / rate ** (D(offset)/12)
    begin = serial(val)
    commissioning = serial(project['commission'])-begin + scenario['delay']
    capex = (D(project['capex'])*(1+D(str(scenario['overrun']))/100)).quantize(D('1'))
    ordered = sorted(payment_rows,key=lambda x:x['date'])
    paid = [(capex*D(str(x['share']))).quantize(D('1')) for x in ordered[:-1]]
    capital_pv = sum(pv(amount,serial(row['date'])-begin) for amount,row in zip(paid,ordered))
    capital_pv += pv(capex-sum(paid),commissioning)
    d = assumptions
    util = D(str(scenario['util']))/100
    if project['id']=='M':
        case=read('Case Inputs',book)[0]
        limit=D(case['new_rate'])*D(case['new_hours'])*D(str(case['new_oee']))/D(d['target'])
        util=min(util,limit)
    revenue_net = util*(d['revenue']-d['input']*D(str(scenario['input']))/100)
    savings = d['energy']*D(str(scenario['energy']))/100+d['scrap']*D(str(scenario['scrap']))/100+d['labour']+d['other']
    recurring = (revenue_net+savings-d['opex'])*(1-tax)/12
    annuity = sum(pv(D(1),m) for m in range(commissioning+1,horizon+1))
    shield = sum(pv(capex*tax/(dep*12),m) for m in range(commissioning+1,min(horizon,commissioning+dep*12)+1))
    wc = D(str(d['wc']))*util
    terminal = pv(wc+d['terminal']*(1-tax),horizon)
    return annuity*recurring+shield+terminal-pv(wc,commissioning)-capital_pv

def main():
    workbook = load_workbook(ROOT/'CapexLens_360_Synthetic_Data.xlsx',read_only=True,data_only=True)
    data = {name:read(name,workbook) for name in ('Projects','Drivers','Payments','Scenarios')}
    actual=browser()
    for case in ['Base','Downside']:
        s=next(r for r in data['Scenarios'] if r['name']==case)
        for i,p in enumerate(data['Projects']):
            d=next(x for x in data['Drivers'] if x['id']==p['id'])
            value=independent(workbook,s,p,d,[x for x in data['Payments'] if x['id']==p['id']])
            assert abs(value-D(str(actual[case.lower()+'NPVs'][i])))<D('.01'), (case,p['id'],value)
    xlsx_npv=workbook['DCF summary']['B4'].value
    assert abs(xlsx_npv-actual['baseNPVs'][0])<.01, xlsx_npv
    assert actual['base']['ids']==['M','R'] and actual['down']['ids']==['S','P','R']
    assert actual['exact']['head']==0
    assert 'M requires R' in actual['requires']['violations']
    assert any('mutually exclusive' in x for x in actual['excludes']['violations'])
    assert 'Shared Engineering capacity exceeded' in actual['crew']['violations']
    assert actual['overM']['head']==-4320000 and actual['over']['ids']!=['M','R']
    assert actual['noBudget']['ids']==actual['noValue']['ids']==[]
    assert actual['noPayback'] is None and actual['noThreshold'] is None
    assert actual['irrEmpty']['value'] is None and actual['irrMulti']['value'] is None
    b=actual['bridge']
    assert abs(b[0]['amount']+sum(x['amount'] for x in b[1:-1])-b[-1]['amount'])<.01
    assert 82.9<actual['breakEven']<83.1
    ytd=workbook['FYTD Scorecard']
    op=actual['operating']
    for column,period in [('B','now'),('C','then')]:
        for row,key in enumerate(('orders','good','ship','downtime','scrap','oee','maintenance','overtime','backlog'),4):
            assert abs(ytd[f'{column}{row}'].value-op[period][key])<.00001,(column,row,key)
    assert len(op['history'])==24 and len(op['forward'])==12
    assert len(op['ytd'])==len(op['prior'])==7
    assert op['ytd'][0]['month']=='2026-04-01' and op['prior'][-1]['month']=='2025-10-01'
    assert op['summary']['pairs']==workbook['Operating Case']['B9'].value==249731
    assert 92.48<actual['stressHurdle']<92.49
    print('PASS: Matched FYTD browser and workbook scorecards, order-to-capacity bridge and stressed portfolio hurdle.')
    print('PASS: 10 project NPVs independently reconciled to ₹0.01. Excel moulding NPV reconciled.')
    print('PASS: Seed, exact budget, overrun replacement, dependency, exclusion, crew capacity, no investment, no payback, IRR edge cases, break-even and bridge.')
    print(f'Moulding Downside break-even: {actual["breakEven"]:.4f}%.')

if __name__=='__main__':
    main()
