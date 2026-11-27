import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code = readFileSync(new URL('../site/assets/analytics.js',import.meta.url),'utf8');
function setup(choice=null,spa=true,host='raultovar82.github.io') {
  const nodes=[], scripts=[], saved = new Map();
  if(choice) saved.set('vcfstack.analytics-consent.v1',JSON.stringify({choice,at:Date.now()}));
  const footer={appendChild:e=>nodes.push(e)};
  const create = tag=>({tag,dataset:{},handlers:{},className:'',setAttribute(){},addEventListener(n,fn){this.handlers[n]=fn;},remove(){const i=nodes.indexOf(this);if(i>=0)nodes.splice(i,1);},querySelectorAll(){return ['declined','accepted'].map(choice=>({dataset:{consent:choice},addEventListener:(n,fn)=>{this.handlers[choice]=fn;}}));}});
  const location={hostname:host,pathname:'/vcf-vvf/',hash:'#/inicio',search:'?utm_source=linkedin&token=secret',get href(){return 'https://'+this.hostname+this.pathname+this.search+this.hash;},reload(){}};
  const document={currentScript:{hasAttribute:()=>spa},readyState:'complete',title:'Inicio · VCFSTACK',cookie:'',referrer:'https://www.linkedin.com/feed/?secret=hidden',head:{appendChild:e=>scripts.push(e)},body:{appendChild:e=>nodes.push(e)},createElement:create,querySelector:s=>s==='#analytics-consent'?nodes.find(n=>n.id==='analytics-consent'):footer};
  const ctx={document,location,localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},URL,URLSearchParams,Date};ctx.window=ctx;vm.runInNewContext(code,ctx);
  const events=()=>ctx.dataLayer.filter(a=>a[0]==='event'&&a[1]==='page_view');
  return {ctx,nodes,scripts,events,location};
}
test('no consent means no Google script or page events',()=>{const s=setup();s.ctx.vcfAnalytics.page();assert.equal(s.scripts.length,0);assert.equal(s.events().length,0);assert.ok(s.nodes.some(n=>n.id==='analytics-consent'));});
test('accepted SPA records each distinct route once and removes arbitrary query data',()=>{const s=setup('accepted');s.ctx.vcfAnalytics.page();s.ctx.vcfAnalytics.page();assert.equal(s.scripts.length,1);assert.equal(s.events().length,1);let p=s.events()[0][2];assert.match(p.page_location,/\/inicio\?utm_source=linkedin$/);assert.ok(!p.page_location.includes('secret'));assert.equal(p.page_referrer,'https://www.linkedin.com/feed/');s.location.hash='#/biblioteca';s.ctx.document.title='Biblioteca técnica · VCFSTACK';s.ctx.vcfAnalytics.page();assert.equal(s.events().length,2);assert.match(s.events()[1][2].page_referrer,/\/inicio/);});
test('declined consent never loads the tracker',()=>{const s=setup('declined');s.ctx.vcfAnalytics.page();assert.equal(s.scripts.length,0);assert.equal(s.events().length,0);});
test('accept after declining in this visit re-enables collection',()=>{const s=setup();s.ctx.vcfAnalytics.page();let panel=s.nodes.find(n=>n.id==='analytics-consent');panel.handlers.declined();s.nodes.find(n=>n.className==='analytics-preferences').handlers.click();panel=s.nodes.find(n=>n.id==='analytics-consent');panel.handlers.accepted();assert.equal(s.ctx['ga-disable-G-YR4837JKW5'],false);assert.equal(s.events().length,1);});
test('static article anchors are not page views',()=>{const s=setup('accepted',false);assert.equal(s.events().length,1);s.location.hash='#fuentes';s.ctx.vcfAnalytics.page();assert.equal(s.events().length,1);});
test('localhost and nonproduction origins do not send data',()=>{const s=setup('accepted',true,'localhost');s.ctx.vcfAnalytics.page();assert.equal(s.scripts.length,0);assert.equal(s.events().length,0);});
