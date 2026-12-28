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

try {
  const api = await browser.newContext({serviceWorkers:'block'});
  try {
    const site = await api.request.get(base);
    console.log('RESPONSE',site.status(),site.url());
    assert.equal(site.status(),200);
    for (const file of ['assets/concepts/story-intro.mp4','assets/map-encounters/map-finale.mp4']){
      const url=new URL(file,base).href;
      const small=await api.request.get(url,{headers:{Range:'bytes=0-31'}});
      const oob=await api.request.get(url,{headers:{Range:'bytes=999999999-1000000000'}});
      console.log('VIDEO',file,small.status(),small.headers()['content-range'],oob.status());
      assert.equal(small.status(),206);
      assert.equal((await small.body()).length,32);
      assert.equal(oob.status(),416);
    }
  } finally {await api.close()}
  const ctx=await browser.newContext({serviceWorkers:'block'});
  try {
    for (const file of ["src/glass-garden.css","src/map-encounters.js","src/map-path.js","src/reward-cards.css","src/reward-cards.js","sw.js"]) {
        const r = await ctx.request.get(new URL(file,base).href);
        assert.equal(r.status(),200);
        const hash = createHash('sha256').update(await r.body()).digest('hex');
        const expected = {"src/glass-garden.css":"9254c1a376dbaac2b3eeec49bb34688547e186d427093f48cc32e32ebdc89723","src/map-encounters.js":"9e90661ca166e9387d566957004af5e084dd1e287f5c66561a57bb9fce4cf7be","src/map-path.js":"9abc7750d4b0cc6f88b7bc7dbbf2b7621d2e857ac4539b944e868d102812149d","src/reward-cards.css":"42b3eaaf318618396d0a67578451515c0fc47158edf91e388d2174386b8d4c25","src/reward-cards.js":"c9fd500b0b472c5c396bf590be2464d9ab277dcfcd90cf624167a7886b985c16","sw.js":"458ef134a1b299ab93e3360769f15fa40b45abe7b53e2bcf87f5f23637b95f2f"};
        assert.equal(hash,expected[file]);
        console.log('LIVE_FILE',file,hash);
      }

  } finally {await ctx.close()}
} finally {await browser.close()}
assert.deepEqual(failures,[]);
