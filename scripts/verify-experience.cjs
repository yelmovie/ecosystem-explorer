// Run against the local source or dist server. Browser tooling stays outside the app.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.TEST_URL || 'http://127.0.0.1:4186';
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'artifacts', 'experience-check');
const key = 'life-web-map:mvp:v1';
// This mode ends before any synthetic-save checks; it follows the earned student path only.
const studentPathOnly = process.env.STUDENT_PATH_ONLY === '1';

async function main() {
  await fs.mkdir(output, { recursive: true });
  await fs.mkdir(path.join(root, 'artifacts', 'tmp'), { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true,
    args: ['--disable-gpu', '--renderer-process-limit=2', '--disable-crash-reporter', '--disk-cache-dir=' + path.join(root, 'artifacts/tmp/browser-cache')],
    env: { ...process.env, TEMP: path.join(root, 'artifacts/tmp'), TMP: path.join(root, 'artifacts/tmp') },
  });
  const errors = [], badRequests = [], checks = [], feedbackLayouts = [];
  const watch = page => {
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) badRequests.push([r.status(), r.url()]); });
  };
  const selector = (action, value) => '[data-action="' + action + '"]' + (value === undefined ? '' : '[data-value="' + value + '"]');
  const savedOn = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  const seed = async (page, record, route) => {
    await page.goto(base + '/#home');
    await page.evaluate(({ key, record }) => localStorage.setItem(key, JSON.stringify(record)), { key, record });
    await page.reload();
    await page.goto(base + '/#' + route);
  };
  let touchBrowser;
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: studentPathOnly });
    await context.addInitScript(() => {
      window.__sounds = [];
      const NativeAudio = window.Audio;
      window.Audio = class extends NativeAudio {
        play() { window.__sounds.push(this.src); return super.play(); }
      };
    });
    const page = await context.newPage();
    watch(page);
    const pick = (action, value) => page.locator(selector(action, value)).first();
    // Since 2026-12-05 the choices rest for a moment after a wrong try (A8); a student waits for them too.
    const rested = () => page.waitForFunction(() => !document.querySelector('.work-area.is-thinking'));
    // Since 2026-12-05 most activities open with one prediction card (L1). Any answer continues; it is never graded.
    const predict = async () => { const card = page.locator('.stage-predict [data-action="stage-predict"]').first(); await card.waitFor(); await (studentPathOnly ? card.tap() : card.click()); await card.waitFor({ state: 'detached' }); };
    const opened = async id => { await page.locator('[data-stage="' + id + '"]').waitFor(); if (await page.locator('.stage-predict').count()) await predict(); };
    const click = async (action, value) => { await rested(); const target = pick(action, value); await (studentPathOnly ? target.tap() : target.click()); await page.waitForTimeout(320); }; // a second tap on the same place within 0.3 s is ignored
    // The map button walks to the place; the first visit opens the resident's window, later ones may open the activity at once.
    const enter = async id => { await page.waitForTimeout(2500); await click('map-enter', String(Math.floor((Number(id.slice(1)) - 1) / 2))); const card = page.locator(`#modal.map-activity-modal [data-action="go"][data-value="${id}"]`);
      await Promise.race([card.waitFor(), page.waitForURL('**/#' + id)]); if (await card.count()) await card.tap(); await page.waitForURL('**/#' + id); };
    // 운영은 화면 코드를 필요할 때 받아 오므로, 새로고침 뒤 작업 화면이 다시 그려질 때까지 기다린 다음 센다.
    const reloadReady = async () => { await page.reload(); await page.locator('.work-area, .ending-scene, .cert-paper').first().waitFor(); await page.waitForTimeout(300); };
    const saved = () => savedOn(page);
    // Since 2026-12-26 a wrong try in p02 p03 p05 p07 p09 p10 shuts the choices until the clue has been looked at again, however long one waits.
    const shut = async (action, value) => { await page.waitForTimeout(2200); assert.equal(await pick(action, value).getAttribute('aria-disabled'), 'true', action + ' ' + value + ' stays shut'); };
    // The time wheel: wind the same time once more for what came back, without sending it.
    const windAgain = async () => { await click('p02-wheel'); await page.locator('.tw-dial').waitFor(); await page.waitForTimeout(500);
      for (let i = 0; i < 9 && !await page.locator('.tw-play.awake').count(); i++) { await page.locator('.tw-dial').press('ArrowRight'); await page.waitForTimeout(380); }
      await page.locator('.mini-close').click(); await page.locator('.mini-close').waitFor({ state: 'detached' }); };
    const auditFeedback = async name => {
      if (!studentPathOnly) return;
      await page.waitForFunction(() => !document.querySelector('#notice')?.classList.contains('show'));
      for (const [width, height] of [[1280,800],[1920,1080],[1024,768],[915,412]]) {
        await page.setViewportSize({ width, height }); await page.evaluate(()=>document.fonts.ready); await page.waitForTimeout(220);
        const layout = await page.evaluate(() => {
          const flow = document.querySelector('#app').classList.contains('activity-flow');
          const selectors = '.transfer .choice,.experiment-controls button,.work-footer button';
          const controls = [...document.querySelectorAll(selectors)].filter(e => e.getClientRects().length).map(e => {
            if (flow) e.scrollIntoView({ block: 'center', behavior: 'instant' });
            const b = e.getBoundingClientRect(), hit = document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
            return { text:e.innerText, width:b.width, height:b.height, top:b.top, bottom:b.bottom, left:b.left, right:b.right, reachable:e.disabled || e.contains(hit) };
          });
          const text = [...document.querySelectorAll('.transfer-feedback,.experiment-explanation,.experiment-observed')].map(e => {
            const b=e.getBoundingClientRect(); return {text:e.innerText,top:b.top,bottom:b.bottom,font:getComputedStyle(e).fontSize,clipped:e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1};
          });
          return {flow,width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,controls,text};
        });
        assert.ok(layout.scrollWidth <= width+2, name+': horizontal overflow');
        for (const control of layout.controls) {
          assert.ok(control.left >= -2 && control.right <= width+2 && control.top >= -2 && control.bottom <= height+2, name+': unreachable control '+control.text);
          assert.ok(control.reachable, name+': covered control '+control.text);
          assert.ok(control.width >= 43.99 && control.height >= 43.99, name+': target below 44px '+control.text);
        }
        for(const text of layout.text)assert.ok(!text.clipped,name+': text clipped inside its own box');
        if (!layout.flow) for (const text of layout.text) assert.ok(text.top>=-2 && text.bottom<=height+2, name+': explanation leaves viewport');
        feedbackLayouts.push({name,...layout});
        await page.screenshot({path:path.join(output,name+'-'+width+'x'+height+'.png'),fullPage:true});
      }
      await page.setViewportSize({width:1280,height:800});
    };
    const select = async (action, value) => {
      if (await pick(action, value).getAttribute('aria-pressed') !== 'true') await click(action, value);
    };
    const connect = async edge => {
      const [from, to] = edge.split('>');
      await select('edge', from);
      await click('edge', to);
    };
    const drag = async (from, to) => {
      await rested();
      const a = await from.boundingBox(), b = await to.boundingBox();
      assert.ok(a && b, 'drag targets visible');
      if (studentPathOnly) {
        const session=await context.newCDPSession(page), x=a.x+a.width/2, y=a.y+a.height/2, tx=b.x+b.width/2, ty=b.y+b.height/2;
        await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
        for(let i=1;i<=12;i++){await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(tx-x)*i/12,y:y+(ty-y)*i/12,id:1}]});await page.waitForTimeout(16);}
        await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach();await page.waitForTimeout(410);return;
      }
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 10 });
      await page.mouse.up();
      await page.waitForTimeout(410); // Browser click suppression after a real drag.
    };
    // A touch does not reliably set :active. The photo, caption and observation count must agree.
    const holdFirst = async id => {
      if (!studentPathOnly) return;
      const photo = page.locator('.first-photo');
      await photo.waitFor();
      const r = await photo.boundingBox(), session = await context.newCDPSession(page);
      const snapshot = () => page.evaluate(stage => {
        if (stage === 'p04') return getComputedStyle(document.querySelector('.forest-after')).opacity === '0';
        const labels = [...document.querySelectorAll('.time-scene-captions b')].filter(e => e.checkVisibility({ visibilityProperty:true }));
        return [getComputedStyle(document.querySelector('.changed-scene')).visibility, labels.map(e => e.textContent), document.querySelectorAll('.time-find:not(.empty)').length];
      }, id);
      try {
        await session.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:r.x+r.width/2, y:r.y+r.height/2, id:1 }] });
        await page.waitForTimeout(1100);
        assert.deepEqual(await snapshot(), id === 'p04' ? true : ['hidden', ['변화 전'], 0], id + ': before while held');
        await page.screenshot({ path:path.join(output, id + '-held.png') });
        await session.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] });
        await page.waitForTimeout(430);
        assert.deepEqual(await snapshot(), id === 'p04' ? false : ['visible', ['변화 후'], 0], id + ': after once released');
        checks.push(id + ': hold to compare');
      } finally { await session.detach(); }
    };

    const skipConcept = async id => {
      const dialog = page.locator('#modal[open].concept-modal');
      await dialog.waitFor();
      assert.equal(await dialog.locator('video').getAttribute('poster'), './assets/concepts/' + id + '.jpg');
      await page.waitForFunction(() => {
        const video = document.querySelector('dialog[open] .concept-video');
        return video && !video.paused && video.currentTime > .15;
      });
      const skip = dialog.getByRole('button', { name: /건너뛰기/ });
      const rect = await skip.boundingBox();
      assert.ok(rect && rect.height >= 44 && rect.x >= 0 && rect.x + rect.width <= page.viewportSize().width);
      await (studentPathOnly ? skip.tap() : skip.click());
      await dialog.waitFor({ state: 'hidden' });
      assert.equal((await saved()).completed.filter(value => value === id).length, 1);
      assert.ok((await saved()).evidence[id]);
      checks.push(id + ': automatic concept playback, skip and saved evidence');
    };
    const next = async (id, nextId) => {
      await page.waitForFunction(({ key, id }) => JSON.parse(localStorage.getItem(key)).completed.includes(id), { key, id });
      assert.equal(await page.locator('dialog[open]').count(), 0, id + ': no repeat when revisiting the result');
      assert.equal((await saved()).completed.filter(value => value === id).length, 1, id + ': recorded once');
      await page.screenshot({ path: path.join(output, id + '-completed.png') });
      // Since 2026-11-13 the last activity of each chapter (p02·p04·p06·p08) continues to the map to show the change.
      const chapterEnd = ['p02', 'p04', 'p06', 'p08'].includes(id);
      await click('completion-next', chapterEnd ? 'map' : nextId);
      if (chapterEnd) {
        await page.waitForURL('**/#map');
        if(studentPathOnly)await enter(nextId);
        else await page.goto(base + '/#' + nextId);
      }
      await page.waitForURL('**/#' + nextId); await opened(nextId);
      checks.push(id + ': last learning action records once, one click continues');
    };

    if(studentPathOnly){
      await page.goto(base + '/#home');
      assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),null,'new student starts without a save');
      await click('new-start');await page.locator('#modal.story-modal [data-action="story-skip"]').tap();
      await page.waitForURL('**/#map');await enter('p01');
    }else await page.goto(base + '/#p01');
    await opened('p01');
    await click('hint');
    assert.match(await page.locator('.companion-hint').innerText(), /1\/3/);
    await click('hint-more'); await click('hint-more');
    assert.match(await page.locator('.companion-hint').innerText(), /3\/3/);
    await click('hint-close');
    await click('observe', 'plant'); await click('observe-answer', '1');
    assert.equal((await saved()).drafts.p01.found.length, 0, 'incorrect observation does not record a clue');
    for (const [id, answer] of [['plant', 0], ['water', 1], ['sun', 0], ['mushroom', 1]]) {
      // A wrong answer keeps its clue open, so the first one is already there.
      if((await saved()).drafts.p01.current!==id)await click('observe', id);
      await click('observe-answer', String(answer));
      if(id!=='mushroom')assert.equal(await page.evaluate(()=>document.activeElement?.dataset.action),'observe','focus moves to an undiscovered clue');
    }
    await skipConcept('p01');
    await rested(); await pick('observe', 'mushroom').press('Enter'); // the magnifier rests on the last clue since 2026-12-24
    assert.equal(await page.locator(selector('observe-answer')).count(),0,'a recorded clue reopens as evidence without answer buttons');
    assert.equal((await saved()).drafts.p01.found.length, 4, 'revisiting a clue does not duplicate it');
    await next('p01', 'p02');

    await drag(page.locator('[data-item="tree"]'), page.locator('[data-drop="classify"][data-group="living"]'));
    assert.equal(await pick('specimen-pick', 'frog').getAttribute('aria-pressed'), 'true', 'next unclassified card is selected');
    await pick('specimen-place', 'living').focus();
    await page.keyboard.press('Enter');
    assert.equal((await saved()).drafts.p02.groups.frog, 'living');
    assert.equal(await page.evaluate(() => document.activeElement?.dataset.action), 'specimen-place', 'keyboard focus survives placement');
    for (const [id, group] of [['mushroom', 'living'], ['water', 'living'], ['sun', 'nonliving'], ['soil', 'nonliving'],
      ['sparrow', 'living'], ['stone', 'nonliving'], ['dragonfly', 'living'], ['air', 'nonliving']]) { // ten cards since 2026-12-16
      await select('specimen-pick', id); await click('specimen-place', group);
    }
    // Since 2026-12-01 a full board checks itself: the wrong card comes back and the question waits for a right board.
    assert.equal((await saved()).drafts.p02.groups.water, undefined, 'the wrong card returns to the tray');
    assert.equal((await saved()).drafts.p02.groups.tree, 'living', 'right cards stay where they are');
    assert.equal(await pick('transfer', 'living').count(), 0, 'the seawater question waits for a right classification');
    assert.ok(!(await saved()).completed.includes('p02'), 'wrong classification cannot auto-complete');
    await shut('specimen-pick', 'water'); await windAgain();
    await select('specimen-pick', 'water'); await click('specimen-place', 'nonliving');
    await click('transfer', 'living');
    assert.ok(!(await saved()).completed.includes('p02'),'seawater itself is still incorrectly classified');
    assert.match(await page.locator('.mission-guide .next-cue').innerText(),/바닷물 자체/);
    await click('hint');await click('hint-more');await click('hint-more');
    const waterHint=await page.locator('.companion-hint').innerText();
    assert.match(waterHint,/물 카드.*바닷물 자체/);assert.doesNotMatch(waterHint,/그림/);
    await click('hint-close');await auditFeedback('p02-retry');
    await shut('transfer','nonliving');await windAgain();await pick('transfer','nonliving').focus();await page.keyboard.press('Enter');
    await skipConcept('p02');
    assert.match(await page.locator('.transfer-feedback').innerText(),/비생물 요소[\s\S]*생물 요소/);
    await auditFeedback('p02-correct');
    await next('p02', 'p03');

    await drag(page.locator('.role-token[data-item="producer"]'), page.locator('[data-drop="role"][data-group="producer"]'));
    assert.equal(await pick('role-pick', 'consumer').getAttribute('aria-pressed'), 'true', 'next role card is selected');
    await click('role-place', 'decomposer');
    await select('role-pick', 'decomposer'); await click('role-place', 'decomposer');
    for (const [id, role] of [['caterpillar', 'consumer'], ['littercap', 'decomposer'], ['sunflower', 'producer']]) { // six cards since 2026-12-16
      await select('role-pick', id); await click('role-place', role);
    }
    assert.equal((await saved()).drafts.p03.roles.consumer, undefined, 'the wrong role card returns to the tray');
    assert.ok(!(await saved()).completed.includes('p03'), 'incorrect role keeps activity open for correction');
    assert.equal(await pick('role-pick', 'consumer').getAttribute('aria-pressed'), 'false', 'the card that came back waits to be picked up and read');
    await click('role-place', 'consumer'); assert.equal((await saved()).drafts.p03.roles.consumer, undefined, 'an unread card cannot be placed');
    await select('role-pick', 'consumer'); await click('role-place', 'consumer');
    // Since 2026-12-02 a new place (mouldy bread) is sorted before the activity is recorded.
    assert.ok(!(await saved()).completed.includes('p03'), 'the new place is still to be sorted');
    await click('role-transfer', 'consumer'); await shut('role-transfer', 'decomposer'); await click('mold-look'); await click('role-transfer', 'decomposer');
    await skipConcept('p03');
    await next('p03', 'p04');

    await click('prediction', 'food');
    assert.equal((await saved()).drafts.p04.ran, true, 'prediction starts the experiment');
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).drafts.p04.step === 2, key);
    assert.ok(!(await saved()).completed.includes('p04'), 'elapsed time alone does not complete the experiment');
    // Since 2026-11-17 a correct explanation restores the model by itself (no separate restore button).
    if(studentPathOnly){
      assert.equal(await page.locator('.experiment-chain').count(),0,'the observation and explanation follow the student’s reasoning');
      await page.getByText('모형 안내',{exact:true}).click();assert.match(await page.locator('.stage-note').innerText(),/모형이야.*걸리는 시간/);await page.getByText('모형 안내',{exact:true}).click();
      await click('hint');await click('hint-more');await click('hint-more');
      const hint=await page.locator('.companion-hint').innerText();assert.match(hint,/「처음」 사진/);assert.doesNotMatch(hint,/늘어난|쌓였|증가|감소/);
      await page.screenshot({path:path.join(output,'p04-decomposer-hint.png'),fullPage:true});await click('hint-close');await auditFeedback('p04-decomposer');
    }
    // Since 2026-12-24 there are no bars and no text answers: what changed is tapped in the forest, and a second role is tried.
    await holdFirst('p04');
    await click('experiment-read', 'decomposer:0');
    assert.equal((await saved()).drafts.p04.restored, false, 'a place that did not change explains nothing');
    await click('experiment-read', 'decomposer:2');
    assert.ok(!(await saved()).completed.includes('p04'), 'one role alone does not complete the experiment');
    if(studentPathOnly)assert.match(await page.locator('.experiment-result').innerText(),/잘게 분해.*흙으로 돌아가/);
    for(const [role,answer,spot,seen] of [['producer','food',1,/먹이가 줄어들어/],['consumer','plants',0,/풀이 덜 먹히고 늘어나/]].slice(0,studentPathOnly?2:1)){
      await click('remove-role',role);await click('prediction',answer);
      await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).drafts.p04.step===2,key);
      await click('hint');await click('hint-more');await click('hint-more');const hint=await page.locator('.companion-hint').innerText();
      assert.match(hint,/「처음」 사진/);assert.doesNotMatch(hint,/늘어난|쌓였|증가|감소/);
      await page.screenshot({path:path.join(output,'p04-'+role+'-hint.png'),fullPage:true});await click('hint-close');await auditFeedback('p04-'+role);
      await click('experiment-read',role+':'+spot);assert.equal((await saved()).completed.filter(id=>id==='p04').length,1);
      if (role === 'producer') await skipConcept('p04');
      assert.match(await page.locator('.experiment-result').innerText(),seen);assert.match(await page.locator('.experiment-verdict').innerText(),/예상과 같았어/);
    }
    await next('p04', 'p05');

    await connect('plants>snake');
    assert.equal((await saved()).drafts.p05.edges.length, 0, 'unobserved food edge rejected');
    await shut('edge', 'plants'); await pick('edge', 'plants').click({ force: true }); assert.equal(await page.locator('.web-node[aria-pressed="true"]').count(), 0, 'nothing is picked while the web is shut');
    await click('food-guide'); assert.equal(await page.locator('#modal .food-look').count(), 2, 'the records of the two that were joined can be pressed');
    await page.screenshot({ path: path.join(output, 'p05-notebook.png') }); await click('food-look', 'snake'); await page.locator('#modal[open]').waitFor({ state: 'detached' }).catch(() => {});
    await drag(pick('edge', 'plants'), pick('edge', 'grasshopper'));
    assert.equal(await pick('edge', 'plants').getAttribute('aria-pressed'), 'true', 'source stays selected while it has another connection');
    for (const edge of ['plants>caterpillar', 'grasshopper>frog', 'caterpillar>frog', 'grasshopper>sparrow', 'caterpillar>sparrow', 'frog>snake', 'sparrow>snake']) await connect(edge);
    await skipConcept('p05');
    await connect('plants>grasshopper');
    assert.equal((await saved()).drafts.p05.edges.length, 8, 'duplicate relation cannot inflate progress');
    await next('p05', 'p06');

    // Since 2026-12-24 a nutrient orb is carried along the arrows: once with everyone there, then with one organism gone.
    const orb = async (...moves) => { for (const move of moves) { await click('orb-move', move); await page.waitForTimeout(420); } };
    await orb('A:grasshopper', 'A:frog', 'A:snake');
    await click('compare-predict', 'grasshopper:A'); await click('compare-remove', 'grasshopper');
    assert.equal(await pick('compare-answer', 'paths').count(), 0, 'question waits for both trials');
    await orb('A:grasshopper', 'B:caterpillar', 'B:frog', 'B:snake');
    await click('compare-effect', 'frog:indirect');
    assert.deepEqual((await saved()).drafts.p06.effects, {}, 'a wrong effect is not kept');
    await click('compare-effect', 'frog:direct'); await click('compare-effect', 'snake:indirect');
    await click('compare-predict', 'frog:A'); await click('compare-remove', 'frog');
    await reloadReady(); // how far an orb got is not saved by design (progress.js): it is carried again
    await orb('A:grasshopper', 'A:frog', 'B:grasshopper', 'B:sparrow', 'B:snake');
    await click('compare-answer', 'always');
    assert.ok(!(await saved()).completed.includes('p06'), 'incorrect comparison is rejected');
    await click('compare-answer', 'paths');
    await skipConcept('p06');
    await next('p06', 'p07');

    // the torch: after a wrong photo the lock outlives closing the game, and the glowing place opens it
    await click('p07-torch'); await page.locator('[data-clue="hill"]').focus(); await page.keyboard.press('Enter');
    await page.locator('.mini-stage.look').waitFor(); await page.locator('.mini-close').click();
    await click('p07-torch'); await page.locator('.mini-stage.look .torch-end:enabled').click();
    assert.equal(await page.locator('.mini-stage.look').count(), 0, 'the place of the missing animal opens the photos again');
    await page.locator('.mini-close').click();
    await drag(pick('cause-pick', 'action:0'), page.locator('[data-drop="cause"][data-group="impact"]'));
    assert.deepEqual((await saved()).drafts.p07.picks, {}, 'wrong-category drop does not corrupt slots');
    await click('cause-pick', 'action:1'); await click('cause-pick', 'change:1'); await click('cause-pick', 'impact:0');
    assert.equal((await saved()).drafts.p07.solved.length, 0, 'wrong causal chain stays editable');
    await shut('cause-pick', 'action:0'); await click('cause-look');
    for (const pickAgain of ['action:0', 'action:1', 'action:0']) await click('cause-pick', pickAgain);
    assert.equal(await pick('cause-look').count(), 0, 'one card turned back and forth is not a second wrong try');
    await click('cause-pick', 'change:0');
    assert.equal((await saved()).drafts.p07.row, 1, 'correct chain immediately opens the second scene');
    for (const slot of ['action', 'change', 'impact']) await click('cause-pick', slot + ':0');
    await skipConcept('p07');
    await next('p07', 'p08');

    // Since 2026-12-25 the picture stays still until the handle is pushed (right to left); then two changed places are tapped.
    const push = async () => { const box = await page.locator('.time-scene').boundingBox();
      await page.mouse.move(box.x + box.width - 30, box.y + box.height / 2); await page.mouse.down();
      await page.mouse.move(box.x + 2, box.y + box.height / 2, { steps: 12 }); await page.mouse.up(); await page.waitForTimeout(410); };
    const spot = async (x, y) => { await rested(); const box = await page.locator('.time-spots[data-action]').boundingBox(), at = [box.x + box.width * x, box.y + box.height * y];
      await (studentPathOnly ? page.touchscreen.tap(...at) : page.mouse.click(...at)); await page.waitForTimeout(410); };
    assert.equal(await page.locator('.time-spots[data-action]').count(), 0, 'nothing can be tapped before the handle is pushed');
    await push();
    assert.equal((await saved()).drafts.p08.seen.length, 2, 'one push observes both endpoints');
    await holdFirst('p08');
    await spot(.5, .1); assert.equal(await page.locator('.time-find:not(.empty)').count(), 0, 'the sky did not change');
    await spot(.62, .84); await spot(.62, .84); assert.equal(await page.locator('.time-find:not(.empty)').count(), 1, 'one place counts once');
    await spot(.1, .61);
    await click('time-policy', 'protect'); await page.waitForTimeout(900);
    assert.equal((await saved()).drafts.p08.position, 0, 'the picture does not move by itself');
    await push();
    assert.equal((await saved()).drafts.p08.seen.length, 4);
    await spot(.3, .62); await reloadReady(); // taps are not saved by design: this river is read again, then the other one
    await spot(.3, .62); await spot(.8, .47);
    assert.ok(!(await saved()).completed.includes('p08'), 'one river alone does not complete the comparison');
    await click('time-policy', 'neglect'); await push(); await spot(.94, .75); await spot(.62, .84);
    await skipConcept('p08');
    await next('p08', 'p09');

    // Since 2026-12-24 p09 heals the river: three places in any order, then the living things in food order.
    const river = async (value, ms = 300) => { await click('restore', value); await page.waitForTimeout(ms); };
    await river('go:source', 1200); await river('tool:filter'); await river('spot:pipe', 3400);
    await river('go:clean', 1200); for (let i = 0; i < 5; i++) await river('litter:' + i); await page.waitForTimeout(3600);
    await river('go:trees', 1200); for (const i of [0, 1, 2, 0, 1, 2]) await river('hole:' + i); await page.waitForTimeout(4000);
    await reloadReady();
    await river('call:snake', 3000);
    assert.deepEqual((await saved()).drafts.p09.back, [], 'an animal without its food does not stay');
    await shut('restore', 'call:plants'); await river('think:snake', 2600);
    for (const id of ['plants', 'grasshopper', 'frog', 'mushroom', 'snake']) await river('call:' + id, 900);
    await page.waitForTimeout(2600); await click('restore', 'why:animals');
    assert.ok(!(await saved()).completed.includes('p09'), 'a wrong reason is not recorded');
    await shut('restore', 'why:source'); await river('spot:pipe');
    await click('restore', 'why:source');
    await skipConcept('p09');
    await next('p09', 'p10');

    await click('final-start');
    // The glass (2026-12-25): fill it, shake it, bring friends, shake it again, then hold it up with what people can do.
    const garden = async () => (await saved()).drafts.p10, view = name => page.locator(`.gg[data-view="${name}"]`).waitFor();
    await click('garden', await page.locator('.gg-cards .gg-card:not([hidden])').evaluateAll(els => els.map(e => e.dataset.value).find(v => !/light|water|soil/.test(v)))); // which rubbish is mixed in changes with every new game
    await page.waitForTimeout(1500);
    assert.deepEqual((await garden()).elements, [], 'the glass spits rubbish out');
    await shut('garden', 'put:light'); await click('garden', 'look');
    await drag(pick('garden', 'put:light'), page.locator('.gg-stand'));
    for (const id of ['water', 'soil', 'plants', 'grasshopper', 'frog', 'snake']) await click('garden', 'put:' + id);
    assert.equal((await garden()).edges.length, 3, 'the animals find their own food');
    await click('garden', 'shake'); await view('guess');
    assert.equal((await garden()).shock, false, 'a single food chain does not hold');
    await page.locator('.gg-guess button').first().click(); await page.waitForTimeout(450);
    for (const id of ['caterpillar', 'sparrow', 'fungi']) await click('garden', 'put:' + id);
    assert.equal((await garden()).edges.length, 8);
    await view('ask'); assert.equal(await page.locator('.gg-shake').isVisible(), false, 'the second shake waits for the question');
    await click('garden', 'pet:snake'); await shut('garden', 'pet:caterpillar'); await click('garden', 'pet:sparrow'); await click('garden', 'pet:caterpillar');
    await click('garden', 'shake'); await view('care');
    assert.equal((await garden()).shock, true, 'the web holds without the grasshopper');
    await click('garden', 'care:dump'); await page.waitForTimeout(2000);
    assert.deepEqual((await garden()).strategies, [], 'harm holds nothing up');
    await shut('garden', 'care:source'); await click('garden', 'pet:frog');
    for (const id of ['source', 'habitat']) await click('garden', 'care:' + id);
    await view('done');
    await page.screenshot({ path: path.join(output, 'p10-glass-done.png') });
    await click('final-finish');
    await skipConcept('p10');
    await page.locator('.ending-scene').waitFor();
    assert.equal(await page.locator('dialog[open]').count(), 0, 'ending opens without a mandatory video');
    await click('concept', 'p10');
    await page.waitForFunction(()=>document.querySelector('dialog[open] .concept-video')?.currentTime>.15);
    await page.locator('dialog[open] .concept-video').evaluate(video=>video.pause());
    await page.locator('[data-science-step="2"]:enabled').waitFor();
    await page.locator('[data-science-step="2"]').click();
    await page.waitForFunction(() => {const video=document.querySelector('video');return !video.seeking&&video.readyState>=2&&Math.abs(video.currentTime-10)<.2;});
    await click('close');
    assert.ok(await page.locator('.ending-scene').count());
    if(studentPathOnly){await click('practice-show');await click('practice-choice','waste');await click('close');}
    await click('final-phase', 'certificate'); await reloadReady();
    assert.ok(await page.locator('.cert-paper').count(), 'certificate survives reload');
    const finalSave = await saved();
    await fs.writeFile(path.join(output, 'completed-save.json'), JSON.stringify(finalSave, null, 2));
    assert.equal(finalSave.completed.length, 10);
    assert.equal(finalSave.unlocked, false, 'normal progression without admin unlock');
    if(studentPathOnly){
      await click('go','home');await page.waitForURL('**/#home');
      await page.getByRole('button',{name:/이어\s*하기/}).tap();await page.waitForURL('**/#p10');
      await page.locator('.cert-paper').waitFor();
      assert.equal((await saved()).drafts.p10.practice,'waste','home continue preserves the earned certificate and practice');
      checks.push('home continue restores the earned certificate without teacher unlock');
    }
    checks.push('p10: glass filled, first shake empties it, friends make it hold, care, ending and certificate reload');
    await page.screenshot({ path: path.join(output, 'certificate.png') });

    if(studentPathOnly){
      await auditFeedback('certificate');
      const pending=page.waitForEvent('download');await click('cert-png');const download=await pending;await download.saveAs(path.join(output,'certificate-export.png'));
      await page.evaluate(()=>document.fonts.ready);
      const pdf=await page.pdf({path:path.join(output,'certificate.pdf'),format:'A4',landscape:true,preferCSSPageSize:true,printBackground:true});
      assert.equal((pdf.toString('latin1').match(/\/Type \/Page\b/g)||[]).length,1,'certificate PDF is one page');
      assert.ok((await fs.stat(path.join(output,'certificate-export.png'))).size>100000,'PNG export is nonempty');
      assert.equal(finalSave.drafts.p10.practice,'waste');assert.equal(finalSave.unlocked,false);
      assert.deepEqual(errors,[]);assert.deepEqual(badRequests,[]);
      const result={mode:'fresh student path; no seed or teacher unlock',checks,completed:finalSave.completed,feedbackLayouts,errors,badRequests,pdfBytes:pdf.length,pngBytes:(await fs.stat(path.join(output,'certificate-export.png'))).size};
      await fs.writeFile(path.join(output,'student-path-result.json'),JSON.stringify(result,null,2));
      console.log(JSON.stringify({mode:result.mode,checks:checks.length,completed:result.completed,layouts:feedbackLayouts.length,errors,badRequests,pdfBytes:result.pdfBytes,pngBytes:result.pngBytes},null,2));return;
    }

    // Concept videos are optional, still playable, and recover to text if media fails.
    for (let i = 1; i <= 10; i++) {
      const id = 'p' + String(i).padStart(2, '0');
      const response = await page.request.get(base + '/assets/concepts/' + id + '.mp4', { headers: { Range: 'bytes=0-127' }, timeout: 90000 });
      // HTTP allows a server to return the full resource for a Range request.
      // Verify exact bytes for either response before testing playback and seeking.
      assert.ok([200,206].includes(response.status()), id + ': readable video response');
      assert.equal(response.headers()['content-type'], 'video/mp4');
      const original = await fs.readFile(path.join(root, 'assets/concepts', id + '.mp4'));
      assert.deepEqual(await response.body(), response.status() === 206 ? original.subarray(0,128) : original);
    }
    await page.goto(base + '/#p03'); await click('concept', 'p03');
    await page.waitForFunction(() => {
      const video = document.querySelector('dialog[open] video');
      return video && video.readyState >= 1 && Math.abs(video.duration - 15) < 0.2;
    });
    await page.waitForFunction(() => document.querySelector('video').currentTime > .15);
    await page.locator('dialog[open] .concept-video').evaluate(video=>video.pause());
    for (const step of [1,2]) {
      await page.locator('[data-science-step="'+step+'"]').click();
      await page.waitForFunction(time => {const video=document.querySelector('video');return !video.seeking&&video.readyState>=2&&Math.abs(video.currentTime-time)<.2;},step*5);
    }
    await click('close');
    await page.route('**/assets/concepts/p03.mp4', request => request.abort()); await click('concept', 'p03');
    await page.waitForFunction(() => document.querySelector('.concept-transcript')?.open === true);
    assert.match(await page.locator('.media-status').innerText(), /불러오지/);
    await click('close'); await page.unroute('**/assets/concepts/p03.mp4');
    await click('mute');
    const soundsBefore = await page.evaluate(() => window.__sounds.length);
    await click('hint'); await click('hint-close');
    assert.equal(await page.evaluate(() => window.__sounds.length), soundsBefore, 'muted effects stay silent');
    await click('concept', 'p03');
    assert.equal(await page.locator('video').evaluate(video => video.muted), true); await click('close');
    await click('settings'); await click('reduced'); await click('close'); await click('concept', 'p03');
    assert.equal(await page.locator('video').evaluate(video => video.autoplay), false); await click('close');
    checks.push('optional 15-second video, ten exact media responses, failure transcript, mute and reduced motion');

    // A timer may advance only while its experiment is the current activity.
    const timerPage = await context.newPage(); watch(timerPage);
    await seed(timerPage, { version: 1, completed: ['p01','p02','p03'], muted: true }, 'p04');
    await timerPage.locator(selector('prediction', 'food')).click();
    await timerPage.locator(selector('go', 'home')).click();
    await timerPage.waitForURL('**/#home');
    const pausedStep = (await savedOn(timerPage)).drafts.p04.step;
    await timerPage.waitForTimeout(2300);
    assert.equal((await savedOn(timerPage)).drafts.p04.step, pausedStep, 'leaving cancels experiment timer');
    await timerPage.goto(base + '/#p04');
    await timerPage.waitForFunction(key => JSON.parse(localStorage.getItem(key)).drafts.p04.step === 2, key);
    await timerPage.locator(selector('experiment-read', 'decomposer:2')).click();
    assert.equal((await savedOn(timerPage)).drafts.p04.log.length, 1, 'the explained trial is kept once');
    await timerPage.locator(selector('remove-role')).first().click();
    await timerPage.locator(selector('prediction', 'food')).click();
    // Since 2026-11-17 there is no skip button: the second trial runs to the same final observation by itself.
    await timerPage.waitForFunction(key => JSON.parse(localStorage.getItem(key)).drafts.p04.step === 2, key);
    await timerPage.reload();
    assert.equal((await savedOn(timerPage)).drafts.p04.step, 2, 'completed time progression survives reload');
    assert.equal((await savedOn(timerPage)).drafts.p04.log.length, 1, 'replay did not duplicate the previous restore record');
    await timerPage.close();
    checks.push('experiment timer cleanup on exit, resume, skip and reload');

    // Keep mobile emulation isolated from the desktop media/abort fixtures.
    touchBrowser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--disable-gpu', '--disable-crash-reporter', '--disk-cache-dir=' + path.join(root, 'artifacts/tmp/touch-cache')] });
    const touch = await touchBrowser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });
    const touchPage = await touch.newPage(); watch(touchPage);
    await seed(touchPage, { version: 1, completed: ['p01'], muted: true }, 'p02');
    await touchPage.locator(selector('stage-predict')).first().tap();
    const firstCard = touchPage.locator(selector('specimen-pick', 'tree'));
    if (await firstCard.getAttribute('aria-pressed') !== 'true') await firstCard.tap();
    await touchPage.locator('.sort-zone[data-group="living"]').tap(); // the middle of the box, below its name
    assert.equal((await savedOn(touchPage)).drafts.p02.groups.tree, 'living', 'the empty box takes a card anywhere');
    assert.equal(await touchPage.locator(selector('specimen-pick', 'frog')).getAttribute('aria-pressed'), 'true');
    await touchPage.waitForTimeout(320); // a second tap on the same spot within 300 ms is ignored on purpose
    await touchPage.locator(selector('specimen-place', 'living')).tap();
    assert.equal((await savedOn(touchPage)).drafts.p02.groups.frog, 'living', 'touch can place the auto-selected next card directly');
    await touch.close(); await touchBrowser.close(); touchBrowser = null;
    checks.push('touchscreen placement and next-card selection at 1024x768');

    // Full stages fit tablets; narrow reflow keeps full-size controls reachable by scrolling.
    await seed(page, finalSave, 'p01');
    const layoutChecks = [];
    for (const viewport of [{ width: 1366, height: 768 }, { width: 1280, height: 720 }, { width: 1024, height: 768 }, { width: 768, height: 1024 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      for (let i = 1; i <= 10; i++) {
        const id = 'p' + String(i).padStart(2, '0');
        await page.goto(base + '/#' + id);
        await page.locator('.activity-page').waitFor(); // screens load on demand since 2026-11-14
        await page.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth + 2, null, { timeout: 4000 }).catch(() => {}); // the magnifier slides in; the assert below still decides
        if (id === 'p10') {
          if (await page.locator('.cert-paper').count()) await click('final-phase', 'ending');
          // The ending no longer has a back-to-design button (2026-11-17); open the design phase from the saved record.
          if (await page.locator('.ending-scene').count()) { await page.evaluate(key => { const s = JSON.parse(localStorage.getItem(key)); s.drafts.p10.phase = 'design'; localStorage.setItem(key, JSON.stringify(s)); }, key); await page.reload(); await page.locator('.activity-page').waitFor(); }
        }
        const layout = await page.evaluate(() => ({
          width: innerWidth,
          flow: document.querySelector('#app').classList.contains('activity-flow'),
          height: innerHeight,
          scrollHeight: document.documentElement.scrollHeight,
          scrollWidth: document.documentElement.scrollWidth,
          below: [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().bottom > innerHeight + 2 && getComputedStyle(e).position !== 'fixed').slice(-3).map(e => e.tagName + '.' + [...e.classList].join('.') + ':' + Math.round(e.getBoundingClientRect().bottom)),
          controls: [...document.querySelectorAll('.work-footer button, .experiment-controls button, .design-tabs button, .time-tools button')]
            .filter(button => button.getClientRects().length)
            .map(button => {
              if(document.querySelector('#app').classList.contains('activity-flow'))button.scrollIntoView({block:'center',behavior:'instant'});
              const rect = button.getBoundingClientRect();
              const hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
              return { text: button.textContent.trim(), reachable:button.disabled||button.contains(hit), left: rect.left, right: rect.right, width: rect.width, height: rect.height, top: rect.top, bottom: rect.bottom };
            }),
        }));
        assert.ok(layout.flow || layout.scrollHeight <= layout.height + 2, id + ' vertical overflow at ' + viewport.width + 'x' + viewport.height + ' ' + layout.scrollHeight + ' ' + layout.below.join(' | '));
        assert.ok(layout.scrollWidth <= layout.width + 2, id + ' horizontal overflow at ' + viewport.width + 'x' + viewport.height);
        for (const control of layout.controls) {
          assert.ok(control.left >= -2 && control.right <= layout.width + 2, id + ': control leaves viewport: ' + control.text);
          assert.ok(control.top >= -2 && control.bottom <= layout.height + 2, id + ': control leaves vertical viewport: ' + control.text);
          assert.ok(control.reachable, id + ': covered control: ' + control.text);
          assert.ok(control.width >= 43 && control.height >= 43, id + ': control below touch size: ' + control.text);
        }
        layoutChecks.push(id + '@' + viewport.width + 'x' + viewport.height);
      }
      await page.screenshot({ path: path.join(output, 'final-' + viewport.width + 'x' + viewport.height + '.png') });
    }
    checks.push('all 10 stages at 1366x768, 1280x720, 1024x768, 768x1024 and 390x844: horizontal fit and main touch targets');
    assert.deepEqual(errors, [], 'no uncaught browser errors');
    assert.deepEqual(badRequests, [], 'no HTTP asset errors');
    const result = { checks, completed: finalSave.completed, layoutChecks, errors, badRequests };
    await fs.writeFile(path.join(output, 'result.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
  } catch (error) { await browser.contexts()[0]?.pages()[0]?.screenshot({ path: path.join(output, studentPathOnly ? 'stopped-student.png' : 'stopped-full.png') }).catch(() => {}); throw error;
  } finally {
    if (touchBrowser) await touchBrowser.close();
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exit(1); });
