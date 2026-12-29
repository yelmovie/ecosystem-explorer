import { normalizeMapHits } from './map-encounter-progress.js';
import { riverSpots, activities, foodEdges, chainEdges, organisms, strategies, finalElements, practiceActions, stagePredictions, specimens, roleCards } from './data.js';
import { restoreAchievement } from './achievement.js';
export const SAVE_KEY = 'life-web-map:mvp:v1';
export function initialState() {
  // Sound: music, effects and voices have their own switches; music and effects have a size (percent;
  // music 63 since 2026-12-05 (mix standard: music about 6 LU under a voice; 30 before), effects 100 = the level before it became adjustable).
  // `muted` now only means "all off"; it stays in the save so records and builds from before the split still read correctly.
  return { version: 1, mapRepairs: [], mapHits: {}, evidence: {}, achievement: {}, predictions: {}, completed: [], unlocked: false, muted: false, music: true, sfx: true, voice: true, musicVolume: 63, musicMix: 1, sfxVolume: 100, reduced: false, last: 'map', drafts: {
    p01: { found: [], current: '' }, p02: { groups: {}, transfer: '' }, p03: { roles: {}, transfer: '' },
    p04: { removed: 'decomposer', prediction: '', step: 0, ran: false, answer: '', restored: false, log: [] },
    p05: { edges: [], selected: '' }, p06: { removed: '', answer: '', tested: [], predict: {}, effects: {} }, p07: { row: 0, picks: {}, solved: [], impact: '' },
    p08: { policy: 'neglect', position: 0, seen: [], answer: '', care: [], finds: {} }, p09: { selected: [], back: [], ran: false, reason: '', history: [], need: '' },
    p10: { phase: 'report', elements: [], edges: [], selected: '', spots: {}, strategies: [], initialized: false, shock: false, tested: false, trials: [], practice: '', doneOn: '' }
  } };
}
// Saved records are untrusted input. Accept only small JSON trees with safe property names.
function cleanTree(value, depth = 0) {
  if (depth > 6) return null;
  if (typeof value === 'string') return value.slice(0, 400);
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? Math.max(-1, Math.min(10000, value)) : 0;
  if (Array.isArray(value)) return value.slice(0, 80).map(v => cleanTree(v, depth + 1)).filter(v => v !== null);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).slice(0, 40).filter(([k]) => /^[a-z0-9_>:-]{1,60}$/i.test(k) && !['__proto__', 'constructor', 'prototype'].includes(k)).map(([k, v]) => [k, cleanTree(v, depth + 1)]));
  return null;
}
export function restoreState(raw, record = false) {
  const base = initialState();
  if (!raw || raw.version !== 1) return base;
 base.mapRepairs=Array.isArray(raw.mapRepairs)?[...new Set(raw.mapRepairs.filter(n=>Number.isInteger(n)&&n>=0&&n<5))]:[];
  for (const key of ['unlocked', 'reduced']) base[key] = raw[key] === true;
  // An old `muted: true` turns both switches off; without it both stay on unless the new fields say otherwise.
  for (const key of ['music', 'sfx']) base[key] = raw.muted !== true && raw[key] !== false;
  // Voices followed the effects switch until 2026-11-20: a save without its own voice value keeps that.
  base.voice = raw.muted !== true && (typeof raw.voice === 'boolean' ? raw.voice : base.sfx);
  base.muted = !base.music && !base.sfx && !base.voice;
  if (Number.isFinite(raw.musicVolume)) base.musicVolume = Math.max(0, Math.min(100, Math.round(raw.musicVolume)));
  // 2026-12-06: the default size rose from 30 to 63 (mix standard). A save still at exactly the old default was never moved,
  // so it moves once; musicMix marks the save as migrated, and any other size (or 30 chosen after that) stays as it is.
  if (raw.musicMix !== 1 && raw.musicVolume === 30) base.musicVolume = 63;
  if (Number.isFinite(raw.sfxVolume)) base.sfxVolume = Math.max(0, Math.min(100, Math.round(raw.sfxVolume)));
  const records = raw.evidence && typeof raw.evidence === 'object' && !Array.isArray(raw.evidence) ? raw.evidence : {};
  // Records began 2026-11-09; mapHits (11-14), music·sfx·musicVolume (11-19), voice (11-20) and achievement (12-01) came
  // later, so a save with any of them was written with records too, even if its evidence key was removed.
  const hasRecords = records !== raw.evidence ? ['mapHits', 'music', 'sfx', 'musicVolume', 'voice', 'achievement'].some(k => Object.hasOwn(raw, k)) : true;
  const isRecord = id => Object.hasOwn(records, id) && !!records[id] && typeof records[id] === 'object' && !Array.isArray(records[id]);
  // F15 (2026-12-05): a save that keeps evidence records opens activities from those records only, so a completed flag
  // typed in by hand no longer opens the next activity. markComplete always writes both, and every load since the records
  // began fills them in, so a real save loses nothing. A save from before records existed (no evidence object) keeps its flags.
  base.completed = [...new Set(Array.isArray(raw.completed) ? raw.completed.filter(x => activities.some(a => a.id === x) && (!hasRecords || isRecord(x))) : [])];
  // F15 (2026-11-21): an activity with a saved evidence record counts as done even if its flag was lost.
  for (const { id } of activities) {
    if (isRecord(id) && !base.completed.includes(id)) base.completed.push(id);
  }
  // 2026-12-05 (L1): the prediction picked before each activity (a new key; older saves simply have none).
  const guesses = raw.predictions && typeof raw.predictions === 'object' && !Array.isArray(raw.predictions) ? raw.predictions : {};
  for (const [id, item] of Object.entries(stagePredictions)) if (Object.hasOwn(guesses, id) && item.options.some(([key]) => key === guesses[id])) base.predictions[id] = guesses[id];
  // 2026-12-01: tries and help used per activity (a new key; older saves simply have none).
  base.achievement = restoreAchievement(raw.achievement);
  base.mapHits=normalizeMapHits(raw.mapHits,[0,1,2,3,4].filter(i=>chapterDone(base,i)).map(String));
  base.last = activities.some(a => a.id === raw.last) || raw.last === 'map' ? raw.last : 'map';
  for (const [id, defaults] of Object.entries(base.drafts)) {
    const draft = cleanTree(raw.drafts?.[id]);
    if (!draft || Array.isArray(draft)) continue;
    for (const [key, val] of Object.entries(defaults)) {
      const next = draft[key];
      if (Array.isArray(val)) defaults[key] = Array.isArray(next) ? next.filter(x => typeof x === 'string') : val;
      else if (val && typeof val === 'object') defaults[key] = next && typeof next === 'object' && !Array.isArray(next) ? Object.fromEntries(Object.entries(next).filter(([, v]) => typeof v === 'string' || typeof v === 'number')) : val;
      else if (typeof next === typeof val) defaults[key] = next;
    }
  }
  base.drafts.p04.step = Math.max(0, Math.min(2, Math.floor(base.drafts.p04.step)));
  const observationIds=['plant','water','sun','mushroom'];
  base.drafts.p01.found=[...new Set(base.drafts.p01.found.filter(x=>observationIds.includes(x)))];
  if(!observationIds.includes(base.drafts.p01.current))base.drafts.p01.current='';
  base.drafts.p02.groups=Object.fromEntries(Object.entries(base.drafts.p02.groups).filter(([k,v])=>specimens.some(s=>s.id===k)&&['living','nonliving'].includes(v)));
  if(!['living','nonliving'].includes(base.drafts.p02.transfer))base.drafts.p02.transfer='';
  base.drafts.p03.roles=Object.fromEntries(Object.entries(base.drafts.p03.roles).filter(([k,v])=>roleCards.some(c=>c.id===k)&&['producer','consumer','decomposer'].includes(v)));
  // 2026-12-16: p02 and p03 gained cards. A stage finished with the earlier cards keeps its finished look:
  // the cards added later are shown in their boxes instead of coming back to the tray.
  {const g=base.drafts.p02.groups,old=['tree','frog','mushroom','water','sun','soil'];
    if((base.drafts.p02.transfer==='nonliving'||base.completed.includes('p02'))&&old.every(id=>g[id]===specimens.find(s=>s.id===id).type))for(const s of specimens)g[s.id]??=s.type;
    const r=base.drafts.p03.roles;
    if((raw.drafts?.p03?.transfer==='decomposer'||base.completed.includes('p03'))&&['producer','consumer','decomposer'].every(id=>r[id]===id))for(const c of roleCards)r[c.id]??=c.role;}
  if (!['producer', 'consumer', 'decomposer'].includes(base.drafts.p04.removed)) base.drafts.p04.removed = 'decomposer';
  for(const key of ['prediction','answer'])if(!['food','plants','leaves'].includes(base.drafts.p04[key]))base.drafts.p04[key]='';
  if(!['grasshopper','frog'].includes(base.drafts.p06.removed))base.drafts.p06.removed='';
  base.drafts.p06.tested=[...new Set(base.drafts.p06.tested.filter(x=>['grasshopper','frog'].includes(x)))];
  base.drafts.p06.predict=Object.fromEntries(Object.entries(base.drafts.p06.predict).filter(([k,v])=>['grasshopper','frog'].includes(k)&&['A','B','both'].includes(v)));
  // 2026-12-22: only right picks are kept (frog: one arrow from 메뚜기, snake: two). Older saves simply have none.
  base.drafts.p06.effects=Object.fromEntries(Object.entries(base.drafts.p06.effects).filter(([k,v])=>({frog:'direct',snake:'indirect'})[k]===v));
  if(!['pollution','habitat'].includes(base.drafts.p07.impact))base.drafts.p07.impact='';
  base.drafts.p09.history=base.drafts.p09.history.slice(-3).filter(x=>{try{const ids=JSON.parse(x);return Array.isArray(ids)&&ids.length<=3&&ids.every(id=>strategies.some(s=>s.id===id));}catch{return false;}});
  if(!['water','habitat','forest','none'].includes(base.drafts.p09.need))base.drafts.p09.need='';
  if(base.drafts.p03.transfer!=='decomposer')base.drafts.p03.transfer='';
  base.drafts.p07.solved=[...new Set(base.drafts.p07.solved.filter(x=>['0','1'].includes(x)))];
  base.drafts.p07.row=base.drafts.p07.solved.includes('0')?1:0; // the second case opens when the first is solved
  base.drafts.p07.picks=Object.fromEntries(Object.entries(base.drafts.p07.picks).filter(([k,v])=>['action','change','impact'].includes(k)&&[0,1].includes(v)));
  base.drafts.p08.position = Math.max(0, Math.min(100, base.drafts.p08.position));
  base.drafts.p08.seen=[...new Set(base.drafts.p08.seen.filter(x=>['neglect:before','neglect:after','protect:before','protect:after'].includes(x)))];
  const river=base.drafts.p08;
  if (!['neglect', 'protect'].includes(river.policy)) river.policy = 'neglect';
  if (river.answer !== 'evidence') river.answer='';
  // Keep observations made with the former separate timelines, including completed saves.
  const oldVisit = !Array.isArray(raw.drafts?.p08?.care) && river.seen.includes('protect:after');
  river.care = ['water','trees'].filter(k => oldVisit || river.answer || river.care.includes(k));
  if (river.answer) river.position=100;
  if (river.care.length<2) river.position=0;
  river.finds=Object.fromEntries(['neglect','protect'].filter(k=>river.seen.includes(k+':after') && Number.isInteger(river.finds[k]) && riverSpots[k][river.finds[k]]).map(k=>[k,river.finds[k]]));
  if (!['report', 'design', 'ending', 'certificate'].includes(base.drafts.p10.phase)) base.drafts.p10.phase = 'report';
  if (!practiceActions.some(action => action.id === base.drafts.p10.practice)) base.drafts.p10.practice = '';
  base.drafts.p05.edges = base.drafts.p05.edges.filter(e => foodEdges.includes(e));
  base.drafts.p10.edges = base.drafts.p10.edges.filter(e => foodEdges.includes(e));
  for(const draft of [base.drafts.p05,base.drafts.p10]){draft.edges=[...new Set(draft.edges)];if(!organisms.some(o=>o.id===draft.selected))draft.selected='';}
  base.drafts.p10.elements = [...new Set(base.drafts.p10.elements.filter(e => finalElements.some(x => x.id === e)))];
  base.drafts.p10.spots = Object.fromEntries(Object.entries(raw.drafts?.p10?.spots || {}).filter(([id, at]) => finalElements.some(x => x.id === id) && Array.isArray(at) && at.length === 2 && at.every(n => typeof n === 'number' && n >= 0 && n <= 100)));
  for (const arr of [base.drafts.p09.selected, base.drafts.p10.strategies]) {
    const valid = [...new Set(arr.filter(id => strategies.some(s => s.id === id)))];
    arr.splice(0, arr.length, ...valid);
  }
  // 2026-12-24: who came back to the river (p09), in an order the food chain allows. A river finished before this field
  // existed opens as finished; an older unfinished one keeps the places it had chosen and calls the living things next.
  {const p09=base.drafts.p09,seen=p09.back;p09.back=[];for(const id of base.completed.includes('p09')?backIds:seen)comeBack(p09,id);}
  // A half-done draft must never open on a screen without a next step (a damaged save); records are left as they were written.
  if(!record){const{p04,p06,p09}=base.drafts,open=id=>!base.completed.includes(id);
    if(open('p04')&&p04.step<2)p04.restored=false;
    if(open('p06')&&p06.tested.length<2)p06.answer='';
    if(open('p09')){if(!placeReady(p09))p09.back=[];if(!p09.selected.includes(p09.reason))p09.reason='';}
    // 2026-12-25: a half-done design of the old workbench (it set `initialized`, and its web and plans came from p05/p09)
    // keeps its light, water, soil and trials; the living things are put into the glass by hand.
    const {p10}=base.drafts;
    if(open('p10')&&p10.initialized)Object.assign(p10,{elements:p10.elements.filter(id=>garden.world.includes(id)),spots:{},strategies:[],shock:false,initialized:false});
    if(open('p10'))linkFood(p10);}
  for (const id of base.completed) {
    const saved = raw.evidence?.[id];
    // Legacy records retain their last saved evidence, without inventing past answers.
    base.evidence[id] = saved && typeof saved === 'object'
      ? restoreState({ version: 1, drafts: { [id]: saved } }, true).drafts[id]
      : JSON.parse(JSON.stringify(base.drafts[id]));
  }
  return base;
}
export function accessible(state, id) {
  const i = activities.findIndex(a => a.id === id);
  return i >= 0 && (state.unlocked || i === 0 || state.completed.includes(activities[i - 1].id));
}
export function evidenceCount(state) { return ['p02', 'p04', 'p06', 'p08', 'p09'].filter(id => state.completed.includes(id)).length; }
export function chapterDone(state, i) { return state.completed.includes(activities[i * 2 + 1].id); }
// P09 (2026-12-24): the river is ready when the cause is stopped, the litter is gone and there is a home; then each
// living thing can return only after its food. The mushroom lives on the dead stumps, so it may come at any time.
export const eats = Object.fromEntries(chainEdges.map(e => e.split('>').reverse()));
export const backIds = ['plants', ...Object.keys(eats), 'mushroom'];
export const placeReady = d => ['source', 'clean', 'trees'].every(id => d.selected.includes(id));
export const allBack = d => backIds.every(id => d.back.includes(id));
export const canReturn = (id, back) => backIds.includes(id) && (!eats[id] || back.includes(eats[id]));
export function comeBack(d, id) {
  if (d.back.includes(id) || !canReturn(id, d.back)) return false;
  d.back.push(id);
  if (allBack(d)) d.ran = true;
  return true;
}
export function reachable(edges, selected = organisms.map(o => o.id), removed = '') {
  const live = new Set(selected.filter(id => id !== removed));
  const reached = new Set(live.has('plants') ? ['plants'] : []);
  let changed = true;
  while (changed) {
    changed = false;
    for (const e of edges.filter(e => foodEdges.includes(e))) {
      const [a, b] = e.split('>');
      if (live.has(a) && live.has(b) && reached.has(a) && !reached.has(b)) { reached.add(b); changed = true; }
    }
  }
  return reached;
}
// P10 the glass ecosystem (2026-12-25). What goes in, in the order the stage offers it.
export const garden = { world: ['light', 'water', 'soil'], chain: ['plants', 'grasshopper', 'frog', 'snake'], friends: ['caterpillar', 'sparrow', 'fungi'], care: ['source', 'habitat'] };
export function finalCheck(draft) {
  const reached = reachable(draft.edges, draft.elements, draft.shock ? 'grasshopper' : '');
  return { success: [...garden.world, 'plants', 'fungi'].every(x => draft.elements.includes(x)) && ['frog', 'sparrow', 'snake'].every(x => reached.has(x)) && garden.care.every(x => draft.strategies.includes(x)) };
}
// d.shock: the web held without the grasshopper. A design finished in the old workbench is done too.
export function gardenStep(d) {
  const lacks = ids => ids.some(id => !d.elements.includes(id));
  if (d.shock && finalCheck(d).success) return 'done';
  if (lacks(garden.world)) return 'world';
  if (lacks(garden.chain)) return 'chain';
  if (lacks(garden.friends)) return d.trials.some(t => t.startsWith('흔들기')) ? 'friends' : 'first';
  return d.shock ? 'care' : 'shake';
}
const foodsOf = id => foodEdges.filter(e => e.endsWith(`>${id}`)).map(e => e.split('>')[0]);
// Living things find their food by themselves: every pair that is in the glass is joined.
export function linkFood(d) { d.edges = foodEdges.filter(e => e.split('>').every(id => d.elements.includes(id))); }
// Animals in the glass with nothing to eat there (gone: who has left).
export const hungry = (d, gone = []) => d.elements.filter(id => !gone.includes(id) && foodsOf(id).length && !foodsOf(id).some(f => d.elements.includes(f) && !gone.includes(f)));
// Who runs out of food after one is gone, wave by wave: [['frog'], ['snake']].
export function leavesWithout(d, first) {
  const gone = [first], waves = [];
  for (let wave; (wave = hungry(d, gone)).length;) { waves.push(wave); gone.push(...wave); }
  return waves;
}
