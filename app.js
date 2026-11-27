'use strict';
const {Projects, Plants, Gates, Pilots, Actuals}=DATA;
const {named, policy, month, dateAt, fy, start, evaluate, economics, threshold, bridge}=Model;
const pages=['Commercial Boardroom','Investment Register','Scenario Simulator','Capital Allocation','Plant & Delivery Readiness','Investment Committee Decisions','Benefits Realisation'];
const icons=['▦','≡','◒','▤','◇','✓','↗'];
const statuses=['Proposed','Under review','Approved with conditions','Approved','Deferred','Rejected'];
const transitions={'Proposed':['Under review'],'Under review':statuses.slice(2),'Approved with conditions':['Approved','Deferred','Rejected'],'Approved':[],'Deferred':['Under review'],'Rejected':[]};
const STORAGE='capexlens360-v1';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=new Intl.NumberFormat('en-IN',{maximumFractionDigits:1,minimumFractionDigits:1});
const money=v=>`${v<0?'−':''}₹${fmt.format(Math.abs(v)/100000)} L`;
const pct=v=>`${fmt.format(v)}%`;
const signed=v=>`${v>0?'+':''}${money(v)}`;
const cls=v=>v<0?'negative':'positive';
const project=id=>Projects.find(p=>p.id===id);
const names=ids=>ids.map(id=>project(id).name).join(' + ')||'No investment';
const button=(label,action,id='',type='')=>`<button class="${type}" data-action="${action}" data-id="${esc(id)}">${esc(label)}</button>`;
const link=(label,page,id='')=>button(label,'go',page+'|'+id,'link');
const badge=(label,warn=false)=>`<span class="badge ${warn?'warn':''}">${esc(label)}</span>`;
const table=(heads,rows,label='Data table')=>rows.length?`<div class="tablewrap" role="region" aria-label="${esc(label)}" tabindex="0"><table><thead><tr>${heads.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="muted">No records match these filters.</p>';
const card=(title,body,extra='')=>`<section class="card ${extra}"><h2>${esc(title)}</h2>${body}</section>`;
const facts=items=>`<dl class="facts">${items.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
const kpis=items=>`<div class="kpis">${items.map(([k,v,c])=>`<div class="kpi"><span>${esc(k)}</span><strong class="${c||''}">${esc(v)}</strong></div>`).join('')}</div>`;
const options=(items,value)=>items.map(([k,label])=>`<option value="${esc(k)}"${k===value?' selected':''}>${esc(label)}</option>`).join('');
const actionPanel=({finding,driver,decision,owner,due,evidence,verification,drill})=>card('Insight → Next action',
  facts([['Finding',finding],['Driver',driver],['Decision',decision],['Owner and deadline',owner+' · '+due],['Evidence',evidence],['Verification',verification]])+drill,'insight');
function bars(rows,label,formatter=money) {
  const max=Math.max(1,...rows.map(x=>Math.abs(x[1])));
  return `<div class="chart" role="group" aria-label="${esc(label)}">${rows.map(([k,v])=>`<div class="barrow"><span>${esc(k)}</span><div class="track" aria-hidden="true"><span class="bar ${v<0?'loss':''}" style="width:${100*Math.abs(v)/max}%"></span></div><strong class="number ${cls(v)}">${formatter(v)}</strong></div>`).join('')}</div>`;
}
const state={page:0,s:{...named.Base},plant:'all',id:Projects[0].id,pilot:Pilots[0].id,period:'all'};
const base=evaluate(named.Base);
const down=evaluate(named.Downside);
const bridgeRows=bridge(base.best.ids);
let current=base;
let journal=[];
let storageWarning='';
const history=id=>journal.filter(e=>e.id===id);
const last=id=>history(id).at(-1);
const status=id=>last(id)?.status||'Proposed';
function recommendation(id) {
  if(current.best.ids.includes(id)) return nextGate(id)?'Approve with conditions':'Approve';
  if(current.econ[id].npv<0&&base.econ[id].npv<0&&down.econ[id].npv<0) return 'Reject';
  return 'Defer';
}
const gateList=id=>Gates.filter(g=>g.id===id).sort((a,b)=>a.due.localeCompare(b.due));
const nextGate=id=>gateList(id).find(g=>g.status==='Open');
const visible=()=>Projects.filter(p=>state.plant==='all'||p.plant===state.plant);
const chosen=()=>visible().find(p=>p.id===state.id)||visible()[0];
const pick=(id)=>`<label>Investment<select id="${id}">${options(visible().map(p=>[p.id,p.name]),chosen()?.id)}</select></label>`;
const labels={delay:'Delay (months)',util:'Utilisation (% of reference)',overrun:'Capex overrun (%)',input:'Input cost (% of reference)',energy:'Energy tariff (% of reference)',scrap:'Scrap savings (% of reference)',rate:'Discount rate (%)',budget:'Budget (₹ lakh)'};
const bounds={delay:[0,24,1],util:[0,150,.1],overrun:[0,100,.1],input:[0,200,.1],energy:[0,200,.1],scrap:[0,200,.1],rate:[0,50,.1],budget:[0,10000,.00001]};
try {
  const saved=localStorage.getItem(STORAGE);
  if(saved) journal=readBackup(JSON.parse(saved));
} catch {storageWarning='Local decision storage is unavailable or unreadable. JSON export can preserve decisions in this session.';}
function breakText(p,s) {
  const limit=threshold(p,s);
  return limit===null?'No break-even in the tested 0–150% range':limit===0?'NPV is non-negative at 0% modelled utilisation':pct(limit)+' minimum utilisation for zero NPV';
}
const units=new Intl.NumberFormat('en-IN',{maximumFractionDigits:0});
const quantity=v=>units.format(v);
const op=Operations;
function periodEvidence(showLink=true) {
  const today=op.now, prev=op.then;
  const closed=op.input.as_of;
  const metrics=[
    ['Net orders','orders',quantity,' pairs'],['Good output','good',quantity,' pairs'],['Dispatch','ship',quantity,' pairs'],
    ['Open orders at close','backlog',quantity,' pairs'],['Breakdown','downtime',quantity,' h'],
    ['OEE','oee',v=>pct(v*100),''],['Reject rate','scrap',v=>pct(v*100),''],
    ['Maintenance cash','maintenance',money,''],['Paid overtime','overtime',money,'']
  ];
  const present=(row,key,fn,suffix)=>row?fn(row[key])+suffix:'Unavailable';
  const rows=metrics.map(([label,k,fn,suffix])=>{
    const diff=prev?today[k]-prev[k]:null;
    const change=diff===null?'Unavailable':['oee','scrap'].includes(k)?
      (diff>0?'+':'')+fmt.format(diff*100)+' pp':
      (diff>0?'+':'')+fn(diff)+suffix;
    return [label,present(today,k,fn,suffix),present(prev,k,fn,suffix),change];
  });
  return card('Kolkata moulding · FYTD operating evidence',
    `<p class="muted" id="fytd-window">April to ${new Date(closed+'T12:00:00Z').toLocaleDateString('en-IN',{month:'long',timeZone:'UTC'})} ${closed.slice(0,4)} compared with the same months last year · ${op.ytd.length} closed months · Fictional records</p>`+
    kpis([['Net orders FYTD',quantity(today.orders)],['Open pairs at cutoff',quantity(today.backlog)],['Weighted OEE',pct(today.oee*100)],['Breakdown hours',quantity(today.downtime)]])+
    '<details><summary>View matched FYTD period and changes</summary>'+table(['Measure','Current FYTD','Prior matched FYTD','Change'],rows,'FYTD operating metrics')+'</details>'+
    '<p class="chart-note">FYTD describes recorded operations. FY filters and scenario controls do not change the closed actuals cutoff.</p>'+
    (showLink?link('Trace orders, capacity and quote',1,'M|operating'):''));
}
function loadingGate(result,scenario) {
  const withM=result.feasible.find(x=>x.ids.includes('M'));
  const withoutM=result.feasible.find(x=>!x.ids.includes('M'));
  if(!withM||!withoutM) return null;
  const hurdle=withoutM.npv-withM.npv+result.econ.M.npv;
  const util=threshold(result.econ.M.p,scenario,hurdle);
  return util===null?null:{util,pairs:Math.ceil(op.summary.pairs*util/100),withoutM,hurdle};
}
function operatingEvidence() {
  const summary=op.summary, gate=loadingGate(down,named.Downside);
  const gap=gate?Math.max(0,gate.pairs-Math.floor(summary.bookedGap)):null;
  const currentVolume=Math.min(op.capacity,Math.round(summary.pairs*state.s.util/100));
  const rQuote=op.quotes.map(q=>[esc(q.quote),esc(project(q.project).name),money(q.equipment_inr),money(q.installation_inr),money(q.utilities_inr),money(q.contingency_inr),esc(q.valid_until)]);
  const history=op.history.slice().reverse().map(r=>[r.month.slice(0,7),quantity(r.new_orders-r.cancelled_pairs),quantity(r.gross_pairs-r.reject_pairs),quantity(r.ship_pairs),quantity(r.open_pairs+r.new_orders-r.cancelled_pairs-r.ship_pairs),quantity(r.breakdown_h),pct((r.gross_pairs-r.reject_pairs)/(r.planned_h*r.ideal_pairs_h)*100),money(r.maintenance_inr),quantity(r.overtime_h)]);
  return `<div id="operating" tabindex="-1">`+periodEvidence(false)+
    card('Can reliability alone cover the demand plan?',
      `<p class="muted">Rolling 12-month reference from the ${esc(op.input.as_of)} close. This forward planning window is separate from FYTD actuals.</p>`+
      bars([['Expected demand',summary.expected],['Current good-pair capacity',summary.current],['After reliability recovery',summary.after],['Residual served by new line',summary.pairs]],'Forward capacity and demand in pairs',quantity)+
      facts([['Booked-only gap after reliability',quantity(summary.bookedGap)+' pairs'],['Selected scenario increment',quantity(currentVolume)+' pairs/year'],['Stress-case portfolio hurdle',gate?quantity(gate.pairs)+' incremental pairs/year to tie the best feasible package without moulding':'No feasible crossover inside the tested range'],['Additional firm volume needed',gap===null?'Reprice or redesign and rerun allocation':quantity(gap)+' pairs against the stress-case hurdle'],['Decision evidence','Sales must document dated firm orders for the residual volume and Engineering must confirm recovered shift hours. Recheck the allocation before releasing a purchase order.']])+
      '<details><summary>Open the 12-month capacity bridge</summary>'+table(['Month','Plan ref','Booked','Expected','Current cap.','After reliability','Booked gap','New line pairs'],op.forward.map(r=>[r.month.slice(0,7),esc(r.order_ref),...[r.booked_pairs,r.expected,r.current,r.after,r.bookedGap,r.pairs].map(quantity)]),'Forward monthly demand and capacity')+'</details>'+
      '<p class="chart-note">The remaining historical backlog is excluded from underwritten future demand until Sales confirms order ageing and prevents duplication with the forward plan.</p>')+
    card('Source records and pricing',`<p class="muted">Vendor quote lines and operating records are fictional. Reference methods are listed in the workbook Source Notes tab.</p>`+
      '<details><summary>View installed vendor pricing</summary>'+table(['Quote','Project','Equipment','Install','Utilities','Contingency','Valid through'],rQuote,'Fictional vendor quotes')+'</details>'+
      '<details><summary>View 24 closed months and backlog reconciliation</summary>'+table(['Month','Net orders','Good output','Dispatch','Close backlog','Breakdown h','OEE','Maintenance','OT h'],history,'Twenty-four months of closed operating history')+'</details>')+'</div>';
}

function boardContext() {
  const currentBest=current.best;
  const focus=base.best.ids.map(id=>current.econ[id]).sort((a,b)=>(a.npv-base.econ[a.p.id].npv)-(b.npv-base.econ[b.p.id].npv))[0]||Object.values(current.econ)[0];
  const stressed=economics(focus.p,named.Downside,false);
  const weakest=currentBest.ids.map(id=>current.econ[id]).find(e=>nextGate(e.p.id))||focus;
  const focusGate=nextGate(focus.p.id);
  const gate=nextGate(weakest.p.id);
  const dominant=bridgeRows.slice(1,-1).sort((a,b)=>Math.abs(b.amount)-Math.abs(a.amount))[0];
  return {currentBest,focus,weakest,stressed,focusGate,gate,dominant};
}
function boardInsight() {
  const {currentBest:b,focus,stressed,focusGate:g,dominant}=boardContext();
  const limit=threshold(focus.p,named.Downside);
  const hurdle=loadingGate(down,named.Downside);
  const operationalCheck=hurdle?`Require firm demand for at least ${quantity(hurdle.pairs)} incremental pairs/year after reliability recovery, then rerun the stressed ranking.`:'Reprice or redesign. The moulding package cannot beat the stressed alternative within the tested loading range or current funding constraints.';
  return {finding:`${focus.p.name} has ${money(focus.npv)} NPV in ${state.s.name}, ${signed(focus.npv-base.econ[focus.p.id].npv)} vs Base. Its named Downside NPV is ${money(stressed.npv)}.`,
    driver:`${dominant.label} is the largest Base-to-Downside movement on the Base package (${signed(dominant.amount)}).`,
    decision:!b.ids.length||focus.npv<0?'Defer':stressed.npv<0?'Approve with conditions':'Monitor',
    owner:focus.p.owner,due:g?.due||'Next committee review',evidence:g?.evidence||focus.p.approval+' sign-off',
    verification:focus.p.id==='M'?operationalCheck:limit===null?'Reprice or redesign the proposal and rerun downside before the next vote.':limit>0?`Validate a demand-backed loading plan at or above ${pct(Math.ceil(limit*10)/10)} under the named Downside inputs. Refresh the allocation before releasing funds.`:'Confirm the evidence and refresh the model before funds release.',
    drill:link('Open investment assumptions and cash flows',1,focus.p.id)};
}
function printBrief() {
  const {currentBest:b,gate}=boardContext();
  const i=boardInsight();
  $('printbrief').innerHTML=`<p>MERIDIAN STEP FOOTWEAR · INVESTMENT COMMITTEE</p><h1>Capital decision brief</h1><p>${esc(state.s.name)} · ${esc(dateAt(start))} valuation · Synthetic programme</p>
  <h2>${b.ids.length?'Approve with conditions':'Defer capital approval'}</h2><p>${esc(names(b.ids))}</p>
  ${facts([['Capital request',money(b.capital)],['Budget headroom',money(b.head)],['Scenario NPV',money(b.npv)],['Named downside NPV',money(b.down)],['Condition',gate?.evidence||i.evidence],['Stress verification',i.verification]])}
  <h2>Closed FYTD to ${esc(op.input.as_of)}</h2><p>${quantity(op.now.orders)} net pairs ordered · ${quantity(op.now.good)} good pairs produced · ${quantity(op.now.backlog)} open pairs · ${pct(op.now.oee*100)} OEE.</p>
  <h2>Release gates and ownership</h2>${table(['Investment','Owner','Due','Condition'],b.ids.map(id=>{const g=nextGate(id);return [esc(project(id).name),esc(project(id).owner),esc(g?.due||'Committee review'),esc(g?.evidence||project(id).approval)];}))}
  <h2>Downside replacement</h2><p>${esc(names(down.best.ids))} · ${money(down.best.capital)} requested · ${money(down.best.npv)} NPV.</p>`;
}
function board() {
  const {currentBest:b,weakest,gate}=boardContext();
  const ready=b.ids.map(id=>Gates.filter(g=>g.id===id&&g.status==='Ready').length).reduce((a,x)=>a+x,0);
  const total=Gates.filter(g=>b.ids.includes(g.id)).length;
  const risk=base.best.npv-base.best.down;
  return `<section class="card hero"><div><small class="eyebrow">Board decision required</small><h2>${b.ids.length?'Approve with conditions':'Defer capital approval'}</h2><p>${esc(names(b.ids))}</p><p><strong>${money(b.capital)}</strong> requested under ${esc(state.s.name)}.</p></div><div class="details">
  <p><strong>Named downside NPV</strong> · ${money(b.down)}</p><p><strong>Release condition</strong> · ${esc(b.ids.length?(gate?.evidence||weakest.p.approval+' sign-off'):'Revisit funding and economics before reconsidering the package.')}</p><p>${esc(b.ids.length?weakest.p.owner+' · '+(gate?.due||'Committee review'):'Capital Committee · Next review')}</p></div></section>
  ${kpis([['Recommended commitment',money(b.capital)],['Budget headroom',money(b.head)],['Scenario NPV',money(b.npv),cls(b.npv)],['Named downside NPV',money(b.down),cls(b.down)],['Release evidence ready',ready+' / '+total]])}
  ${periodEvidence()}<div class="grid2">${card('Base-to-downside value bridge',`<p class="muted">Fixed Base package · ${money(risk)} value at risk</p>`+bars(bridgeRows.map(x=>[x.label,x.amount]),'Labelled NPV bridge',signed)+`<p class="chart-note">Intermediate bars are changes in NPV in the displayed order. Endpoints are total NPVs. Values rounded to ₹ lakh.</p>`+
  `<details><summary>Reconciled cumulative NPV</summary>${table(['Bridge step','Change or endpoint','Cumulative NPV'],bridgeRows.map(x=>[esc(x.label),signed(x.amount),money(x.total)]))}</details>`)}
  ${card('Downside decision',`<h3>${esc(names(down.best.ids))}</h3><p>${money(down.best.capital)} capital · ${money(down.best.npv)} NPV under the named Downside.</p><p class="muted">Package recommendation reflects the full programme. Plant and FY filters apply to detail views.</p><div class="actions" style="margin-top:12px">${button('Compare alternatives','go','3|')}${button('Print one-page board brief','print','','primary')}</div>`)}</div>
  ${actionPanel(boardInsight())}`;
}
function annual(e) {
  const columns=['capexCash','revenue','inputs','savings','opex','depreciation','tax','wcChange','terminal','cash','pv'];
  const totals={};
  for(const row of e.rows) {
    const y=totals[row.fy]??=Object.fromEntries(columns.map(k=>[k,0]));
    for(const k of columns) y[k]+=row[k];
    y.cumulative=row.cumulative;
  }
  return Object.entries(totals).filter(([y])=>state.period==='all'||y===state.period)
    .map(([y,r])=>[y,...columns.map(k=>`<span class="number">${money(r[k])}</span>`),money(r.cumulative)]);
}
function register() {
  const b=current.best, p=chosen();
  const rows=visible().slice().sort((a,b)=>current.econ[b.id].npv-current.econ[a.id].npv).map(p=>{
    const e=current.econ[p.id];
    return [link(p.name,1,p.id),money(e.capex),money(e.npv),e.irr.value===null?esc(e.irr.note):pct(e.irr.value*100),e.payback===null?'Not reached':fmt.format(e.payback/12)+' yr',dateAt(e.commission),money(down.econ[p.id].npv),badge(status(p.id)),esc(recommendation(p.id))];
  });
  if(!p) return card('Proposal register','<p>No investments for this plant.</p>')+actionPanel({...boardInsight(),finding:'The selected plant has no candidate investments. The programme comparison remains available.',drill:button('Clear plant filter','allplants')});
  const e=current.econ[p.id], g=nextGate(p.id);
  const bestWith=current.feasible.find(x=>x.ids.includes(p.id));
  const bestWithout=current.feasible.find(x=>!x.ids.includes(p.id));
  const packageDelta=bestWith&&bestWithout?signed(bestWith.npv-bestWithout.npv):'No feasible package with this project';
  const requirements=DATA.Constraints.filter(c=>c.id===p.id||c.other===p.id);
  const insight={finding:`Standalone NPV is ${money(e.npv)}, ${signed(e.npv-base.econ[p.id].npv)} vs Base. Best package with vs without this proposal: ${packageDelta}.`,
    driver:requirements.map(c=>c.description).join('. ')||p.risk,decision:e.npv<0||!bestWith?'Defer':b.ids.includes(p.id)?g?'Approve with conditions':'Approve':'Monitor',
    owner:p.owner,due:g?.due||'Next committee review',evidence:g?.evidence||p.approval+' sign-off',verification:`${breakText(p,state.s)}. Confirm the evidence and rerun the package before purchase order release.`,drill:link('Open decision record',5,p.id)};
  return card('Proposal register',table(['Investment','Capex','NPV','IRR','Discounted payback','Commission','Downside NPV','Workflow','Model advice'],rows))+
    card('Investment evidence',pick('project')+
    `<h3 style="margin-top:12px">${esc(p.name)}</h3>`+facts([['Owner and plant',p.owner+' · '+Plants.find(x=>x.id===p.plant).name],['Delivery risk',p.risk],['Required approvals',p.approval],['Shared crew slots',p.resource],['Dependencies and conflicts',requirements.map(x=>x.description).join('. ')||'No pairwise constraints'],['Portfolio contribution',packageDelta],['Operating measure',e.d.operational],['Reference physical target',e.d.target.toLocaleString('en-IN')+' '+e.d.unit],['Reference annual drivers',`Revenue ${money(e.d.revenue)} · inputs ${money(e.d.input)} · energy ${money(e.d.energy)} · scrap ${money(e.d.scrap)} · cash labour ${money(e.d.labour)} · other ${money(e.d.other)} · fixed opex ${money(e.d.opex)}`],['Working capital / disposal',money(-e.rows.find(r=>r.serial===e.commission).wcChange)+' / '+money(e.d.terminal)],['Payback convention','Sustained discounted recovery within forecast']])+
    table(['Scheduled payment','Amount'],e.schedule.map(x=>[dateAt(x.serial),money(x.amount)]))+
    `<h3 style="margin-top:12px">Approval evidence</h3>`+table(['Gate','Due','Status','Evidence'],gateList(p.id).map(x=>[esc(x.gate),esc(x.due),badge(x.status,x.status==='Open'),esc(x.evidence)])))+
    (['M','R'].includes(p.id)?operatingEvidence():'')+card('Annual cash flows',table(['Financial year','Capex out','Revenue','Inputs','Cash savings','Opex','Depreciation','Tax','WC movement','Terminal net','Net cash','PV','Cumulative cash'],annual(e),'Annual cash flows in INR lakh'))+actionPanel(insight);
}
function scenario() {
  const s=state.s, b=current.best, anchor=chosen()||boardContext().focus.p;
  const sensitivity=[0,25,50,75,100,125,150].map(u=>[u+'% of reference',economics(anchor,{...s,util:u},false).npv]);
  const fields=Object.entries(labels).map(([k,v])=>{const [min,max,step]=bounds[k];return `<label>${v}<input type="number" name="${k}" value="${k==='budget'?s[k]/100000:s[k]}" min="${min}" max="${max}" step="${step}" required></label>`;}).join('');
  const added=b.ids.filter(id=>!base.best.ids.includes(id)), removed=base.best.ids.filter(id=>!b.ids.includes(id));
  const board=boardInsight();
  const effect=bridge([anchor.id],s).slice(1,-1).sort((a,b)=>Math.abs(b.amount)-Math.abs(a.amount))[0];
  return card('Driver controls',`<form id="assumptions"><div class="inputs">${fields}</div><button class="primary">Apply custom assumptions</button></form>`)+
    card('Base vs current allocation',table(['Metric','Base',esc(s.name)],[
      ['Recommended package',esc(names(base.best.ids)),esc(names(b.ids))],['Capital',money(base.best.capital),money(b.capital)],
      ['Headroom',money(base.best.head),money(b.head)],['NPV',money(base.best.npv),money(b.npv)],['Named downside NPV',money(base.best.down),money(b.down)],
      ['Entered / exited','Reference',`Entered: ${esc(added.length?names(added):'None')}<br>Exited: ${esc(removed.length?names(removed):'None')}`]]))+
    card('Utilisation sensitivity',pick('sensitivity')+`<p><strong>${esc(anchor.name)}</strong> · ${esc(breakText(anchor,s))}</p>`+bars(sensitivity,'Standalone NPV by utilisation, in INR lakh')+`<p class="chart-note">Each bar varies utilisation alone. The threshold tests standalone NPV and leaves all other inputs fixed.</p>`)+
    actionPanel({...board,finding:`Package NPV changed ${signed(b.npv-base.best.npv)} vs Base. ${anchor.name} at ${pct(s.util)} utilisation: ${money(current.econ[anchor.id].npv)} standalone NPV.`,
    driver:Math.abs(effect.amount)>.01?`${effect.label} drives the largest standalone change against Base (${signed(effect.amount)}) in the ordered bridge.`:'Current model inputs leave standalone NPV at its Base level. Utilisation sensitivity varies revenue, variable input volumes and working capital.',
    decision:current.econ[anchor.id].npv<0?'Defer':b.ids.includes(anchor.id)?'Approve with conditions':'Investigate',owner:anchor.owner,due:nextGate(anchor.id)?.due||'Next committee review',
    evidence:nextGate(anchor.id)?.evidence||anchor.approval,verification:`Verify the driver inputs before the next vote. ${breakText(anchor,s)}.`,drill:link('Open cash-flow evidence',1,anchor.id)});
}
function allocation() {
  const {best:b,runner,safer,feasible,combinations}=current;
  const prior=combinations.find(x=>x.ids.join()===base.best.ids.join());
  const alternatives=[['Recommended',b],['Runner-up',runner],['Higher downside NPV',safer]].filter(([,x])=>x);
  const packageRow=x=>[esc(names(x.ids)),money(x.capital),money(x.head),money(x.npv),money(x.down),`${x.slots}/${policy.resourceLimit}`,esc(x.binding.join(' · ')||'None')];
  const headers=['Package','Capital','Headroom','NPV','Downside NPV','Crew slots','Binding rules'];
  const outside=visible().filter(p=>!b.ids.includes(p.id)).map(p=>{
    const e=current.econ[p.id], candidates=combinations.filter(x=>x.ids.includes(p.id));
    const bestWith=feasible.find(x=>x.ids.includes(p.id));
    const combined=candidates.find(x=>x.ids.length===b.ids.length+1&&b.ids.every(id=>x.ids.includes(id)));
    return [link(p.name,1,p.id),money(e.npv),esc(e.npv<0?'Negative standalone economics':'Positive or neutral standalone economics'),esc(combined?.violations.join(' · ')||'None on simple add'),bestWith?`${esc(names(bestWith.ids))} · ${signed(bestWith.npv-b.npv)} vs leader`:'No feasible package with this project'];
  });
  const focus=prior.head<0?prior:b;
  const excess=Math.max(0,-prior.head);
  const f=boardInsight();
  const from=chosen();
  const quoteProject=prior.ids.includes(from?.id)?from:project(prior.ids[0]);
  const quote=quoteProject?state.s.budget-(prior.capital-current.econ[quoteProject.id].capex):0;
  return kpis([['Combinations tested',String(combinations.length)],['Feasible incl. no investment',String(feasible.length)],['Current capital',money(b.capital)],['Base package funding shortfall',money(excess),cls(-excess)]])+
    card('Feasible alternatives',table(['Role',...headers],alternatives.map(([k,x])=>[badge(k),...packageRow(x)]))+`<p class="chart-note">${safer?'A higher downside NPV alternative is selected from funded, non-empty packages.':'No funded, non-empty alternative has higher named downside NPV.'}</p>`)+
    card('Why proposals are outside the package',table(['Investment','Standalone NPV','Economics','If added to recommendation','Best feasible package with investment'],outside))+
    card('All package combinations',`<details><summary>Open feasible ranking and infeasible combinations</summary>${table(['Rank',...headers,'Feasibility'],[...feasible,...combinations.filter(x=>x.violations.length)].map((x,i)=>[i<feasible.length?i+1:'—',...packageRow(x),esc(x.violations.join(' · ')||'Feasible')]))}</details>`)+
    actionPanel({...f,finding:excess?`Base package requires ${money(prior.capital)} and exceeds current funding by ${money(excess)}. Best feasible replacement: ${names(b.ids)}.`:`Recommended scenario NPV is ${money(b.npv)}, ${signed(b.npv-base.best.npv)} vs Base. Funding headroom is ${money(b.head)}.`,
      driver:focus.violations.join(' · ')||b.binding.join(' · ')||'NPV ranking within available funding',decision:excess?'Investigate':b.ids.length?'Approve with conditions':'Defer',
      owner:excess?'Procurement · '+quoteProject?.owner:(project(b.ids[0])?.owner||'Capital Committee'),due:nextGate(excess?quoteProject?.id:b.ids[0])?.due||'Next committee review',
      evidence:excess?'Firm installed-price quote for '+quoteProject?.name:nextGate(b.ids[0])?.evidence||'Updated funding and evidence pack',
      verification:excess?(quote<0?'Other commitments alone exceed budget. Reallocate before the vote.':`Maximum all-in quote for ${quoteProject.name}: ${money(quote)} with other Base-package commitments held fixed. Recheck NPV and constraints before the vote.`):'Validate the controlling rule and rerank all feasible packages before release.',
      drill:link('Inspect proposal economics',1,excess?quoteProject?.id:b.ids[0])});
}
function readiness() {
  const p=chosen(), targets=Plants.filter(x=>state.plant==='all'||x.id===state.plant);
  const cards=targets.map(plant=>{
    const list=Projects.filter(p=>p.plant===plant.id);
    const selected=list.filter(p=>current.best.ids.includes(p.id));
    const amount=selected.reduce((sum,p)=>sum+current.econ[p.id].capex,0);
    return card(plant.name,`<p><strong>${money(amount)}</strong> recommended commitment</p><p class="muted">${esc(plant.lead)} · ${esc(plant.location)}</p><ul class="plainlist">${list.map(p=>`<li>${link(p.name,4,p.id)}<br><small>${dateAt(current.econ[p.id].commission)} · ${esc(nextGate(p.id)?.gate||'Gates ready')}${selected.includes(p)?' · Selected':''}</small></li>`).join('')}</ul>`);
  });
  const timing={};
  for(const id of current.best.ids.filter(id=>visible().some(p=>p.id===id))) {
    for(const x of current.econ[id].schedule) timing[fy(x.serial)]=(timing[fy(x.serial)]||0)+x.amount;
  }
  const rows=Object.entries(timing).sort().filter(([y])=>state.period==='all'||y===state.period);
  const g=p&&nextGate(p.id);
  const slots=visible().filter(x=>current.best.ids.includes(x.id)).reduce((sum,x)=>sum+x.resource,0);
  const evidence=p?card('Readiness drill-through',pick('readiness-project')+facts([['Earliest unmet gate',g?.gate||'All gates ready'],['Commissioning',dateAt(current.econ[p.id].commission)],['Schedule risk',p.risk],['Required approvals',p.approval],['Crew requirement',p.resource+' slots']])+table(['Gate','Deadline','Readiness','Required evidence'],gateList(p.id).map(g=>[esc(g.gate),g.due,badge(g.status,g.status==='Open'),esc(g.evidence)]))):'';
  const insight=p?{finding:`${p.name} is scheduled for ${dateAt(current.econ[p.id].commission)}, ${state.s.delay} month(s) later than Base. The selection in this plant view uses ${slots} Engineering slot(s).`,
    driver:g?g.gate+` is the earliest open gate. Programme crew load is ${current.best.slots}/${policy.resourceLimit}.`:'All workbook gates are ready. Review schedule risk before release.',
    decision:g?'Approve with conditions':'Monitor',owner:p.owner,due:g?.due||'Next committee review',evidence:g?.evidence||p.approval+' sign-off',verification:'Obtain sign-off before releasing funds and reconfirm the commissioning window at the next gate review.',drill:link('Open approval workflow',5,p.id)}:{...boardInsight(),finding:'No candidate investment for the selected plant.',drill:button('Clear plant filter','allplants')};
  return `<div class="plantcards">${cards.join('')}</div>`+
    card('Programme resource and payment timing',`<p>${current.best.slots} / ${policy.resourceLimit} shared Engineering crew slots used programme-wide. ${esc(current.best.binding.join(' · ')||'Capacity available')}.</p>`+
    table(['Financial year','Scheduled capex cash'],rows.map(([y,v])=>[y,money(v)])))+evidence+actionPanel(insight);
}
function decisions() {
  const p=chosen();
  if(!p) return card('Investment decision','<p>No investments for this plant.</p>')+actionPanel({...boardInsight(),finding:'The selected plant has no candidate decisions.',drill:button('Clear plant filter','allplants')});
  const e=current.econ[p.id], g=nextGate(p.id), latest=last(p.id), stage=status(p.id), allowed=transitions[stage];
  const form=allowed.length?`<form id="decision"><div class="inputs"><label>Move to<select name="status">${options(allowed.map(x=>[x,x]),allowed[0])}</select></label>
  <label>Approved amount (INR)<input name="amount" type="number" min="0" step="1" value="${latest?.amount||e.capex}" required></label>
  <label>Owner<input name="owner" value="${esc(latest?.owner||p.owner)}" required></label><label>Due date<input type="date" name="due" value="${esc(latest?.due||g?.due||'2026-12-15')}" required></label>
  <label class="wide">Reviewer note / reason<textarea name="note" rows="2"></textarea></label>
  <label class="wide">Approval condition<input name="condition" value="${esc(latest?.condition||g?.evidence||'')}"></label>
  <label>Evidence reference<input name="evidence" value="${esc(latest?.evidence||'')}"></label><label>Verification reference<input name="verification" placeholder="Required to satisfy condition"></label>
  </div><button class="primary">Record decision</button></form>`:'<p>This decision is final in the demo workflow. Review its original basis below.</p>';
  return card('Investment decision',pick('decision-project')+facts([['Stage',stage],['Scenario captured on save',state.s.name],['Model capital estimate',money(e.capex)],['Approval basis',p.approval]])+form)+
    card('Event history',`<div class="actions" style="margin-bottom:10px">${button('Export decisions JSON','backup')}${button('Import decisions JSON','restore')}</div>`+
    table(['Recorded','Stage','Owner / due','Approved amount','Note / condition / evidence','Immutable scenario basis'],history(p.id).slice().reverse().map(x=>[
      esc(x.at.slice(0,16).replace('T',' ')+' UTC'),badge(x.status),esc(x.owner+' · '+x.due),money(x.amount),[x.note,x.condition,x.evidence,x.verification].filter(Boolean).map(esc).join('<br>'),
      `<details><summary>${esc(x.scenario.name)} · NPV ${money(x.metrics.npv)}</summary>${facts([['Capex / downside NPV',money(x.metrics.capex)+' / '+money(x.metrics.down)],['IRR / discounted payback',x.metrics.irr===null?'IRR unavailable':pct(x.metrics.irr*100)+(x.metrics.payback===null?' / Not reached':' / '+fmt.format(x.metrics.payback/12)+' yr')],['Package',names(x.metrics.package)],...Object.entries(labels).map(([k,v])=>[v,k==='budget'?money(x.scenario[k]):x.scenario[k]])])}</details>`]))+
      '<p class="chart-note">JSON import replaces the local history after validation. Export the current history first if you need a copy.</p>')+
    actionPanel({finding:`${p.name} is ${stage.toLowerCase()}. Current NPV is ${money(e.npv)}, ${signed(e.npv-(latest?.metrics.npv??base.econ[p.id].npv))} vs ${latest?'last recorded basis':'Base'}.`,
    driver:latest&&latest.scenario.name!==state.s.name?`Recorded basis is ${latest.scenario.name}. Current scenario is ${state.s.name}.`:g?.gate||'Committee review',decision:stage==='Approved with conditions'?'Investigate':stage==='Deferred'||stage==='Rejected'||e.npv<0?'Defer':stage==='Approved'?'Monitor':'Approve with conditions',
    owner:latest?.owner||p.owner,due:latest?.due||g?.due||'Next committee review',evidence:latest?.condition||g?.evidence||p.approval,verification:'Record the verification reference and review it before moving a conditional approval to Approved.',drill:link('Review delivery gates',4,p.id)});
}
function benefits() {
  const filtered=Pilots.filter(p=>state.plant==='all'||p.plant===state.plant);
  const p=filtered.find(p=>p.id===state.pilot)||filtered[0];
  if(!p) return card('Pilot scorecard','<p>No commissioned pilots for this plant.</p>')+actionPanel({...boardInsight(),finding:'Historical pilot data is unavailable for the selected plant.',driver:'No commissioned pilot appears in the source workbook for this plant.',decision:'Monitor',drill:button('Clear plant filter','allplants')});
  const records=Actuals.filter(x=>x.id===p.id&&(state.period==='all'||fy(month(x.month))===state.period)).sort((a,b)=>a.month.localeCompare(b.month));
  const totals=Object.fromEntries(['actual','forecast','base','driverQty'].map(k=>[k,records.reduce((sum,x)=>sum+x[k],0)]));
  const attainment=totals.base?totals.actual/totals.base:null;
  const below=attainment!==null&&attainment<policy.threshold;
  const next=records.length?dateAt(month(records.at(-1).month)+1).slice(0,7)+' close':'Next verified close';
  return card('Commissioned pilot',`<label>Historical pilot<select id="pilot">${options(filtered.map(x=>[x.id,x.name]),p.id)}</select></label>`+
    facts([['Measure',p.driver],['Owner',p.owner],['Approved / actual commissioning',p.planned+' / '+p.actual],['Slippage',(month(p.actual)-month(p.planned))+' months'],['Capex variance',signed(p.spend-p.budget)],['Cash savings control threshold',pct(policy.threshold*100)]]))+
    kpis([['Approved cash baseline',money(totals.base)],['Latest cash forecast',money(totals.forecast)],['Realised cash savings',money(totals.actual)],['Annualised cash run rate',totals.base&&records.length?money(totals.actual*12/records.length):'Not applicable'],['Physical benefit',totals.driverQty.toLocaleString('en-IN')+' '+p.unit]])+
    card('Verified monthly results',bars([['Approved baseline',totals.base],['Latest forecast',totals.forecast],['Realised',totals.actual]],'Pilot cash benefits')+
      '<p class="chart-note">Run rate scales observed monthly cash savings to 12 months. Seasonality is not modelled. Physical capacity released is tracked separately.</p>'+
      table(['Month','Approved cash','Forecast cash','Actual cash','Physical actual'],records.map(x=>[x.month.slice(0,7),money(x.base),money(x.forecast),money(x.actual),x.driverQty.toLocaleString('en-IN')+' '+esc(p.unit)])))+
    actionPanel({finding:!records.length?'No verified actuals in this FY.':attainment===null?`${totals.driverQty} ${p.unit} realised. Approved cash baseline is zero.`:`Realised ${money(totals.actual)}, ${signed(totals.actual-totals.base)} vs approved baseline and ${signed(totals.actual-totals.forecast)} vs forecast.`,
    driver:below?`Actual cash attainment of ${pct(attainment*100)} is below the ${pct(policy.threshold*100)} threshold. Metering, tariff or generation variance is a hypothesis for reconciliation.`:p.driver,
    decision:below?'Investigate':'Monitor',owner:p.owner,due:next,evidence:below?'Signed meter-to-invoice reconciliation and revised generation forecast':records.length?'Verified monthly logs and signed finance check':'Verified month-end pilot extracts',
    verification:below?`Reassess at the next verified billing cycle. Require at least ${pct(policy.threshold*100)} of approved savings or document a revised corrective plan.`:'Confirm physical and cash outcome evidence at the next verified close.',drill:link('Review related plant and delivery gates',4,Projects.find(x=>x.plant===p.plant)?.id)});
}
const subtitles=[
  'Decide which investment package to fund and what evidence to require before release.',
  'Compare standalone returns, package contribution and investment evidence.',
  'Change the commercial assumptions and review the effect on the funding decision.',
  'Rank every feasible package under funding, delivery and project constraints.',
  'Review plant readiness, installation capacity and the timing of capex cash.',
  'Record the committee’s decision and preserve the scenario used at each step.',
  'Compare approved benefits with verified cash savings and operational results.'
];
$('period').textContent=`Forecast ${fy(start)} to ${fy(start+policy.horizon)} · INR lakh`;
function render() {
  current=evaluate(state.s);
  $('navigation').innerHTML=pages.map((p,i)=>`<button data-action="go" data-id="${i}|" ${state.page===i?'aria-current="page"':''}><span aria-hidden="true" class="nav-icon">${icons[i]}</span>${esc(p)}</button>`).join('');
  const periods=[...new Set([...current.econ[Projects[0].id].rows.map(x=>x.fy),...Actuals.map(x=>fy(month(x.month)))])];
  const scenarios=[...Object.keys(named),'Custom'].map(x=>[x,x]);
  $('controls').innerHTML=`<label>Scenario<select id="scenario">${options(scenarios,state.s.name)}</select></label>
  <label>Budget (₹ lakh)<input id="budget" required type="number" min="0" max="10000" step=".00001" value="${state.s.budget/100000}"></label>
  <label>Plant<select id="plant">${options([['all','All plants'],...Plants.map(p=>[p.id,p.name])],state.plant)}</select></label>
  <label>Reporting year<select id="period-filter">${options([['all','All financial years'],...periods.map(x=>[x,x])],state.period)}</select></label>${button('Reset filters and scenario','reset')}`;
  $('content').innerHTML=`<div class="pagehead"><h1 tabindex="-1">${esc(pages[state.page])}</h1><p>${esc(subtitles[state.page])}</p></div>`+[board,register,scenario,allocation,readiness,decisions,benefits][state.page]();
  printBrief();
}
function feedback(message='') { $('feedback').textContent=message||storageWarning; }
function go(page,id,anchor) {
  state.page=Number(page);
  if(project(id)) {
    state.id=id;
    if(state.plant!=='all'&&project(id).plant!==state.plant) state.plant=project(id).plant;
  }
  render();
  window.scrollTo(0,0);
  document.querySelector('h1').focus({preventScroll:true});
  document.querySelector('[aria-current=page]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  if(anchor&&$(anchor)) {
    $(anchor).scrollIntoView({block:'start'});
    $(anchor).focus({preventScroll:true});
  }
}
function download(filename,data) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a=document.createElement('a');
  a.href=url;
  a.download=filename;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function persist(events) {
  journal=events;
  try {localStorage.setItem(STORAGE,JSON.stringify({schema:1,events}));}
  catch {storageWarning='Decision history is only available in this session. Export JSON to retain it.';}
}
function readBackup(raw) {
  if(raw?.schema!==1||!Array.isArray(raw.events)||raw.events.length>10000) throw Error('Unsupported decision backup.');
  const stages={};
  const isText=x=>typeof x==='string'&&x.length<=10000;
  const isDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
  const isMoney=x=>Number.isFinite(x)&&x>=0;
  for(const e of raw.events) {
    const prior=stages[e?.id], prev=prior?.status||'Proposed';
    const s=e?.scenario, m=e?.metrics;
    const valid=project(e?.id)&&transitions[prev]?.includes(e.status)&&
      ['at','owner','due','condition','evidence','verification','note'].every(k=>isText(e[k]))&&
      Number.isFinite(Date.parse(e.at))&&isDate(e.due)&&e.owner.trim()&&isMoney(e.amount)&&
      s&&[...Object.keys(named),'Custom'].includes(s.name)&&Object.entries(bounds).every(([k,[min,max]])=>Number.isFinite(s[k])&&s[k]>=min&&s[k]<=(k==='budget'?max*100000:max)&&(k!=='delay'||Number.isInteger(s[k])))&&
      m&&isMoney(m.capex)&&['npv','down'].every(k=>Number.isFinite(m[k]))&&
      (m.irr===null||Number.isFinite(m.irr))&&(m.payback===null||isMoney(m.payback))&&Array.isArray(m.package)&&m.package.every(id=>project(id));
    if(!valid) throw Error('Invalid decision event or scenario.');
    if(['Approved','Approved with conditions'].includes(e.status)&&e.amount<=0) throw Error('Enter a positive approved amount.');
    if(['Deferred','Rejected'].includes(e.status)&&!e.note.trim()) throw Error('Enter a reviewer reason for a deferred or rejected decision.');
    if(e.status==='Approved with conditions'&&(!e.condition.trim()||!e.evidence.trim())) throw Error('Enter an approval condition and evidence reference.');
    if(prev==='Approved with conditions'&&e.status==='Approved'&&(!e.verification.trim()||e.condition!==prior.condition)) throw Error('Enter a documented verification reference for the original condition.');
    stages[e.id]=e;
  }
  return raw.events;
}
document.addEventListener('click',event=>{
  const b=event.target.closest('[data-action]');
  if(!b) return;
  feedback();
  switch(b.dataset.action) {
    case 'go': go(...b.dataset.id.split('|')); break;
    case 'allplants': state.plant='all';render();break;
    case 'demo': Object.assign(state,{s:{...named.Base},id:Projects[0].id,plant:'all',period:'all',pilot:Pilots[0].id});go(0);feedback('Base boardroom scenario loaded. Select Downside to test the six-month delay and lower utilisation.');break;
    case 'reset': Object.assign(state,{s:{...named.Base},id:Projects[0].id,plant:'all',period:'all',pilot:Pilots[0].id});render();feedback('Scenario and filters reset.');break;
    case 'print': window.print();break;
    case 'export': download('CapexLens_model_INR.json',{currency:'INR',scenario:state.s,comparison:current,operatingEvidence:{asOf:op.input.as_of,currentFYTD:op.now,priorFYTD:op.then,history:op.history,forward:op.forward,quotes:op.quotes},base:base.best,namedDownside:down.best,bridge:bridgeRows,filters:{plant:state.plant,period:state.period}});break;
    case 'backup': download('CapexLens_decisions.json',{schema:1,events:journal});break;
    case 'restore': $('import').click();break;
  }
});
document.addEventListener('change',async event=>{
  const {id,value}=event.target;
  switch(id) {
    case 'scenario': state.s=value==='Custom'?{...state.s,name:value}:{...named[value]};break;
    case 'budget':
      if(!value||!event.target.checkValidity()) {event.target.reportValidity();return;}
      state.s={...state.s,name:'Custom',budget:Math.round(Number(value)*100000)};break;
    case 'plant': state.plant=value;break;
    case 'period-filter': state.period=value;break;
    case 'project': case 'sensitivity': case 'readiness-project': case 'decision-project': state.id=value;break;
    case 'pilot': state.pilot=value;break;
    case 'import':
      try {
        const file=event.target.files[0];
        if(!file) return;
        if(file.size>5e6) throw Error('Backup exceeds 5 MB.');
        const events=readBackup(JSON.parse(await file.text()));
        persist(events);
        feedback(`Imported ${events.length} decision event(s). ${storageWarning}`.trim());
      } catch(error) {feedback('Import failed. '+error.message);}
      event.target.value='';break;
    default: return;
  }
  render();
  $(id)?.focus({preventScroll:true});
});
document.addEventListener('submit',event=>{
  event.preventDefault();
  const fields=Object.fromEntries(new FormData(event.target));
  if(event.target.id==='assumptions') {
    state.s={name:'Custom',...Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,k==='budget'?Math.round(Number(v)*100000):Number(v)]))};
    render();
    feedback('Custom assumptions applied across all workspaces.');
  }
  if(event.target.id==='decision') {
    const p=chosen(), e=current.econ[p.id], prior=last(p.id), prev=status(p.id);
    const input=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.trim()]));
    const approved=['Approved','Approved with conditions'].includes(input.status);
    const entry={...input,id:p.id,amount:approved?Number(input.amount):0,at:new Date().toISOString(),scenario:{...state.s},
      condition:prev==='Approved with conditions'&&input.status==='Approved'?prior.condition:input.condition,
      metrics:{npv:e.npv,capex:e.capex,down:down.econ[p.id].npv,irr:e.irr.value,payback:e.payback,package:[...current.best.ids]}};
    try {
      if(approved&&entry.amount<=0) throw Error('Enter a positive approved amount.');
      persist(readBackup({schema:1,events:[...journal,entry]}));
      render();
      feedback(`${entry.status} recorded for ${p.name}. ${storageWarning}`.trim());
    } catch(error) {feedback(error.message);}
  }
});
render();
feedback();
