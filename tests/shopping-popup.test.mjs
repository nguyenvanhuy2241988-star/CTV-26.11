import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../public/assets/cvt-shopping-popup.js', import.meta.url), 'utf8');
function setup(saved = null, blocked = false) {
  const timers = [], writes = [], listeners = {}, buttons = {};
  const dialog = { open:false, setAttribute(){}, innerHTML:'',
    querySelector(s){ return buttons[s] ||= {addEventListener(t, f){this[t]=f;},focus(){}}; },
    addEventListener(t,f){listeners[t]=f;}, showModal(){this.open=true;}, close(){this.open=false;listeners.close?.();} };
  const document = {visibilityState:'visible', activeElement:{isConnected:true,focus(){}},
    createElement(){return dialog;}, body:{style:{overflow:''},append(){}},querySelector(){return null;}};
  vm.runInNewContext(source,{window:{},document,location:{search:''},URLSearchParams,Date,
    localStorage:{getItem(){if(blocked)throw Error();return saved;},setItem(k,v){if(blocked)throw Error();writes.push([k,v]);}},
    setTimeout(fn,ms){timers.push({fn,ms});}});
  return {dialog,document,timers,writes,buttons,listeners};
}
test('opens at 10 seconds and marketplace anchors do not dismiss',()=>{
  const s=setup(); assert.equal(s.dialog.open,false);assert.equal(s.timers[0].ms,10000);
  s.timers[0].fn();assert.equal(s.dialog.open,true);
  for(const url of ['https://shopee.vn/boyo.vn','https://www.tiktok.com/@ly.lyhu']) {
    assert.ok(s.dialog.innerHTML.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`));
  }
  assert.equal(s.writes.length,0);
  assert.equal(s.buttons['.cvt-shop-shopee'],undefined);
  s.document.visibilityState='hidden';s.document.visibilityState='visible';
  assert.equal(s.dialog.open,true);
  s.buttons['.cvt-shop-continue'].click();assert.equal(s.dialog.open,false);
  assert.equal(s.document.body.style.overflow,'');assert.equal(s.writes.length,1);
});
test('explicit dismissal persists 7 days; storage denial remains usable',()=>{
  assert.equal(setup(String(Date.now())).timers.length,0);
  assert.equal(setup(String(Date.now()-8*86400000)).timers.length,1);
  const s=setup(null,true);s.timers[0].fn();s.buttons['.cvt-shop-close'].click();assert.equal(s.dialog.open,false);
});
