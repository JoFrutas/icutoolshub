import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {APPS} from './catalog.js';
test('seven unique clinical applications, explicit HTTPS destinations and existing icons',()=>{
  assert.equal(APPS.length,7);assert.equal(new Set(APPS.map(a=>a.key)).size,7);
  for (const app of APPS) {
    const url=new URL(app.url);assert.equal(url.protocol,'https:');assert.equal(url.hostname.endsWith('.vercel.app'),true);
    assert.ok(fs.existsSync(new URL('../public'+app.icon,import.meta.url)),app.icon);
  }
});

import { lookup, target } from './tasks.js'
test('the name, key and origin are bound to each other',()=>{
 const hosts={vent:'ventrx',hemo:'hemoassess',abg:'abgrx',dial:'dialysisrx',dose:'dose-rx',nutr:'nutri-rx',ecorx:'eco-rx'}
 assert.equal(new Set(APPS.map(a=>a.name)).size,7)
 for (const app of APPS) {
   for(const lang of ['pt','en','es']) {
     const out=new URL(target(app,lang))
     assert.equal(out.origin,'https://'+hosts[app.key]+'.vercel.app')
     assert.equal(out.searchParams.get('lang'),lang)
     assert.equal(target(app,'other','https://invalid.example/'),target(app,'pt'))
   }
 }
})
test('search tolerates accents and routes only to listed tasks',()=>{
 const copy={sub:'',desc:'',tags:[]}
 const dose=APPS.find(a=>a.key==='dose')
 assert.equal(lookup(dose,copy,'pt','POTÁSSIO')[0].href,'https://dose-rx.vercel.app/?lang=pt#/drug/potassium-chloride')
 assert.equal(lookup(dose,copy,'en','SOMETHING UNKNOWN'),null)
 assert.equal(new URL(target(APPS.find(a=>a.key==='hemo'),'es','compare')).searchParams.get('tab'),'compare')
})

import medicines from './medicines.json' with {type:'json'}
test('all monographs have direct routes exclusively inside DoseRx',()=>{
 const dose=APPS.find(a=>a.key==='dose')
 const echo=APPS.find(a=>a.key==='ecorx')
 assert.equal(new Set(medicines.map(r=>r[3])).size,553)
 for (const row of medicines){
   assert.match(row[3],/^#\/drug\/[a-z0-9-]+$/)
   assert.equal(new URL(target(dose,'pt',row[3])).hash,row[3])
   assert.equal(target(echo,'pt',row[3]),target(echo,'pt'))
 }
 for(const q of ['ceftalozano','ceftolozane','Zerbaxa','Ceftolozano + tazobactam','ceftolozano/tazobactam','ceftolazano']){
   const results=lookup(dose,{sub:'',desc:'',tags:[]},'en',q)
   assert.equal(new URL(results[0].href).hash,'#/drug/ceftolozano-tazobactam')
   assert.equal(results.length,1)
 }
})
