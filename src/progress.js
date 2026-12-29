import { specimens, roles, roleCards, foodEdges, organisms, riverSpots } from './data.js';
import { placeReady, allBack, gardenStep } from './engine.js';

// Readiness is shared by automatic recording and explicit review. It never mutates a draft.
// 2026-12-11 (Q4): p04 asks for two roles taken out and explained. It reads what the save already keeps (p04 log: one
// entry per explained try).
export const rolesTried = d => new Set((d.log || []).map(x => String(x).split(':')[0])).size;
// shortcut: readings checked on screen (p06 「which model kept a path」) are not saved; after a reload the current
// removal is read again. Keys look like 'p06:frog'. Upgrade to a saved field only if the save format may change.
export const reads = new Set();
// 2026-12-26: in p02 p03 p05 p07 a wrong try shuts the choices until the clue has been looked at again; time never opens them.
// What has to be looked at is kept here as 'p05:again:frog': not saved, and gone with another record or a new try.
export const again = id => [...reads].filter(k => k.startsWith(`${id}:again:`)).map(k => k.slice(id.length + 7));
export const lookAgain = (id, ...what) => what.forEach(w => reads.add(`${id}:again:${w}`));
export const looked = (id, what) => reads.delete(`${id}:again:${what}`);
export const forget = id => { for (const k of [...reads]) if (k.startsWith(id + ':')) reads.delete(k); };
// The choices that stay shut now, as a selector ('' = none). A returned p03 card opens by being picked up, so nothing is shut there.
export function shutChoices(id) {
  const back = again(id);
  if (!back.length) return '';
  switch (id) {
    case 'p02': return back.map(x => x === 'seawater' ? '[data-action="transfer"],[data-item="seawater"]' : `[data-action="specimen-pick"][data-value="${x}"]`).join();
    case 'p03': return back.includes('mold') ? '[data-action="role-transfer"]' : '';
    case 'p05': return '.web-node';
    case 'p07': return '[data-action="cause-pick"]';
    default: return '';
  }
}
// A trial shows the same change in both models. Each learner decision has its own stage.
export const effectAnswers = { frog: 'direct', snake: 'indirect' };
const effectsCompared = d => d.answer === 'paths' || Object.entries(effectAnswers).every(([k, v]) => d.effects?.[k] === v);
export const p06Unread = d => d.answer !== 'paths' && d.tested.includes(d.removed)
  && !(d.removed === 'grasshopper' && effectsCompared(d)) && !reads.has('p06:' + d.removed);
export const p06Effects = d => d.tested.includes('grasshopper') && !p06Unread(d) && !effectsCompared(d);
export function p06Step(d) {
  if (d.answer === 'paths') return 'done';
  if (!d.tested.includes('grasshopper')) return 'predict';
  if (p06Unread(d)) return 'orb';
  if (!effectsCompared(d)) return 'effects';
  return d.tested.includes('frog') ? 'why' : 'rescue';
}

// A prediction is never graded. Wrong choices and stale taps cannot advance a trial.
export function comparePick(d, action, value) {
  const step = p06Step(d);
  if (step === 'predict' && action === 'compare-predict' && ['A','B','both'].includes(value)) {
    d.predict.grasshopper = value;
    d.removed = 'grasshopper';
  } else if (step === 'effects' && action === 'compare-effect') {
    if (value !== 'frog') return 'retry';
    // The selected order names both the direct and the indirect recipient.
    d.effects = { ...effectAnswers };
    return 'correct';
  } else if (step === 'rescue' && action === 'compare-rescue') {
    if (value === 'frog' || !foodEdges.includes(value + '>snake')) return 'retry';
    d.removed = 'frog';
  } else if (step === 'why' && action === 'compare-answer') {
    if (value !== 'paths') return 'retry';
    d.answer = value;
    return 'correct';
  } else return 'ignore';
  d.tested.push(d.removed);
  reads.delete('p06:' + d.removed);
  return 'trial';
}

// Both scenes share one clock. One actual observation in each scene is enough.
export const riverReady = d => d.care?.includes('water') && d.care.includes('trees');
export const riverFound = (d,policy) => riverSpots[policy]?.[d.finds?.[policy]];
export const riverRead = (d,policy) => d.answer === 'evidence' || !!riverFound(d,policy);
export const riverReading = (d,policy=d.policy) => riverReady(d) && d.position===100 &&
  d.seen.includes(policy+':after') && !riverRead(d,policy);
export function moveRiverClock(d,value) {
  if (!riverReady(d) || !Number.isFinite(value)) return;
  d.position=value>=98?100:Math.max(0,Math.round(value));
  for(const p of ['neglect','protect']){
    for(const step of d.position===100?['before','after']:['before']){
      const id=p+':'+step;
      if(!d.seen.includes(id))d.seen.push(id);
    }
  }
}
export function observeRiver(d,policy,spot) {
  if(!spot || !riverReading(d,policy))return false;
  const index=riverSpots[policy].indexOf(spot);
  if(index<0)return false;
  d.finds[policy]=index;
  if(['neglect','protect'].every(p=>riverRead(d,p)))d.answer='evidence';
  return true;
}
export function readyToRecord(id, d) {
  if (!d) return false;
  switch (id) {
    case 'p01': return d.found.length === 4;
    case 'p02': return specimens.every(s => d.groups[s.id] === s.type) && d.transfer === 'nonliving';
    case 'p03': return roleCards.every(c => d.roles[c.id] === c.role) && d.transfer === 'decomposer';
    case 'p04': return d.ran && d.restored && d.step === 2 && d.answer === roles.find(r => r.id === d.removed)?.prediction && rolesTried(d) >= 2;
    case 'p05': return foodEdges.every(e => d.edges.includes(e));
    case 'p06': return ['grasshopper', 'frog'].every(id => d.tested.includes(id)) && d.answer === 'paths';
    case 'p07': return ['0', '1'].every(id => d.solved.includes(id));
    case 'p08': return ['neglect:before', 'neglect:after', 'protect:before', 'protect:after'].every(id => d.seen.includes(id)) && d.answer === 'evidence';
    case 'p09': return d.ran && placeReady(d) && allBack(d) && d.selected.includes(d.reason);
    default: return false;
  }
}

// Where the student is inside an activity, for the 「n/m」 chip in the guide line: steps done out of all steps.
// Counted from the draft only (nothing is saved for it). A wrong answer is never kept in a draft, so it never counts.
export function activityProgress(id, d) {
  if (!d) return [0, 1];
  const n = list => [list.filter(Boolean).length, list.length];
  switch (id) {
    case 'p01': return [d.found.length, 4];
    case 'p02': return n([...specimens.map(s => !!d.groups[s.id]), d.transfer === 'nonliving']);
    case 'p03': return n([...roleCards.map(c => !!d.roles[c.id]), d.transfer === 'decomposer']);
    case 'p04': { const t = rolesTried(d); return n([t >= 1 || !!d.prediction, t >= 1 || d.ran, t >= 1, t >= 2 || (t >= 1 && d.ran), t >= 2]); }
    case 'p05': return n(foodEdges.map(e => d.edges.includes(e)));
    case 'p06': return n([d.tested.includes('grasshopper'), d.tested.includes('grasshopper') && effectsCompared(d), d.tested.includes('frog'), d.answer === 'paths']);
    case 'p07': return n(['0', '1'].map(row => d.solved.includes(row)));
    case 'p08': return d.answer==='evidence'?[5,5]:n([d.care?.includes('water'),d.care?.includes('trees'),
      ['neglect','protect'].every(p=>d.seen.includes(p+':after')), riverRead(d,'neglect'),riverRead(d,'protect')]);
    case 'p09': return n([...['source', 'clean', 'trees'].map(k => d.selected.includes(k)), allBack(d), readyToRecord('p09', d)]);
    case 'p10': return [['world', 'chain', 'first', 'friends', 'shake', 'care', 'done'].indexOf(gardenStep(d)), 6];
    default: return [0, 1];
  }
}

// id: the activity; a card that came back is not picked up for the student before it has been looked at again.
export function nextUnplaced(items, placements, id = '') {
  return items.find(item => !placements[item.id] && !reads.has(`${id}:again:${item.id}`))?.id || '';
}

export function nextConnection(edges, from, to, active = organisms.map(o => o.id)) {
  const hasNext = id => foodEdges.some(edge => edge.startsWith(`${id}>`) && active.includes(edge.split('>')[1]) && !edges.includes(edge));
  return hasNext(from) ? from : hasNext(to) ? to : '';
}
