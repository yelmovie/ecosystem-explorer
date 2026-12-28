// Run against a local build or an explicitly supplied public test URL. Each stage
// starts with its own browser context and only earlier cards marked collected.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';
import { chapters } from '../src/data.js';
import { REWARD_CARDS } from '../src/map-reward-cards.js';

const base = process.env.CARDS_URL || 'http://127.0.0.1:4184/';
const browser = await chromium.launch({executablePath: process.env.CHROME_BIN});
const failures = [];
const key = 'life-web-map:mvp:v1';

async function measure(locator, index, mode) {
  await locator.waitFor({state: 'visible', timeout: 5000});
  const size = await locator.evaluate(async card => {
    const img = card.querySelector('.rc-art img');
    await img.decode();
    const rect = card.getBoundingClientRect();
    const front = card.querySelector('.rc-front');
    return { title: card.querySelector('strong').innerText, w: card.offsetWidth, h: card.offsetHeight,
      art: img.getBoundingClientRect().width, nw: img.naturalWidth, rendered: rect.width,
      front: getComputedStyle(front).display !== 'none', inside: rect.left >= -1 && rect.right <= innerWidth+1 && rect.top >= -1 && rect.bottom <= innerHeight+1 };
  });
  assert.equal(size.title, REWARD_CARDS[index].title);
  assert.ok(size.front && size.nw > 0 && size.art > size.w * 0.7, JSON.stringify(size));
  assert.ok(size.w >= (mode === 'mini' ? 38 : 145) && Math.abs(3 * size.w - 2 * size.h) <= 3 && size.rendered >= size.w * .9, JSON.stringify(size));
  if (mode !== 'mini') assert.ok(size.inside, JSON.stringify(size));
  return size.w+'x'+size.h;
}

async function stage(i, viewport) {
  const ctx = await browser.newContext({viewport,hasTouch:true,serviceWorkers:'block'});
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  try {
    const last = 'p'+String(2*i+2).padStart(2, '0');
    const res = await page.goto(base, {waitUntil:'domcontentloaded'});
    assert.equal(res.status(), 200);
    if (i===1) {
      for (const file of ['src/reward-cards.css','src/glass-garden.css','src/reward-cards.js','sw.js']) {
        const r = await ctx.request.get(new URL(file,base).href);
        assert.equal(r.status(),200);
        console.log('FILE', file, createHash('sha256').update(await r.body()).digest('hex'));
      }
    }
    await page.evaluate(({i, last, key}) => {
      const completed = Array.from({length:2*i+2},(_,j)=>'p'+String(j+1).padStart(2,'0'));
      const mapHits = Object.fromEntries(Array.from({length:i},(_,j)=>[j,3]));
      const evidence = Object.fromEntries(completed.map(id=>[id,{}]));
      localStorage.setItem(key, JSON.stringify({version:1,muted:true,completed,evidence,mapHits,last}));
      localStorage.setItem('life-web-map:story-seen',JSON.stringify({intro:true}));
    }, {i,last,key});
    await page.goto(base+'?test=reward-'+i+'#'+last, {waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>[...document.styleSheets].some(s=>s.href?.endsWith('glass-garden.css')));
    await page.locator('[aria-label="탐험 지도로 가기"]').tap();
    const fit = page.locator('[data-map-toggle=overview]');
    await fit.waitFor();
    if (await fit.getAttribute('aria-pressed') === 'false') await fit.tap();
    const counter = page.locator('[data-reward-count]');
    assert.equal(await counter.textContent(),i+'/5');
    await page.waitForTimeout(700);
    const foe = page.locator('.map-encounter-foe[data-encounter="'+i+'"]');
    await foe.waitFor({state:'attached'});
    const [x,y] = await foe.evaluate(el=>{const b=el.getBoundingClientRect();return [b.x,b.y-8]});
    const inspect = () => page.evaluate(() => {
      const pt = (e)=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(Math.round)};
      const q=(s)=>document.querySelector(s);
      const foe=q('.map-encounter-foe:not([hidden])'),b=foe.getBoundingClientRect();
      return {foe:pt(foe),hero:pt(q('.map-moa')),world:pt(q('.map-world')),target:document.elementFromPoint(b.x,b.y-8)?.className,tool:q('[data-map-toggle="overview"]').getAttribute('aria-pressed')};
    });
    console.log('START',viewport.width,JSON.stringify(await inspect()));
    await page.touchscreen.tap(x,y);
    const attack = page.locator('.map-encounter-attack:not([hidden])[aria-label^="'+chapters[i].place+'"]');
    for(let count=0;count<3;count++){
      try {await attack.waitFor({timeout:2800});break;}catch{
        console.log('RETRY', count,viewport.width,JSON.stringify(await inspect()));
        const [x1,y1]=await foe.evaluate(el=>{const b=el.getBoundingClientRect();return [b.x,b.y-8]});
        await page.touchscreen.tap(x1,y1);
      }
    }
    for(let hit=1;hit<=3;hit++){
      await attack.tap();
      await page.waitForTimeout(510);
      assert.equal(await page.evaluate(({key,i})=>JSON.parse(localStorage.getItem(key)).mapHits[i],{key,i}),hit);
      if(hit<3)assert.equal(await page.locator('.rc-layer').count(),0);
    }
    const take=page.locator('.rc-layer .rc-take.is-ready');
    await take.waitFor();
    const full=await measure(page.locator('.rc-stage .rc-card'),i,'reveal');
    console.log('REVEAL',viewport.width,i+1,chapters[i].place,full);
    await take.tap();
    if(i===4) {
      const fan=page.locator('.rc-fan .rc-card');
      await fan.first().waitFor();
      await page.waitForTimeout(1400);
      assert.equal(await fan.count(),5);
      for(let j=0;j<5;j++)await measure(fan.nth(j),j,'mini');
      console.log('FAN',viewport.width,'5/5');
      await take.tap();
    }
    await page.locator('.rc-layer').waitFor({state:'detached'});
    assert.equal(await counter.textContent(),(i+1)+'/5');
    await page.locator('[data-reward-album]').tap();
    const item=page.locator('[data-album-card="'+i+'"]');
    await item.waitFor();
    await page.waitForTimeout(1300);
    const mini=await measure(item.locator('.rc-card'),i,'mini');
    await item.tap();
    await page.locator('.rc-zoom').waitFor();
    await page.waitForTimeout(550);
    const zoom=await measure(page.locator('.rc-zoom .rc-card'),i,'zoom');
    await page.locator('.rc-zoom .rc-take').tap();
    await page.locator('.rc-album-close').tap();
    await page.locator('.rc-layer').waitFor({state:'detached'});
    await page.reload({waitUntil:'domcontentloaded'});
    assert.equal(await counter.textContent(),(i+1)+'/5');
    assert.deepEqual(errors,[]);
    console.log('PASS',viewport.width,i+1,full,mini,zoom,'saved',i+1);
  } catch(e) {
    const info = await page.evaluate(()=>[location.hash,document.body.innerText.slice(-160),[...document.querySelectorAll('.rc-card')].map(c=>[c.offsetWidth,c.offsetHeight])]).catch(()=>[]);
    console.log('STAGE_FAILED',viewport.width,i+1,e.message.slice(0,430),JSON.stringify(info),errors);
    failures.push([viewport.width,i+1]);
  } finally { await ctx.close(); }
}
try {
  await Promise.all([{width:1280,height:720},{width:1024,height:768}].map(v=>stage(1,v)));
} finally {await browser.close()}
assert.deepEqual(failures,[]);
