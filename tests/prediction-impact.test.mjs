import test from 'node:test';
import assert from 'node:assert/strict';
import { observations, seawaterFeedback, causes, foodEdges, organisms } from '../src/data.js';
import { initialState, restoreState } from '../src/engine.js';
import { nextCue } from '../src/learning.js';
import { readyToRecord, reads, p06Step } from '../src/progress.js';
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

test('P06 goes intro → predict → remove → orb → effects → predict → remove → orb → why, one question at a time', () => {
  const d = initialState().drafts.p06, asks = html => [...new Set(html.match(/data-action="([\w-]+)"/g) || [])].map(m => m.split('"')[1]);
  reads.clear();
  try {
    assert.equal(p06Step(d), 'intro'); assert.deepEqual(asks(compareView(d, ui)), ['orb-move']);
    assert.ok(!compareView(d, ui).includes('data-value="B:'), 'only the orb of A moves at first');
    reads.add('p06:intro');
    assert.match(nextCue('p06', d), /메뚜기가 사라지면/); assert.deepEqual(asks(compareView(d, ui)), ['compare-predict']);
    for (const v of ['grasshopper:A', 'grasshopper:both']) assert.ok(compareView(d, ui).includes(`data-value="${v}"`));
    d.predict.grasshopper = 'A';
    assert.match(nextCue('p06', d), /메뚜기를 눌러/); assert.deepEqual(asks(compareView(d, ui)), ['compare-remove']);
    d.removed = 'grasshopper'; d.tested = ['grasshopper'];
    let html = compareView(d, ui);
    assert.equal(p06Step(d), 'orb'); assert.deepEqual(asks(html), ['orb-move']); assert.ok(!/예상대로|배고파/.test(html), 'no verdict before the orb has been carried');
    reads.add('p06:grasshopper');
    html = compareView(d, ui);
    assert.equal(p06Step(d), 'effects'); assert.deepEqual(asks(html), ['compare-effect']);
    for (const v of ['frog:direct', 'frog:indirect', 'snake:direct', 'snake:indirect']) assert.ok(html.includes(`data-value="${v}"`), v);
    assert.equal(html.match(/배고파/g).length, 2, 'only 개구리 and 뱀 of A go hungry; B still has a way');
    d.effects.frog = 'direct';
    html = compareView(d, ui);
    assert.ok(!html.includes('data-value="frog:direct"') && html.includes('직접 영향') && html.includes('data-value="snake:indirect"'));
    d.effects.snake = 'indirect';
    html = compareView(d, ui);
    assert.match(nextCue('p06', d), /개구리가 사라지면/); assert.ok(html.includes('예상대로') && html.includes('data-value="frog:A"') && !html.includes('orb-bubble'), 'everyone is back for the second question');
    d.predict.frog = 'both'; assert.equal(p06Step(d), 'remove');
    d.tested.push('frog'); d.removed = 'frog'; assert.equal(p06Step(d), 'orb');
    reads.add('p06:frog'); assert.equal(p06Step(d), 'why'); assert.deepEqual(asks(compareView(d, ui)), ['compare-answer']); assert.ok(compareView(d, ui).includes('예상과 달랐어'));
    d.answer = 'paths'; assert.equal(p06Step(d), 'done'); assert.deepEqual(asks(compareView(d, ui)), []);
    assert.equal(readyToRecord('p06', d), true, 'a prediction that differs from the result does not block progress');
  } finally { reads.clear(); }
});

test('the orb follows the arrows only: A is cut, B finds another way for either organism', async () => {
  const { orbMove, orbState, orbEnded, orbNext, orbReset } = await import('../src/orb.js');
  orbState('x'); // a fresh start
  assert.deepEqual(['snake', 'grasshopper', 'frog', 'plants', 'snake', 'frog'].map(to => orbMove('', 'A', to)), ['no', 'moved', 'moved', 'no', 'done', 'over']);
  assert.equal(orbMove('grasshopper', 'A', 'frog'), 'stuck'); assert.equal(orbEnded('grasshopper', 'A'), true); assert.equal(orbEnded('grasshopper', 'B'), false);
  assert.deepEqual(['grasshopper', 'caterpillar', 'sparrow', 'snake'].map(to => orbMove('grasshopper', 'B', to)), ['gone', 'moved', 'moved', 'done']);
  assert.deepEqual(['grasshopper', 'frog'].map(to => orbMove('frog', 'A', to)), ['moved', 'stuck']);
  assert.deepEqual(['grasshopper', 'frog', 'sparrow', 'snake'].map(to => orbMove('frog', 'B', to)), ['moved', 'gone', 'moved', 'done']);
  // auto-play ends each web by itself
  for (const removed of ['grasshopper', 'frog']) { orbState('x'); let n = 0; for (let next; (next = orbNext(removed)) && n < 12; n++) orbMove(removed, ...next.split(':')); assert.ok(n < 12 && orbEnded(removed, 'A') && orbEnded(removed, 'B')); }
  orbReset(); assert.equal(orbEnded('frog', 'A'), false);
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
  assert.deepEqual(old.drafts.p06.predict, {}, 'a save from before predictions still opens');
  assert.equal(readyToRecord('p06', old.drafts.p06), true);
  // 2026-12-22: the effects step is new. A finished save has none, stays finished and is not asked; unknown values are dropped.
  assert.deepEqual(old.drafts.p06.effects, {});
  assert.ok(!compareView(done, ui).includes('data-action="compare-effect"'));
  s.drafts.p06.effects = { frog: 'direct', snake: 'direct', plants: 'direct', x: 3 };
  assert.deepEqual(restoreState(JSON.parse(JSON.stringify(s))).drafts.p06.effects, { frog: 'direct' });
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
