import React, {useState} from 'react';
import {choices, yearCents} from '../data/quoteMath.js';
import {POPULAR_COMPARISONS} from '../data/usCitiesData.js';
import './quoteCalculator.css';

const money = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const blank = id => ({id, monthly:'', months:'12', later:'', equipment:'0', setup:'0'});
const fields = [
  ['monthly','Starting monthly price ($)'], ['months','Months at that price (1–12)'],
  ['later','Monthly price after promotion ($)'], ['equipment','Extra monthly fees ($)'],
  ['setup','One-time costs ($)']
];

export function QuoteCalculator({route}) {
  const [plans,setPlans] = useState(()=>[blank(route.carrierA || ''),blank(route.carrierB || '')]);
  const change = (index,field,value) => setPlans(prev=>prev.map((p,i)=>
    i!==index ? p : field==='id' ? blank(value) : {...p,[field]:value}));
  const totals = plans.map(p=>p.id ? yearCents(p) : null);
  const diff = totals.includes(null) ? null : totals[0]-totals[1];
  const guide = POPULAR_COMPARISONS.find(c=>plans.some(p=>p.id===c.carrierA) && plans.some(p=>p.id===c.carrierB));
  return <section className="quote-box" id="quote-cost" aria-labelledby="quote-title">
    <h2 id="quote-title">Compare your first 12 months</h2>
    <p>Enter two quotes from your address search or bill. Names include older brands. Check availability separately. Changing a provider clears its prices.</p>
    <p>Include required extras only once. Use 12 months for a flat rate. Totals cover only the amounts entered.</p>
    <div className="quote-grid">
      {plans.map((plan,i)=><fieldset key={i}>
        <legend>Quote {i+1}</legend>
        <label>Provider<select value={plan.id} onChange={e=>change(i,'id',e.target.value)}>
          <option value="">Choose a provider</option>
          {Object.entries(choices).map(([id,name])=><option key={id} value={id} disabled={plans[1-i].id===id}>{name}</option>)}
        </select></label>
        {fields.map(([field,label])=>field==='later' && plan.months==='12' ? null :
          <label key={field}>{label}<input type="text" inputMode={field==='months'?'numeric':'decimal'} value={plan[field]}
            disabled={!plan.id} onChange={e=>change(i,field,e.target.value)} /></label>)}
        <strong>Year one · {totals[i]===null ? '—' : money.format(totals[i]/100)}</strong>
      </fieldset>)}
    </div>
    <p role="status">{diff===null ? 'Choose two providers and fill in all amounts using positive numbers or zero, with up to two decimal places. Enter months as a whole number.' :
      diff===0 ? 'Both quotes cost the same in year one.' :
      choices[plans[diff<0?0:1].id] + ' costs ' + money.format(Math.abs(diff)/100) + ' less in year one.'}</p>
    {guide && guide.id!==route.compData?.id && <a href={'/compare/'+guide.id}>Read the {guide.nameA} vs {guide.nameB} guide</a>}
    <details><summary>Browse all internet comparisons</summary>
      {POPULAR_COMPARISONS.map(c=><a key={c.id} href={'/compare/'+c.id}>{c.nameA} vs {c.nameB}</a>)}
    </details>
  </section>;
}
