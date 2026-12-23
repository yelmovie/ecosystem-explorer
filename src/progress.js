import { specimens, roles, roleCards, foodEdges, organisms } from './data.js';
import { placeReady, allBack } from './engine.js';

// Readiness is shared by automatic recording and explicit review. It never mutates a draft.
// 2026-12-11 (Q4): p04 asks for two roles taken out and explained. It reads what the save already keeps (p04 log: one
// entry per explained try).
export const rolesTried = d => new Set((d.log || []).map(x => String(x).split(':')[0])).size;
// shortcut: readings checked on screen (p06 「which model kept a path」) are not saved; after a reload the current
// removal is read again. Keys look like 'p06:frog'. Upgrade to a saved field only if the save format may change.
export const reads = new Set();
// P06: after each removal the nutrient orb is carried through both webs, unless the reason is already chosen (a finished or
// reopened save).
export const p06Unread = d => ['grasshopper', 'frog'].includes(d.removed) && d.answer !== 'paths' && !reads.has('p06:' + d.removed);
// Then two organisms are compared for 메뚜기: 개구리 (one arrow away, a direct effect) and 뱀 (two arrows, an indirect one).
// Only right picks are saved. A save that already chose the reason is not asked.
export const effectAnswers = { frog: 'direct', snake: 'indirect' };
const effectsCompared = d => d.answer === 'paths' || Object.entries(effectAnswers).every(([k, v]) => d.effects?.[k] === v);
export const p06Effects = d => d.tested.includes('grasshopper') && !p06Unread(d) && !effectsCompared(d);
// Where the student is: intro (carry the orb once with everyone there) → predict → remove → orb → effects → predict → remove → orb → why → done
export const p06Next = d => ['grasshopper', 'frog'].find(id => !d.tested.includes(id));
export function p06Step(d) {
  if (d.answer === 'paths') return 'done';
  if (p06Unread(d)) return 'orb';
  if (p06Effects(d)) return 'effects';
  const next = p06Next(d);
  if (!next) return 'why';
  if (d.predict?.[next]) return 'remove';
  return next === 'grasshopper' && !reads.has('p06:intro') ? 'intro' : 'predict';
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
    case 'p08': return n([...['neglect:before', 'neglect:after', 'protect:before', 'protect:after'].map(k => d.seen.includes(k)), d.answer === 'evidence']);
    case 'p09': return n([...['source', 'clean', 'trees'].map(k => d.selected.includes(k)), allBack(d), readyToRecord('p09', d)]);
    case 'p10': return [['report', 'design', 'ending', 'certificate'].indexOf(d.phase) + 1, 4];
    default: return [0, 1];
  }
}

export function nextUnplaced(items, placements) {
  return items.find(item => !placements[item.id])?.id || '';
}

export function nextConnection(edges, from, to, active = organisms.map(o => o.id)) {
  const hasNext = id => foodEdges.some(edge => edge.startsWith(`${id}>`) && active.includes(edge.split('>')[1]) && !edges.includes(edge));
  return hasNext(from) ? from : hasNext(to) ? to : '';
}

// Copy only a completed, still valid web; keep environmental choices and existing work.
export function importFoodWeb(state) {
  if (!state.completed.includes('p05') || !readyToRecord('p05', state.drafts.p05)) return false;
  const d = state.drafts.p10;
  d.elements = [...new Set([...d.elements, ...organisms.map(o => o.id)])];
  d.edges = [...new Set([...d.edges, ...state.drafts.p05.edges.filter(e => foodEdges.includes(e))])];
  d.selected = '';
  d.tested = false;
  return true;
}
