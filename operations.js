'use strict';
globalThis.Operations = (() => {
  const history=DATA['Line Actuals'];
  const forecast=DATA['Demand Plan'];
  const [input]=DATA['Case Inputs'];
  const quotes=DATA['Vendor Quotes'];
  const total=(rows,field)=>rows.reduce((n,r)=>n+r[field],0);
  const recent=history.slice(-12);
  const planned=total(recent,'planned_h'), breakdown=total(recent,'breakdown_h');
  const run=planned-breakdown-total(recent,'changeover_h');
  const goodPerHour=(total(recent,'gross_pairs')-total(recent,'reject_pairs'))/run;
  const futureHours=total(forecast,'planned_h');
  const capacity=input.new_rate*input.new_hours*input.new_oee;
  const forward=forecast.map(r=>{
    const expected=r.booked_pairs+r.pipeline_pairs*r.pipeline_weight;
    const current=r.planned_h*run/planned*goodPerHour;
    const after=r.planned_h*(run+breakdown*input.recovery)/planned*goodPerHour;
    const installed=capacity*r.planned_h/futureHours;
    return {...r,expected,current,after,installed,bookedGap:Math.max(0,r.booked_pairs-after),
      expectedGap:Math.max(0,expected-after),pairs:Math.round(Math.min(installed,Math.max(0,expected-after)))};
  });
  const summary=Object.fromEntries(['booked_pairs','expected','current','after','bookedGap','expectedGap','pairs'].map(k=>[k,total(forward,k)]));
  const end=input.as_of.slice(0,7)+'-01';
  const fiscalStart=stamp=>+stamp.slice(5,7)>=4?+stamp.slice(0,4):+stamp.slice(0,4)-1;
  const startYear=fiscalStart(end);
  const inPeriod=(a,b)=>history.filter(r=>r.month>=a&&r.month<=b);
  function score(rows) {
    if(!rows.length) return null;
    const last=rows.at(-1), gross=total(rows,'gross_pairs'), good=gross-total(rows,'reject_pairs');
    const scheduled=rows.reduce((n,r)=>n+r.planned_h*r.ideal_pairs_h,0);
    const downtime=total(rows,'breakdown_h');
    return {
      orders:total(rows,'new_orders')-total(rows,'cancelled_pairs'),good,ship:total(rows,'ship_pairs'),
      downtime, scrap:gross?1-good/gross:0,oee:scheduled?good/scheduled:0,
      maintenance:total(rows,'maintenance_inr'),overtime:total(rows,'ot_paid_inr'),
      backlog:last.open_pairs+last.new_orders-last.cancelled_pairs-last.ship_pairs
    };
  }
  const ytd=inPeriod(startYear+'-04-01',end);
  const prior=inPeriod((startYear-1)+'-04-01',(Number(end.slice(0,4))-1)+end.slice(4));
  return {history,input,quotes,forward,summary,capacity,breakdown,ytd,prior,now:score(ytd),then:score(prior),score};
})();
