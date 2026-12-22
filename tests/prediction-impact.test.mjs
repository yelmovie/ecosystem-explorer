import test from 'node:test';
import assert from 'node:assert/strict';
import { observations, seawaterFeedback, causes, foodEdges, organisms, pathPredictions } from '../src/data.js';
import { initialState, restoreState } from '../src/engine.js';
import { nextCue } from '../src/learning.js';
import { readyToRecord, reads } from '../src/progress.js';
import { compareView, causeView } from '../src/experiences.js';

const ui = { btn: (label, action, value) => `<b data-action="${action}" data-value="${value}">${label}</b>`, choice: (label, action, value) => `<b data-action="${action}" data-value="${value}">${label}</b>`,
  icon: () => '', tag: () => '', webGraph: () => '', completedFooter: () => '' };

test('a wrong "it does not move" answer points back to what was observed', () => {
  const mushroom = observations.find(o => o.id === 'mushroom');
  assert.match(mushroom.choices[1 - mushroom.correct], /움직이지 않아/);
  assert.match(mushroom.retry[0], /자리를 옮기지 않아도 어떤 변화가 보였지\?/);
  for (const o of observations) { assert.equal(o.retry.length, 3, 'three steps for a wrong try'); for (const line of o.retry) assert.ok(!o.choices.includes(line) && !/분해하는 생물|환경이야|양분을 만드는 데/.test(line), 'a retry asks, it does not give the answer'); }
  assert.match(seawaterFeedback.retry, /바닷물 자체/, 'the seawater transfer question stays');
});

test('each first removal in P06 waits for a prediction under unchanged conditions', () => {
  const d = initialState().drafts.p06;
  assert.match(nextCue('p06', d), /조건은 그대로.*메뚜기만.*예상/);
  let html = compareView(d, ui);
  for (const [id] of pathPredictions) assert.ok(html.includes(`data-action="compare-predict" data-value="grasshopper:${id}"`));
  d.predict.grasshopper = 'A';
  assert.match(nextCue('p06', d), /메뚜기를 빼고/);
  html = compareView(d, ui);
  assert.ok(html.includes('내 예상') && !html.includes('data-action="compare-predict"'), 'the prediction stays visible until the trial');
  d.removed = 'grasshopper'; d.tested = ['grasshopper'];
  // 2026-12-11: the student reads which model kept a path before the next prediction is asked.
  assert.match(nextCue('p06', d), /양분 달리기/);
  html = compareView(d, ui);
  assert.ok(html.includes('data-action="p06-run" data-value="grasshopper"') && !html.includes('data-action="compare-predict"') && !html.includes('예상대로'), 'no verdict before the reading');
  reads.add('p06:grasshopper');
  // 2026-12-22: with the run read, a direct effect (개구리) and an indirect one (뱀) are compared before the next removal.
  assert.match(nextCue('p06', d), /개구리와 뱀/);
  html = compareView(d, ui);
  for (const v of ['frog:direct', 'frog:indirect', 'snake:direct', 'snake:indirect']) assert.ok(html.includes(`data-action="compare-effect" data-value="${v}"`), v);
  assert.ok(!html.includes('data-action="compare-predict"') && !html.includes('영향 비교'), 'one question at a time');
  d.effects.frog = 'direct';
  html = compareView(d, ui);
  assert.ok(!html.includes('data-value="frog:direct"') && html.includes('data-value="snake:indirect"'), 'a compared organism shows its result, the other still asks');
  d.effects.snake = 'indirect';
  assert.match(nextCue('p06', d), /개구리만.*예상/);
  html = compareView(d, ui);
  assert.ok(html.includes('data-value="frog:A"') && html.includes('영향 비교') && !html.includes('data-action="compare-effect"'), 'the two effects stay side by side while the next step is asked');
  d.predict.frog = 'both'; d.tested.push('frog'); d.removed = 'frog';
  // 2026-12-22: the second removal is not read again; the reason comes right after it.
  assert.ok(compareView(d, ui).includes('data-action="compare-answer"'));
  d.answer = 'paths';
  assert.ok(!compareView(d, ui).includes('data-action="compare-predict"'));
  reads.clear();
  assert.equal(readyToRecord('p06', d), true, 'a prediction that differs from the result does not block progress');
  assert.ok(pathPredictions.every(([, text]) => /수 있어/.test(text)), 'predictions speak of possibility');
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
  // 2026-12-11: a finished save reopens on the reason, not on a new reading (readings are not saved).
  const done = { ...old.drafts.p06, removed: 'frog' };
  assert.ok(!compareView(done, ui).includes('data-action="compare-read"') && compareView(done, ui).includes('data-action="compare-answer"'));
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
