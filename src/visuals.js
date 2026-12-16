// Shared 2D learning illustrations. Labels and interactive arrows stay in the DOM.
export const learningAssets = Object.freeze(Object.fromEntries([
  'plants', 'grasshopper', 'caterpillar', 'frog', 'sparrow', 'snake',
  'tree', 'mushroom', 'water', 'sun', 'soil', 'leaves', 'source', 'clean', 'sapling'
].map(id => [id, `./assets/learning-v2/${id}.webp`]).concat(
  // 2026-12-16: new cards for p02 (stone, air, dragonfly) and p03 (sunflower, littercap), plus a clover drawing.
  ['stone', 'air', 'dragonfly', 'sunflower', 'littercap', 'clover'].map(id => [id, `./assets/learning-v3/card-${id}.webp`]))));
const aliases = { plant: 'plants', producer: 'plants', consumer: 'frog', decomposer: 'mushroom', light: 'sun', fungi: 'mushroom', habitat: 'tree', trees: 'sapling' };
// A second drawing of some species (2026-12-11): the stages listed here show it, so neighbouring stages
// do not repeat one picture. The species and its name stay the same; only the pose differs.
const secondDrawing = new Set(['plants', 'grasshopper', 'caterpillar', 'frog', 'sparrow', 'snake', 'sun', 'water', 'leaves', 'sapling']);
const secondStages = new Set(['p03', 'p05', 'p06']);
let artStage = '';
export function setArtStage(id) { artStage = id; }
export function specimenArt(id, className = '') {
  const key = aliases[id] || id;
  if (!learningAssets[key]) throw new Error(`Unknown learning illustration: ${id}`);
  const src = secondStages.has(artStage) && secondDrawing.has(key) ? `./assets/learning-v3/alt-${key}.webp` : learningAssets[key];
  return `<img class="specimen-art ${className}" src="${src}" alt="" width="96" height="96" decoding="async" draggable="false">`;
}
export const riverScenes = Object.freeze({
  before: './assets/learning-v2/river-before.webp',
  protect: './assets/learning-v2/river-protect.webp',
  neglect: './assets/learning-v2/river-neglect.webp'
});
export const riverDescriptions = Object.freeze({
  before: '왼쪽 배수구에서 흐린 물이 들어오고, 오른쪽 잘린 나무 주변에는 숨을 곳이 적어.',
  protect: '오염 유입을 줄인 물가에 맑은 물이 흐르고, 그루터기 주변의 풀과 관목이 생물의 숨을 곳이 됐어.',
  neglect: '오염 유입이 계속되고 쓰레기가 늘었어. 잘린 나무 주변에는 맨흙이 남아 있어.'
});
export function riverArt(kind, className = '') {
  if (!riverScenes[kind]) throw new Error(`Unknown river scene: ${kind}`);
  return `<img class="river-art ${className}" src="${riverScenes[kind]}" alt="${riverDescriptions[kind]}" width="1280" height="720" decoding="async" draggable="false">`;
}
// Each cause-tracing site has its own scene so the two clues never share one picture.
const clueScenes = Object.freeze({
  pollution: ['./assets/learning-v3/clue-drain.webp', '배수구에서 흐린 물이 시냇물로 흘러들고, 물고기 두 마리가 맑은 쪽으로 헤엄쳐 가.'],
  habitat: ['./assets/learning-v3/clue-forest.webp', '나무를 베어 낸 숲 가장자리에 그루터기만 남아 있고, 작은 새가 둥지 지을 곳을 찾고 있어.']
});
export function clueArt(id, className = '') {
  const [src, alt] = clueScenes[id] || [];
  if (!src) throw new Error(`Unknown clue scene: ${id}`);
  return `<img class="river-art ${className}" src="${src}" alt="${alt}" width="1280" height="720" decoding="async" draggable="false">`;
}
// P07 card pictures, keyed by the card's wording: every card, right or wrong, carries a picture of the same weight.
const causePictures = { '오염 물질 흘려보내기': 'dump', '나무 베어 내기': 'logging', '물의 오염': 'murky', '서식처 감소': 'cleared', '물속 생물이 살기 어려워짐': 'fish', '새가 살아갈 공간이 줄어듦': 'bird' };
export function causeArt(text) {
  const id = causePictures[text];
  return id ? `<img class="cause-art" src="./assets/learning-v3/cause-${id}.webp" alt="" width="360" height="360" decoding="async" draggable="false">` : '';
}
export function restorationBoard(ids) {
  const items = [
    ['source','오염원 줄이기','새로 들어오는 오염을 줄여.'],
    ['clean','하천 청소','물가에 쌓인 쓰레기를 수거해.'],
    ['habitat','서식처 보호','숨고 살아갈 곳을 지켜.'],
    ['trees','나무 심기','훼손된 숲을 돌봐.']
  ];
  return `<div class="restoration-board" role="group" aria-label="실행한 복원 대책">${items.map(([id,label,effect])=>`<div class="restoration-piece ${ids.includes(id)?'applied':''}"><span \
class="restoration-status">${ids.includes(id)?'✓ 실행':'미실행'}</span>${specimenArt(id)}<b>${label}</b><p>${effect}</p><small>${ids.includes(id)?'이번 작전에 포함했어.':'다음에 돌볼 곳이야.'}</small></div>\
`).join('')}</div>`;
}
