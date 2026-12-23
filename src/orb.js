// P06 「양분 구슬」 (2026-12-24): one glowing nutrient orb is carried along the food arrows of A (a single chain) and B (a web),
// first with everyone there, then with one organism gone. Where it can still go is what the student compares.
// shortcut: how far an orb has got is not saved (like `reads`); after a reload it starts at 식물 again.
import { chainEdges, foodEdges } from './data.js';
export const orbEdges = { A: chainEdges, B: foodEdges };
const fresh = removed => ({ removed, A: ['plants'], B: ['plants'], stuck: '', hop: '' });
let state = fresh('');
export const orbState = removed => (state.removed === removed ? state : (state = fresh(removed)));
export const orbReset = () => { state = fresh(state.removed); };
const waysFrom = (web, from) => orbEdges[web].filter(e => e.startsWith(from + '>')).map(e => e.split('>')[1]);
// moved · done (reached 뱀) · stuck (every arrow from here leads to the gap) · gone (this way is empty, another is not) · no (no arrow)
export function orbMove(removed, web, to) {
  const st = orbState(removed), path = st[web], from = path.at(-1), ways = waysFrom(web, from);
  st.hop = '';
  if (from === 'snake' || st.stuck === web) return 'over';
  if (ways.every(id => id === removed)) { st.stuck = web; st.hop = web; return 'stuck'; }
  if (!ways.includes(to)) return 'no';
  if (to === removed) return 'gone';
  path.push(to); st.hop = web;
  return to === 'snake' ? 'done' : 'moved';
}
export const orbEnded = (removed, web) => { const st = orbState(removed); return st.stuck === web || st[web].at(-1) === 'snake'; };
// The next move for the teacher's auto-play: any living organism an arrow leads to, else the gap itself.
export function orbNext(removed, webs = ['A', 'B']) {
  const web = webs.find(w => !orbEnded(removed, w));
  if (!web) return '';
  const ways = waysFrom(web, orbState(removed)[web].at(-1));
  return `${web}:${ways.find(id => id !== removed) || ways[0]}`;
}
export const orbLines = {
  fed: '뱀까지 도착! 양분은 먹히는 생물에서 먹는 생물로 옮겨 가.',
  again: '한 생물이 사라졌어. 구슬이 뱀까지 갈 수 있을까?',
  stuck: '길이 끊겼어! 뒤에 있는 동물들이 배고파.',
  way: '도착! 다른 먹이 길이 남아 있었어.',
};
