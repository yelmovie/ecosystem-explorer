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
