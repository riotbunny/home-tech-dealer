import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {choices,yearCents,showQuotes} from '../src/data/quoteMath.js';
import {PROVIDERS_CATALOG} from '../src/data/providersData.js';
import {POPULAR_COMPARISONS,resolveLocationRoute} from '../src/data/usCitiesData.js';
import middleware from '../middleware.js';

test('quote totals include promotion, fees and setup exactly once',()=>{
  const quote={monthly:'39.99',months:'6',later:'60',equipment:'5',setup:'20'};
  assert.equal(yearCents(quote),67994);
  assert.equal(yearCents({...quote,months:'12',later:''}),55988);
  for(const invalid of [{monthly:''},{months:'0'},{months:'13'},{setup:'-1'},{later:'4.999'},{equipment:'NaN'}])
    assert.equal(yearCents({...quote,...invalid}),null);
});

test('all catalog internet names are selectable and every published pair has one route',()=>{
  assert.deepEqual(Object.keys(choices).sort(),PROVIDERS_CATALOG.map(p=>p.id).filter(id=>id!=='directv').sort());
  const seen=new Set();
  for(const c of POPULAR_COMPARISONS){
    assert(choices[c.carrierA] && choices[c.carrierB]);
    const key=[c.carrierA,c.carrierB].sort().join('/');
    assert(!seen.has(key)); seen.add(key);
    const path='/compare/'+c.id;
    assert.equal(middleware(new Request('https://www.hometechdealer.com'+path,{headers:{'x-vercel-ip-country':'US'}})),undefined);
    assert(showQuotes(resolveLocationRoute(path)));
    const html = readFileSync('dist'+path+'/index.html','utf8');
    assert(html.includes('id="quote-cost"'));
    assert(html.includes('<a class="quote-button" href="#quote-cost">Compare first-year costs</a>'));
    assert(!html.includes('<h1>Find internet that fits your home and budget.</h1>'));
  }
  assert.equal(seen.size,16);
  assert(!showQuotes(resolveLocationRoute('/internet/local')));
});
