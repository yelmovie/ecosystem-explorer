// One trace on each board. Stop at the last available organism if the next link is broken.
import { chainEdges, foodEdges } from './data.js';
export const orbEdges = { A: chainEdges, B: foodEdges };
export function orbRoute(web, missing) {
  const path = ['plants'];
  while (path.at(-1) !== 'snake') {
    const next = orbEdges[web].find(edge => edge.startsWith(path.at(-1) + '>') && !edge.endsWith('>' + missing));
    if (!next) break;
    path.push(next.split('>')[1]);
  }
  return path;
}

// Only the visible trial may advance. Navigation, replay and record changes dispose the timer.
export function mountOrbTrial({ reduced, finish, sound }) {
  const timers = [];
  if (!reduced) {
    timers.push(setTimeout(() => sound('connect'), 620), setTimeout(() => sound('discover'), 1530));
  }
  timers.push(setTimeout(finish, reduced ? 0 : 1820));
  return { dispose() { timers.forEach(clearTimeout); } };
}

// Existing recordings remain available to the voice catalogue.
export const orbLines = {
  fed: '뱀까지 도착! 양분은 먹히는 생물에서 먹는 생물로 옮겨 가.',
  again: '한 생물이 사라졌어. 구슬이 뱀까지 갈 수 있을까?',
  stuck: '길이 끊겼어! 뒤에 있는 동물들이 배고파.',
  way: '도착! 다른 먹이 길이 남아 있었어.',
};
