import test from 'node:test';
import assert from 'node:assert/strict';
import { observations, seawaterFeedback, causes, foodEdges, organisms } from '../src/data.js';
import { initialState, restoreState } from '../src/engine.js';
import { nextCue } from '../src/learning.js';
import { readyToRecord, reads, p06Step, comparePick } from '../src/progress.js';
import { compareView, causeView } from '../src/experiences.js';

const ui = { btn: (label, action, value) => `<b data-action="${action}" data-value="${value}">${label}</b>`, choice: (label, action, value) => `<b data-action="${action}" data-value="${value}">${label}</b>`,
  icon: () => '', tag: () => '', completedFooter: () => '' };

test('a wrong "it does not move" answer points back to what was observed', () => {
  const mushroom = observations.find(o => o.id === 'mushroom');
  assert.match(mushroom.choices[1 - mushroom.correct], /움직이지 않아/);
  assert.match(mushroom.retry[0], /자리를 옮기지 않아도 어떤 변화가 보였지\?/);
  for (const o of observations) { assert.equal(o.retry.length, 3, 'three steps for a wrong try'); for (const line of o.retry) assert.ok(!o.choices.includes(line) && !/분해하는 생물|환경이야|양분을 만드는 데/.test(line), 'a retry asks, it does not give the answer'); }
  assert.match(seawaterFeedback.retry, /바닷물 자체/, 'the seawater transfer question stays');
});

test('P06 uses four decisions and two simultaneous trials without giving away any choice', () => {
  const d = initialState().drafts.p06;
  const html = () => compareView(d, ui);
  const pick = (action, value) => comparePick(d, action, value);
  reads.clear();
  try {
    assert.equal(p06Step(d), 'predict');
    assert.doesNotMatch(html(), /orb-move|compare-remove|도착|멈춤|compare-answer/);
    for (const guess of ['A', 'B', 'both']) assert.ok(html().includes(`data-value="${guess}"`));
    assert.equal(pick('compare-answer', 'paths'), 'ignore');
    assert.equal(pick('compare-predict', 'B'), 'trial');
    assert.equal(pick('compare-predict', 'A'), 'ignore');
    assert.deepEqual(d.predict, {grasshopper:'B'});
    assert.equal(p06Step(d), 'orb');
    assert.equal((html().match(/class="orb-flight"/g) || []).length, 2);
    assert.doesNotMatch(html(), /compare-effect|compare-rescue|compare-answer/);
    assert.equal(pick('compare-effect', 'frog'), 'ignore');
    reads.add('p06:grasshopper');
    assert.equal(p06Step(d), 'effects');
    assert.match(html(), /compare-effect/);
    assert.match(html(), /compare-watch/);
    assert.doesNotMatch(compareView(d, {...ui, reduced:true}), /compare-watch/);
    assert.doesNotMatch(html(), /직접 영향|간접 영향/);
    assert.equal(pick('compare-effect', 'snake'), 'retry');
    assert.deepEqual(d.effects, {});
    assert.equal(pick('compare-effect', 'frog'), 'correct');
    assert.deepEqual(d.effects, {frog:'direct',snake:'indirect'});
    assert.equal(p06Step(d), 'rescue');
    assert.match(html(), /직접 영향/);
    assert.equal((html().match(/data-action="compare-rescue"/g) || []).length, 3);
    assert.doesNotMatch(html(), /compare-answer|orb-arrow lit|도착|멈춤/);
    assert.equal(pick('compare-rescue', 'caterpillar'), 'retry');
    assert.deepEqual(d.tested, ['grasshopper']);
    assert.equal(pick('compare-rescue', 'sparrow'), 'trial');
    assert.equal(p06Step(d), 'orb');
    assert.equal(pick('compare-answer', 'paths'), 'ignore');
    reads.add('p06:frog');
    assert.equal(p06Step(d), 'why');
    assert.match(html(), /compare-answer/);
    assert.equal(pick('compare-answer', 'always'), 'retry');
    assert.equal(readyToRecord('p06',d),false);
    assert.equal(pick('compare-answer', 'paths'), 'correct');
    assert.equal(readyToRecord('p06',d),true);
    assert.equal(p06Step(d), 'done');
    assert.equal(pick('compare-answer', 'kept'), 'ignore');
  } finally { reads.clear(); }
});

test('P06 routes stop short of a gap and follow real food links to the snake in B', async () => {
  const { orbRoute, orbEdges } = await import('../src/orb.js');
  for (const missing of ['grasshopper','frog']) {
    const a = orbRoute('A',missing), b = orbRoute('B',missing);
    assert.deepEqual(a, missing === 'frog' ? ['plants','grasshopper'] : ['plants']);
    assert.equal(b.at(-1),'snake');
    for (const [web, path] of [['A',a],['B',b]]) {
      assert.equal(path[0],'plants');
      assert.ok(!path.includes(missing));
      path.slice(1).forEach((id,i)=>assert.ok(orbEdges[web].includes(path[i]+'>'+id)));
    }
  }
  assert.equal(orbRoute('B','frog').at(-2),'sparrow');
});

test('predictions and the +1 choice survive a reload and reject unknown values', () => {
  const s = initialState();
  s.drafts.p06.predict = { grasshopper: 'A', frog: '<img>', snake: 'A' }; s.drafts.p07.impact = 'habitat';
  const safe = restoreState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(safe.drafts.p06.predict, { grasshopper: 'A' });
  assert.equal(safe.drafts.p07.impact, 'habitat');
  s.drafts.p07.impact = 'x';
  assert.equal(restoreState(s).drafts.p07.impact, '');
  const old = restoreState({ version: 1, completed: ['p06'], drafts: { p06: { tested: ['grasshopper', 'frog'], answer: 'paths' } } });
  // A finished save reopens finished: it is asked nothing again.
  const done = { ...old.drafts.p06, removed: 'frog' };
  assert.ok(!compareView(done, ui).includes('data-action='));
  assert.doesNotMatch(compareView(initialState().drafts.p06, {...ui, done:true}), /data-action=/, 'a legacy completed record without a draft does not ask again');
  assert.deepEqual(old.drafts.p06.predict, {}, 'a save from before predictions still opens');
  assert.equal(readyToRecord('p06', old.drafts.p06), true);
  // 2026-12-22: the effects step is new. A finished save has none, stays finished and is not asked; unknown values are dropped.
  assert.deepEqual(old.drafts.p06.effects, {});
  assert.ok(!compareView(done, ui).includes('data-action="compare-effect"'));
  s.drafts.p06.effects = { frog: 'direct', snake: 'direct', plants: 'direct', x: 3 };
  assert.deepEqual(restoreState(JSON.parse(JSON.stringify(s))).drafts.p06.effects, { frog: 'direct' });
});

test('the two P07 stories only appear after solving both cases, with no required replay', () => {
  const d={row:1,picks:{},solved:['0'],impact:''};
  assert.ok(!causeView(d,ui).includes('cause-recap'));
  d.solved.push('1');
  const html=causeView(d,ui);
  assert.equal((html.match(/class="cause-art"/g)||[]).length,6);
  assert.equal((html.match(/data-action="cause-replay"/g)||[]).length,2);
  assert.match(html,/clue-drain\.webp/);assert.match(html,/clue-forest\.webp/);
  assert.doesNotMatch(html,/cause-pick|cause-drop-chain/);
});

test('+1 shows the links one human activity may reach, with evidence and without counts', () => {
  const name = id => organisms.find(o => o.id === id).name;
  const d = { row: 0, picks: {}, solved: ['0', '1'], impact: '' };
  let html = causeView(d, ui);
  for (const c of causes) assert.ok(html.includes(`data-action="cause-impact" data-value="${c.id}"`));
  assert.ok(!html.includes('cause-links'), 'nothing is marked before the student chooses');
  for (const c of causes) {
    d.impact = c.id; html = causeView(d, ui);
    const links = foodEdges.filter(e => e.split('>').includes(c.web.organism));
    assert.ok(links.length >= 2);
    // One arrow meaning everywhere: eaten → eater, the same order as foodEdges.
    for (const e of links) assert.ok(html.includes(e.split('>').map(name).join(' → ')));
    assert.equal(html.split('<li>').length - 1, links.length + causes.length * 3, 'only links of the affected organism are listed');
    assert.ok(html.includes(c.clue) && html.includes(c.web.reason));
    assert.match(c.web.reason, /받을 수 있어/);
    assert.match(html, /얼마나 달라지는지는 이 모형으로 알 수 없어/);
    assert.doesNotMatch(html.slice(html.indexOf('cause-plus')), /\d+\s*(마리|%)|animate/);
  }
});

test('p07 opens one cause slot at a time and keeps filled slots in view (I5, 12-12)', () => {
  const names = ['사람의 행동', '환경 변화', '생물의 영향'], cards = html => html.match(/data-action="cause-pick" data-value="(\w+):/g).map(m => m.split('"')[3].split(':')[0]);
  const d = { row: 0, picks: {}, solved: [], impact: '' };
  let html = causeView(d, ui);
  assert.deepEqual(names.map(n => html.includes(n)), [true, false, false], 'only the first slot is named');
  assert.deepEqual([...new Set(cards(html))], ['action'], 'only its two cards');
  d.picks.action = 0; html = causeView(d, ui);
  assert.deepEqual(names.map(n => html.includes(n)), [true, true, false]);
  assert.ok(html.includes(causes[0].action[0]) && cards(html).every(k => k === 'change'), 'the filled slot stays, the next one opens');
  d.picks.change = 1; d.picks.impact = 1; html = causeView(d, ui);
  assert.deepEqual(names.map(n => html.includes(n)), [true, true, true], 'the whole chain at the end');
  assert.equal(cards(html).length, 6, 'a wrong chain can swap any slot');
});
