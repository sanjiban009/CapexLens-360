"""Validate the trace from monthly synthetic records into model drivers."""
import datetime as dt
from seed_operations import tables

def read_operations(source, need, numeric, date, model):
    data = {}
    for name, spec in tables.items():
        header, *rows = source[name].values
        need(list(header) == spec[0], f'{name}: invalid schema')
        data[name] = [dict(zip(header, row)) for row in rows if any(v is not None for v in row)]
        for row in data[name]:
            for key, value in row.items():
                if isinstance(value, (dt.date,dt.datetime)):
                    row[key] = value.isoformat()[:10]
                need(value is not None and value != '', f'{name}.{key}: missing value')
    h, f, inputs, quotes = (data[k] for k in ('Line Actuals','Demand Plan','Case Inputs','Vendor Quotes'))
    need(len(inputs)==1 and len(h)==24 and len(f)==12, 'Expected one case, 24 closed months and 12 forward months')
    p = inputs[0]
    need(p['currency']=='INR' and date(p['as_of']) and all(numeric(p[k],0,1) for k in ('recovery','new_oee','repair_reduction')), 'Invalid case inputs')
    need(all(numeric(p[k],1) for k in ('new_rate','new_hours','selling_inr','variable_inr')) and p['selling_inr']>p['variable_inr'], 'Invalid capacity or margin')
    def order(rows):
        rows.sort(key=lambda r:r['month'])
        serial = [int(r['month'][:4])*12+int(r['month'][5:7]) for r in rows]
        need(serial == list(range(serial[0],serial[0]+len(rows))), 'Missing or duplicate months')
        return serial
    need(all(date(x['month'],True) for x in h+f), 'Invalid operating month')
    months=order(h)
    future=order(f)
    need(p['as_of'][:7]==h[-1]['month'][:7] and future[0]==months[-1]+1, 'Cutoff does not match the recorded close')
    for i,row in enumerate(h):
        need(row['plant']==p['plant'] and row['line']==p['line'], 'History does not match case line')
        need(all(numeric(v,0) for k,v in row.items() if k not in ('month','line','plant')), 'Invalid history measures')
        run=row['planned_h']-row['breakdown_h']-row['changeover_h']
        close=row['open_pairs']+row['new_orders']-row['cancelled_pairs']-row['ship_pairs']
        need(run>0 and row['gross_pairs']<=run*row['ideal_pairs_h'] and 0<=row['reject_pairs']<=row['gross_pairs'], 'Invalid hours or output')
        need(close>=0 and row['ship_pairs']<=row['gross_pairs']-row['reject_pairs'], 'Unreconciled dispatch')
        if i+1<len(h):
            need(close==h[i+1]['open_pairs'], 'Unreconciled order backlog')
    for row in f:
        need(row['line']==p['line'] and all(numeric(row[k],0) for k in ('booked_pairs','pipeline_pairs','planned_h')) and numeric(row['pipeline_weight'],0,1), 'Invalid forward demand')
    for code, project in [(p['quote_m'],'M'),(p['quote_r'],'R')]:
        matches=[q for q in quotes if q['quote']==code and q['project']==project]
        need(len(matches)==1 and all(numeric(matches[0][k],0) for k in ('equipment_inr','installation_inr','utilities_inr','contingency_inr')) and date(matches[0]['valid_until']), 'Invalid quote evidence')
    # Recompute the workbook's derived rows from raw evidence before exporting.
    trailing=h[-12:]
    planned=sum(r['planned_h'] for r in trailing)
    breakdown=sum(r['breakdown_h'] for r in trailing)
    run=planned-breakdown-sum(r['changeover_h'] for r in trailing)
    good_per_hour=sum(r['gross_pairs']-r['reject_pairs'] for r in trailing)/run
    after=(run+breakdown*p['recovery'])/planned*good_per_hour
    future_hours=sum(r['planned_h'] for r in f)
    need(future_hours>0,'Forward plan has no capacity hours')
    installed=p['new_rate']*p['new_hours']*p['new_oee']
    pairs=sum(int(min(installed*r['planned_h']/future_hours,
                      max(0,r['booked_pairs']+r['pipeline_pairs']*r['pipeline_weight']-after*r['planned_h']))+.5)
              for r in f)
    need(pairs>0,'Forward order plan has no residual capacity case for moulding')
    moulding=next(r for r in model['Drivers'] if r['id']=='M')
    reliability=next(r for r in model['Drivers'] if r['id']=='R')
    annual_savings=sum(r['maintenance_inr'] for r in trailing)*p['repair_reduction']
    expected=[(moulding['target'],pairs),(moulding['revenue'],pairs*p['selling_inr']),
              (moulding['input'],pairs*p['variable_inr']),(moulding['wc'],pairs*p['selling_inr']*.12),
              (reliability['other'],annual_savings)]
    for quote_id in (p['quote_m'],p['quote_r']):
        quote=next(q for q in quotes if q['quote']==quote_id)
        project=next(r for r in model['Projects'] if r['id']==quote['project'])
        expected.append((project['capex'],sum(quote[k] for k in ('equipment_inr','installation_inr','utilities_inr','contingency_inr'))))
    need(all(abs(a-b)<.01 for a,b in expected),'Operating Case does not reconcile to financial drivers. Recalculate and save the workbook.')
    return data
