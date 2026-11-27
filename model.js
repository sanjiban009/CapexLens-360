'use strict';
globalThis.Model = (() => {
  const {Projects, Drivers, Payments, Policy:[policy], Constraints, Scenarios} = DATA;
  const named = Object.fromEntries(Scenarios.map(s => [s.name,s]));
  const month = date => (+date.slice(0,4)-1970)*12 + +date.slice(5,7)-1;
  const dateAt = serial => new Date(Date.UTC(1970,serial,1)).toISOString().slice(0,10);
  const start = month(policy.valuation);
  const fy = serial => {
    const year = 1970 + Math.floor((serial-3)/12);
    return `FY ${year}–${String(year+1).slice(-2)}`;
  };
  const npv = (flows,rate) => flows.reduce((v,c,t)=>v+c/(1+rate)**(t/12),0);
  function irr(flows) {
    const signs = flows.filter(Boolean).map(Math.sign);
    const changes = signs.slice(1).filter((s,i)=>s!==signs[i]).length;
    if (changes !== 1) return {value:null, note:changes>1?'Ambiguous cash-flow pattern':'No valid root'};
    let left=-0.999, right=1;
    while (Math.sign(npv(flows,left)) === Math.sign(npv(flows,right)) && right < 1e8) right=right*2+1;
    if (Math.sign(npv(flows,left))===Math.sign(npv(flows,right))) return {value:null,note:'No root in tested range'};
    const sign=Math.sign(npv(flows,left));
    for(let i=0;i<72;i++) {
      const mid=(left+right)/2;
      if(Math.sign(npv(flows,mid))===sign) left=mid;
      else right=mid;
    }
    return {value:(left+right)/2,note:''};
  }
  function economics(p,s,metrics=true) {
    const d=Drivers.find(x=>x.id===p.id);
    const capex=Math.round(p.capex*(1+s.overrun/100));
    const commission=month(p.commission)+s.delay;
    const payments=Payments.filter(x=>x.id===p.id).sort((a,b)=>a.date.localeCompare(b.date));
    let spent=0;
    const schedule=payments.map((x,i)=>{
      const final=i===payments.length-1;
      const amount=final?capex-spent:Math.round(capex*x.share);
      spent+=amount;
      return {serial:month(x.date)+(final?s.delay:0),amount};
    });
    const rate=s.rate/100;
    const capacity=p.id==='M'&&DATA['Case Inputs']?.[0];
    const maxLoading=capacity&&d.target>0?capacity.new_rate*capacity.new_hours*capacity.new_oee/d.target:Infinity;
    const util=Math.min(s.util/100,maxLoading), wc=d.wc*util;
    let cumulative=0, discounted=0, payback=null;
    const rows=Array.from({length:policy.horizon+1},(_,t)=>{
      const serial=start+t, active=serial>commission, commissioning=serial===commission;
      const capexCash=schedule.filter(x=>x.serial===serial).reduce((sum,x)=>sum+x.amount,0);
      const revenue=active?d.revenue*util/12:0;
      const inputs=active?d.input*util*s.input/1200:0;
      const savings=active?(d.energy*s.energy/100+d.scrap*s.scrap/100+d.labour+d.other)/12:0;
      const opex=active?d.opex/12:0;
      const depreciation=active&&serial<=commission+policy.depYears*12?capex/(policy.depYears*12):0;
      const operating=revenue-inputs+savings-opex;
      const tax=(operating-depreciation)*policy.tax;
      const terminal=t===policy.horizon&&serial>commission?d.terminal*(1-policy.tax):0;
      const wcChange=(commissioning?-wc:0)+(t===policy.horizon&&serial>=commission?wc:0);
      const cash=operating-tax+terminal+wcChange-capexCash;
      const pv=cash/(1+rate)**(t/12), prior=discounted;
      cumulative+=cash;
      discounted+=pv;
      if(prior<0&&discounted>=0) payback=t-1-prior/pv;
      if(discounted<0) payback=null;
      return {t,serial,fy:fy(serial),capexCash,revenue,inputs,savings,opex,depreciation,tax,terminal,wcChange,cash,pv,cumulative};
    });
    return {p,d,capex,commission,schedule,rows,npv:discounted,irr:metrics?irr(rows.map(r=>r.cash)):null,payback};
  }
  function evaluate(s) {
    const econ=Object.fromEntries(Projects.map(p=>[p.id,economics(p,s)]));
    const stress=Object.fromEntries(Projects.map(p=>[p.id,economics(p,named.Downside,false).npv]));
    const combinations=Array.from({length:2**Projects.length},(_,mask)=>{
      const ids=Projects.filter((_,i)=>mask&(1<<i)).map(p=>p.id);
      const sum=(fn)=>ids.reduce((v,id)=>v+fn(id),0);
      const capital=sum(id=>econ[id].capex), head=s.budget-capital, slots=sum(id=>econ[id].p.resource);
      const violations=[];
      if(head<0) violations.push('Budget exceeded');
      if(slots>policy.resourceLimit) violations.push('Shared Engineering capacity exceeded');
      Constraints.forEach(c=>{
        if(ids.includes(c.id)&&(c.type==='requires'?!ids.includes(c.other):ids.includes(c.other))) {
          violations.push(c.type==='requires'?`${c.id} requires ${c.other}`:`${c.id} and ${c.other} are mutually exclusive`);
        }
      });
      const binding=[head===0?'Budget at limit':'',slots===policy.resourceLimit?'Crew capacity at limit':'',
        ...Constraints.filter(c=>c.type==='requires'&&ids.includes(c.id)).map(c=>`${c.id} requires ${c.other}`)].filter(Boolean);
      return {ids,capital,head,slots,violations,binding,npv:sum(id=>econ[id].npv),down:sum(id=>stress[id])};
    });
    const feasible=combinations.filter(p=>!p.violations.length).sort((a,b)=>b.npv-a.npv||a.capital-b.capital);
    return {econ,combinations,feasible,best:feasible[0],runner:feasible[1],
      safer:feasible.filter(p=>p.ids.length&&p.down>feasible[0].down+0.01).sort((a,b)=>b.down-a.down||b.npv-a.npv)[0]};
  }
  function threshold(p,s,target=0) {
    const value=util=>economics(p,{...s,util},false).npv-target;
    if(value(0)>=0) return 0;
    if(value(150)<0) return null;
    let left=0,right=150;
    for(let i=0;i<36;i++) {
      const mid=(left+right)/2;
      if(value(mid)>=0) right=mid;
      else left=mid;
    }
    return right;
  }
  function bridge(ids, target=named.Downside) {
    let s={...named.Base};
    const total=()=>ids.reduce((v,id)=>v+economics(Projects.find(p=>p.id===id),s,false).npv,0);
    let prior=total();
    const result=[{label:'Base NPV',amount:prior,total:prior}];
    for(const [label,keys] of [['Utilisation',['util']],['Commissioning delay',['delay']],['Cost overrun',['overrun']],['Operating assumptions',['input','energy','scrap','rate']]]) {
      for(const k of keys) s[k]=target[k];
      const next=total();
      result.push({label,amount:next-prior,total:next});
      prior=next;
    }
    return [...result,{label:target.name+' NPV',amount:prior,total:prior}];
  }
  return {named,policy,month,dateAt,fy,start,npv,irr,economics,evaluate,threshold,bridge};
})();
