// Every activity page draws, unfinished and finished, and so does every phase of the last mission (2026-12-24:
// the ending once called a helper that had been removed, which no other test noticed).
import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState } from '../src/engine.js';
import { activities } from '../src/data.js';
import { createActivityView } from '../src/activity-screen.js';

const btn = (text, action, value = '') => `<button data-action="${action}" data-value="${value}">${text}</button>`;
const draw = (route, change = () => {}) => {
  const state = initialState(); change(state);
  return createActivityView({ btn, choice: btn, icon: () => '', tag: x => x, moa: () => '', esc: x => x, missionEntry: () => '', playback: {}, state, route,
    studentState: null, hintOpen: false, designTab: 'elements', selectedSpecimen: '', selectedRole: '' }).activityPage(activities.find(a => a.id === route));
};

test('every activity page draws before and after it is finished', () => {
  for (const { id } of activities) for (const done of [false, true]) {
    const html = draw(id, s => { if (done) { s.completed = activities.map(a => a.id); s.predictions = { [id]: 'x' }; } });
    assert.match(html, /<main /, id); assert.doesNotMatch(html, /undefined|NaN|\[object/, id);
  }
});
test('the last mission draws its report, design, ending and certificate', () => {
  const page = (phase, more = []) => draw('p10', s => { s.completed = activities.map(a => a.id); Object.assign(s.drafts.p10, { phase, tested: true, shock: true, strategies: ['source', 'habitat', ...more] }); });
  for (const phase of ['report', 'design', 'ending', 'certificate']) assert.match(page(phase), new RegExp(`data-phase="${phase}"`));
  assert.match(page('ending'), /ending-scene/); assert.match(page('certificate'), /cert-paper/);
  // The certificate prints and closes (12-24): 닫기 goes back to the ending, which opens the certificate again. Both sit outside the paper.
  const [paper, actions] = page('certificate').split('certificate-actions no-print');
  assert.match(actions, /data-action="print"/); assert.match(actions, /data-action="final-phase" data-value="ending">닫기</); assert.doesNotMatch(paper, /닫기/);
  assert.match(page('ending'), /data-action="final-phase" data-value="certificate"/);
  // The line fits what was cared for: nothing is called left over when both the litter and the forest were looked after.
  assert.match(page('ending', ['clean', 'trees']), /오염 원인과 서식처를 돌봤어/); assert.match(page('ending', ['trees']), /나무를 심었어/); assert.match(page('ending', ['clean']), /쓰레기를 줄였어/);
});
test('the report says what this student did, and nothing the save does not hold', () => {
  const report = change => { const html = draw('p10', s => { s.completed = activities.map(a => a.id); change(s.drafts, s); }); return [...html.matchAll(/<h3>(.*?)<\/h3>/g)].map(m => m[1]); };
  const one = report(d => { d.p01.found = ['water', 'plant']; d.p04.log = ['decomposer:leaves', 'producer:food']; d.p05.edges = ['frog>snake']; d.p08.seen = ['neglect:before', 'protect:before', 'protect:after', 'neglect:after']; d.p09.selected = ['clean', 'source']; });
  const two = report(d => { d.p01.found = ['sun']; d.p04.log = ['producer:leaves']; d.p05.edges = ['plants>grasshopper']; d.p08.seen = ['protect:before', 'neglect:before', 'neglect:after']; d.p09.selected = ['trees', 'habitat']; });
  one.forEach((line, i) => assert.notEqual(line, two[i], line));
  assert.match(one[0], /흐르는 물/); assert.match(one[1], /버섯.*맞았어/); assert.match(two[1], /풀을.*달랐어/); assert.match(one[2], /개구리 → 뱀/);
  assert.match(one[3], /돌본 물가/); assert.match(two[3], /그대로 둔 물가/);
  assert.match(one[4], /하천 청소/);
  const paired = report(d => { d.p08.finds={neglect:0,protect:0}; });
  assert.match(paired[3], /그대로 두니 .*돌보니 .*맑은 물/);
  const empty = report(() => {}); // a save without those choices keeps the names of the records
  assert.ok(empty.includes('구성 요소 기록') && empty.includes('물가 복원 기록')); assert.doesNotMatch(empty.join(), /부터|맞았어|undefined/);
  // The record kept when the activity was finished counts, not a later replay.
  assert.match(report((d, s) => { s.evidence.p01 = { found: ['mushroom'] }; d.p01.found = ['sun']; })[0], /버섯/);
});
