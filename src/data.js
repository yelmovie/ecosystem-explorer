export const chapters = [
  { name: '이상 신호를 찾아서', place: '관찰의 물가', icon: 'search', color: '#5d9d69', evidence: '구성 요소 기록', summary: '생물과 비생물 요소가 함께 생태계를 이뤄.', reward: '생태계를 이루는 것들의 기록', x: 26, y: 61 },
  { name: '저마다의 역할', place: '양분의 정원', icon: 'leaf', color: '#c39345', evidence: '역할 실험 기록', summary: '생산자·소비자·분해자는 서로 영향을 줘.', reward: '역할을 없앴을 때의 변화', x: 39, y: 32 },
  { name: '이어지는 생명의 그물', place: '연결의 초원', icon: 'web', color: '#4b9aab', evidence: '먹이 관계 기록', summary: '먹이 경로가 이어지면 다른 먹이를 이용할 수도 있어.', reward: '먹이그물과 대체 먹이의 증거', x: 62, y: 39 },
  { name: '변화에는 이유가 있어', place: '시간의 습지', icon: 'clock', color: '#a386b8', evidence: '환경 변화 기록', summary: '원인을 줄이고 서식처를 지키는 행동이 필요해.', reward: '원인과 시간 변화의 증거', x: 73, y: 64 },
  { name: '우리가 만드는 내일', place: '복원의 연구소', icon: 'flag', color: '#ce9851', evidence: '물가 복원 기록', summary: '원인을 막고 살 곳을 만들면 생물이 돌아와.', reward: '되살린 물가와 최종 설계', x: 49, y: 76 },
];
export const activities = [
  ['흔적을 자세히 살펴봐', '물가에 도착했어. 곳곳을 조사하고, 눈으로 확인한 특징을 기록하자.', '관찰'],
  ['무엇이 생태계를 이룰까?', '찾아낸 것들을 기준에 따라 나누고, 다른 장소에도 같은 기준을 적용해 봐.', '분류'],
  ['양분은 어디에서 올까?', '생물이 양분을 얻는 흔적을 읽고, 세 가지 역할을 찾아보자.', '조사'],
  ['한 역할이 사라진다면?', '먼저 예상하고, 한 가지 역할만 없애 본 뒤 변화를 비교해 봐.', '실험'],
  ['끊어진 먹이 관계를 이어 줘', '먹히는 생물, 먹는 생물 순서로 눌러. 화살표는 양분이 이동하는 방향이야.', '연결'],
  ['다른 먹이 길이 남아 있을까?', '양분 구슬을 뱀까지 옮겨 봐. 한 생물이 사라지면 어떻게 될까?', '비교'],
  ['변화의 원인을 추적해', '현장 단서를 읽고 인간의 활동부터 생물에게 생긴 영향까지 이어 봐.', '추론'],
  ['시간이 흐르면 어떻게 될까?', '같은 장소의 전후를 비교해. 우리의 행동에 따라 달라지는 것도 찾아보자.', '관찰'],
  ['물가 되살리기', '지금까지 배운 것으로 물가를 되살리자! 먼저 어디를 도와줄까?', '복원'],
  ['생명의 그물 지도를 완성해', '조사 기록을 바탕으로 새 생태계를 만들고, 변화를 견디는지 시험해 보자.', '최종 미션'],
].map(([title, desc, verb], i) => ({ id: `p${String(i + 1).padStart(2, '0')}`, title, desc, verb, chapter: Math.floor(i / 2) }));
// x, y: where the thing sits in the pond picture itself (fractions of the picture, see .observe-scene in activity-polish.css).
// look: what the magnifier shows. proof: the evidence said back after a right answer. retry: three steps that never give the answer.
export const observations = [
  { id: 'plant', name: '물가의 풀', emoji: '🌱', x: 68, y: 44, look: 'obs-plant', text: '잎 사이에서 작은 새잎이 올라왔어.', choices: ['자라면서 새잎이 생겨.', '햇빛처럼 스스로 빛나.', '바람에 흔들리니 살아 있어.'], correct: 0,
    why: { 1: '풀잎이 빛을 내는 모습이 보였어? 큰 그림을 다시 봐.', 2: '흔들리는 건 바람 때문이야. 풀에게서 새로 생긴 것을 찾아봐.' },
    proof: '새잎이 올라온 건 풀이 자라고 있다는 증거야.',
    retry: ['큰 그림에서 풀 한가운데를 다시 봐. 무엇이 새로 보여?', '어제는 없던 잎이 오늘 생겼다면, 풀에게 무슨 일이 일어난 걸까?', '풀은 빛을 내지 않아. 새잎이 생긴 까닭을 말하는 보기를 찾아봐.'] },
  { id: 'water', name: '흐르는 물', emoji: '💧', x: 33, y: 60, look: 'obs-water', text: '돌 사이로 물이 흐르고, 물가에 풀이 자라고 있어.', choices: ['흐르니까 동물이야.', '생물이 살아가는 데 필요한 환경이야.', '소리가 나니까 살아 있어.'], correct: 1,
    why: { 0: '흐르는 건 움직임일 뿐이야. 물이 자라거나 새끼를 낳는 모습이 보였어?', 2: '물소리는 물이 돌에 부딪혀서 나. 물이 자라는지 생각해 봐.' },
    proof: '물은 흐르지만 자라지 않아. 물가의 풀은 이 물이 있어야 살아.',
    retry: ['큰 그림에서 물과 물가의 풀을 함께 봐.', '물이 새잎을 내거나 자라는 모습이 보였어? 풀과 견줘 봐.', '움직인다고 모두 살아 있는 건 아니야. 물가의 풀에게 물이 어떤 것인지 생각해 봐.'] },
  { id: 'sun', name: '햇빛', emoji: '☀️', x: 51, y: 33, look: 'obs-sun', text: '밝은 곳에서 풀잎이 빛을 받고 있어.', choices: ['식물이 양분을 만드는 데 쓰여.', '빛이 밝으니 살아 있어.', '햇빛이 풀을 먹고 따뜻해져.'], correct: 0,
    why: { 1: '밝다고 살아 있는 건 아니야. 빛이 자라는 모습이 보였어?', 2: '햇빛은 무엇을 먹지 않아. 빛을 받는 풀잎이 무엇을 하는지 봐.' },
    proof: '햇빛은 자라지 않아. 풀잎은 이 빛을 받아 양분을 만들어.',
    retry: ['큰 그림에서 빛이 어디에 닿는지 봐.', '빛이 자라거나 새잎을 내는 모습이 보였어? 빛을 받는 풀잎과 견줘 봐.', '밝다고 살아 있는 건 아니야. 풀잎이 빛을 받아 무엇을 하는지 말하는 보기를 찾아봐.'] },
  { id: 'mushroom', name: '죽은 나무의 버섯', emoji: '🍄', x: 85, y: 73, look: 'obs-mushroom', text: '죽은 나무에 버섯이 자라고, 나무는 잘게 부서지고 있어.', choices: ['움직이지 않아 생물이 아니야.', '자라며 죽은 나무를 분해하는 생물이야.', '나무의 한 부분이라 생물이 아니야.'], correct: 1,
    why: { 0: '풀과 버섯은 자리를 옮기지 않아도 어떤 변화가 보였지? 새잎이 올라온 풀과 버섯이 자란 죽은 나무를 다시 살펴봐.', 2: '버섯은 나무 위에서 따로 자라났어. 버섯이 없는 곳의 나무와 견줘 봐.' },
    proof: '버섯은 움직이지 않아도 자라. 버섯이 자란 곳의 죽은 나무는 잘게 부서지고 있었지.',
    // A wrong pick points back to what was seen: the grass and the mushroom, neither of which moves.
    retry: ['풀과 버섯은 자리를 옮기지 않아도 어떤 변화가 보였지? 새잎이 올라온 풀과 버섯이 자란 죽은 나무를 다시 살펴봐.', '풀도 움직이지 않았어. 그래도 풀에게서 무엇을 찾았는지 떠올려 봐.', '큰 그림에서 버섯 아래의 나무를 봐. 버섯이 없는 곳과 무엇이 달라?'] },
];
export const specimens = [
  { id: 'tree', name: '나무', emoji: '🌳', type: 'living' }, { id: 'frog', name: '개구리', emoji: '🐸', type: 'living' },
  { id: 'mushroom', name: '버섯', emoji: '🍄', type: 'living' }, { id: 'water', name: '물', emoji: '💧', type: 'nonliving' },
  { id: 'sun', name: '햇빛', emoji: '☀️', type: 'nonliving' }, { id: 'soil', name: '흙', emoji: '⛰️', type: 'nonliving' },
  // 2026-12-16: four more cards so the two boxes hold five each (비생물 요소: 햇빛·공기·물·흙·돌).
  { id: 'sparrow', name: '참새', emoji: '🐦', type: 'living' }, { id: 'stone', name: '돌', emoji: '🪨', type: 'nonliving' },
  { id: 'dragonfly', name: '잠자리', emoji: '🪰', type: 'living' }, { id: 'air', name: '공기', emoji: '💨', type: 'nonliving' },
];
// P03 +1: the same three roles in a new place (2022 교과서: 곰팡이·세균·버섯 = 분해자). why: the first hint for each wrong pick.
export const roleTransfer = { answer: 'decomposer', text: '오래된 빵에 곰팡이가 피었고, 곰팡이가 핀 곳은 물러져 부서지고 있어.',
  why: { producer: '곰팡이에 푸른 잎이 있어? 햇빛을 받아 양분을 만드는 모습이 보였는지 떠올려 봐.', consumer: '곰팡이가 무엇을 잡아먹는 모습이 보였어? 곰팡이가 붙은 빵이 어떻게 됐는지 봐.' },
  hint: '앞에서 본 버섯 카드와 견줘 봐. 버섯이 자란 죽은 나무는 어떻게 됐었지?', last: '곰팡이도 버섯처럼 죽은 것이나 오래된 음식에 붙어 자라. 버섯은 어느 역할이었지?',
  success: '곰팡이는 빵을 분해하며 양분을 얻어. 버섯처럼 분해자야.' };
export const seawaterFeedback = {
  retry: '지금 나누는 것은 바닷물 자체야. 그 안에 사는 생물과 구분해 봐.',
  hint: '앞에서 분류한 물 카드와 비교해. 바닷물 자체와 그 안에 사는 생물을 구분해서 생각해 봐.',
  last: '물 카드를 어느 상자에 놓았는지 봐. 바닷물도 물이니, 물이 스스로 자라는지 떠올려 봐.',
  success: '바닷물 자체는 비생물 요소야.\n그 안에는 작은 생물이 살 수 있어.\n그 생물은 생물 요소로 나눠.'
};
// clue: what was seen, in words that are not the role's definition.
// place: what visibly changes in the forest without this role (0 풀, 1 동물, 2 낙엽).
export const roles = [
  { id: 'producer', name: '생산자', emoji: '🌿', clue: '햇빛을 받는 곳에서 푸른 잎을 펼쳐. 무언가를 먹는 모습은 볼 수 없어.', target: '풀', result: '풀이 사라져서 풀을 먹는 동물부터 먹이가 줄어들어.', prediction: 'food', place: 1,
    proof: '풀은 아무것도 먹지 않고 햇빛을 받아 자랐지.' },
  { id: 'consumer', name: '소비자', emoji: '🐸', clue: '긴 혀를 내밀어 메뚜기를 잡아 삼켰어.', target: '개구리', result: '풀을 먹는 동물이 사라져서 풀이 덜 먹히고 늘어나.', prediction: 'plants', place: 0,
    proof: '개구리는 메뚜기를 잡아먹었지.' },
  { id: 'decomposer', name: '분해자', emoji: '🍄', clue: '죽은 나무에 붙어 자라. 그 나무가 푸석하게 부서지고 있어.', target: '버섯', result: '낙엽과 죽은 나무가 분해되지 않고 쌓여.', prediction: 'leaves', place: 2,
    proof: '버섯이 자란 죽은 나무는 푸석하게 부서지고 있었지.' },
];
// P03 cards (2026-12-16): two observed living things for each way of getting food. The first three keep the role ids
// as their ids, so a save made before this day still reads. role: the box the card belongs in. art: its picture.
export const roleCards = [
  { id: 'producer', role: 'producer', name: '풀', art: 'producer', clue: roles[0].clue },
  { id: 'consumer', role: 'consumer', name: '개구리', art: 'consumer', clue: roles[1].clue },
  { id: 'decomposer', role: 'decomposer', name: '버섯', art: 'decomposer', clue: roles[2].clue },
  { id: 'caterpillar', role: 'consumer', name: '애벌레', art: 'caterpillar', clue: '배춧잎을 갉아 먹어. 잎에 구멍이 났어.' },
  { id: 'littercap', role: 'decomposer', name: '낙엽버섯', art: 'littercap', clue: '쌓인 낙엽 위에 돋아났어. 그 아래 낙엽이 잘게 부스러지고 있어.' },
  { id: 'sunflower', role: 'producer', name: '해바라기', art: 'sunflower', clue: '넓은 잎이 햇빛 쪽을 향해 있어. 물만 주었는데도 키가 자랐어.' },
];
// Mineral nutrients return to the environment; producers still make their own food.
export const decomposerExplanation = '분해자는 죽은 생물과 낙엽을 잘게 분해해. 분해된 것은 흙으로 돌아가 풀이 자라는 데 다시 쓰여. 분해자가 없으면 낙엽이 쌓이기만 해.';
export const predictions = [['food', '소비자의 먹이가 줄어들어.'], ['plants', '풀이 덜 먹혀서 늘어나.'], ['leaves', '낙엽 같은 것이 쌓여.']];
export const organisms = [
  { id: 'plants', name: '식물', emoji: '🌿', hint: '풀과 잎 · 스스로 양분을 만들어', x: 14, y: 50 },
  { id: 'grasshopper', name: '메뚜기', emoji: '🦗', hint: '풀과 잎을 먹어', x: 38, y: 23 },
  { id: 'caterpillar', name: '애벌레', emoji: '🐛', hint: '이 모형에서는 식물의 잎을 먹어', x: 38, y: 77 },
  { id: 'frog', name: '개구리', emoji: '🐸', hint: '메뚜기와 애벌레를 먹어', x: 64, y: 23 },
  { id: 'sparrow', name: '참새', emoji: '🐦', hint: '메뚜기와 애벌레를 먹어', x: 64, y: 77 },
  { id: 'snake', name: '뱀', emoji: '🐍', hint: '이 모형에서는 개구리와 참새를 먹어', x: 88, y: 50 },
];
export const foodEdges = ['plants>grasshopper', 'plants>caterpillar', 'grasshopper>frog', 'caterpillar>frog', 'grasshopper>sparrow', 'caterpillar>sparrow', 'frog>snake', 'sparrow>snake'];
export const chainEdges = ['plants>grasshopper', 'grasshopper>frog', 'frog>snake'];
export const strategies = [
  { id: 'source', name: '오염원 줄이기', emoji: '🚰' },
  { id: 'clean', name: '하천 청소', emoji: '💧' },
  { id: 'habitat', name: '서식처 보호', emoji: '🏞️' },
  { id: 'trees', name: '나무 심기', emoji: '🌳' },
];
export const finalElements = [...organisms, { id: 'light', name: '햇빛', emoji: '☀️' }, { id: 'water', name: '물', emoji: '💧' }, { id: 'soil', name: '흙', emoji: '⛰️' }, { id: 'fungi', name: '버섯', emoji: '🍄' }];
export const practiceActions = [
  {id:'waste', text:'쓰레기를 정해진 곳에 버리기', reason:'쓰레기가 물가와 숲으로 흘러가는 일을 줄일 수 있어.'},
  {id:'observe', text:'식물과 동물을 제자리에서 관찰하기', reason:'생물이 살아가는 곳을 지키며 관찰할 수 있어.'},
  {id:'share', text:'가족에게 물가를 지키는 방법 알리기', reason:'생태계를 돌보는 일에 함께 참여할 수 있어.'}
];
// The second card of each kind is the other site's answer: both chains are true somewhere, so the clue decides.
// keys: clue words for the second retry (they point at the clue, not at a card).
// P08 (2026-12-25): what really differs between river-before and each later picture, measured on the files. x, y: share of the
// picture's width and height, r: share of its width. One change may cover several circles; any two changes are enough.
export const riverSpots = {
  neglect: [
    { id: 'water', text: '물이 더 흐려졌어', x: .47, y: .62, r: .1 }, { id: 'water', text: '물이 더 흐려졌어', x: .62, y: .84, r: .13 },
    { id: 'water', text: '물이 더 흐려졌어', x: .87, y: .92, r: .1 }, { id: 'water', text: '물이 더 흐려졌어', x: .32, y: .63, r: .08 }, { id: 'water', text: '물이 더 흐려졌어', x: .49, y: .47, r: .045 }, { id: 'water', text: '물이 더 흐려졌어', x: .6, y: .62, r: .07 },
    { id: 'litter', text: '쓰레기가 늘었어', x: .1, y: .61, r: .1 },
    // Every tuft that turned brown: by the right rocks, on the right bank, before the stumps, on both sides of the drain, front left.
    { id: 'reeds', text: '풀이 시들었어', x: .94, y: .74, r: .08 }, { id: 'reeds', text: '풀이 시들었어', x: .66, y: .45, r: .07 }, { id: 'reeds', text: '풀이 시들었어', x: .56, y: .42, r: .04 },
    { id: 'reeds', text: '풀이 시들었어', x: .72, y: .56, r: .035 }, { id: 'reeds', text: '풀이 시들었어', x: .82, y: .61, r: .045 }, { id: 'reeds', text: '풀이 시들었어', x: .79, y: .5, r: .03 },
    { id: 'reeds', text: '풀이 시들었어', x: .05, y: .34, r: .07 }, { id: 'reeds', text: '풀이 시들었어', x: .25, y: .36, r: .045 }, { id: 'reeds', text: '풀이 시들었어', x: .35, y: .46, r: .06 }, { id: 'reeds', text: '풀이 시들었어', x: .07, y: .84, r: .05 },
  ],
  protect: [
    { id: 'water', text: '맑은 물이 흘러', x: .3, y: .62, r: .11 }, { id: 'water', text: '맑은 물이 흘러', x: .21, y: .53, r: .06 }, { id: 'water', text: '맑은 물이 흘러', x: .45, y: .63, r: .07 },
    { id: 'litter', text: '쓰레기가 사라졌어', x: .1, y: .6, r: .08 },
    { id: 'green', text: '풀과 나무가 자랐어', x: .8, y: .47, r: .13 }, { id: 'green', text: '풀과 나무가 자랐어', x: .66, y: .42, r: .08 },
    { id: 'green', text: '풀과 나무가 자랐어', x: .94, y: .55, r: .1 }, { id: 'green', text: '풀과 나무가 자랐어', x: .94, y: .8, r: .08 }, { id: 'green', text: '풀과 나무가 자랐어', x: .92, y: .2, r: .08 },
    { id: 'bird', text: '새가 찾아왔어', x: .935, y: .31, r: .035 },
  ],
};
export const causes = [
  { id: 'pollution', title: '물가의 단서', clue: '배수구 아래에서 물이 흐려졌고, 물고기가 줄었어.', action: ['오염 물질 흘려보내기', '나무 베어 내기'], change: ['물의 오염', '서식처 감소'], impact: ['물속 생물이 살기 어려워짐', '새가 살아갈 공간이 줄어듦'],
    keys: '단서의 「배수구」, 「흐려졌고」, 「물고기」를 차례로 봐. 어느 카드가 이 낱말과 이어질까?',
    // +1: the food-web organism this activity may reach first, with the relation that supports it.
    web: { organism: 'frog', reason: '개구리는 물가에서 지내. 물이 오염되면 개구리와 이어진 먹이 연결이 영향을 받을 수 있어.' } },
  { id: 'habitat', title: '숲의 단서', clue: '나무를 베어 낸 곳에서 새가 숨거나 둥지를 지을 곳이 줄었어.', action: ['나무 베어 내기', '오염 물질 흘려보내기'], change: ['서식처 감소', '물의 오염'], impact: ['새가 살아갈 공간이 줄어듦', '물속 생물이 살기 어려워짐'],
    keys: '단서의 「베어 낸」, 「숨거나 둥지를 지을 곳」, 「새」를 차례로 봐. 어느 카드가 이 낱말과 이어질까?',
    web: { organism: 'sparrow', reason: '참새는 숨고 둥지를 지을 곳이 필요해. 그런 곳이 줄면 참새와 이어진 먹이 연결이 영향을 받을 수 있어.' } },
];
// L1 (2026-12-05): a prediction picked before the activity starts, compared after it is done. p04 and p06 already have
// their own predictions. fit: the pick that matches what the activity shows. result: what the student saw, said back.
export const stagePredictions = {
  p01: { ask: '물가의 풀·흐르는 물·햇빛·죽은 나무의 버섯 가운데 살아 있는 것은 몇 가지일까?', fit: 'two',
    options: [['one', '풀 하나뿐일 거야.'], ['two', '풀과 버섯, 두 가지일 거야.'], ['four', '모두 움직이거나 변하니 네 가지 다일 거야.']],
    result: '자라는 풀과 버섯, 두 가지가 살아 있었어.' },
  p02: { ask: '버섯 카드는 어느 상자에 들어갈까?', fit: 'living',
    options: [['living', '자라니까 생물 상자일 거야.'], ['nonliving', '움직이지 않으니 비생물 상자일 거야.']],
    result: '버섯은 스스로 자라서 생물 상자에 들어갔어.' },
  p03: { ask: '풀은 살아가는 데 필요한 양분을 어떻게 얻을까?', fit: 'sun',
    options: [['sun', '햇빛을 받아 스스로 만들어.'], ['eat', '작은 벌레를 잡아먹어.'], ['dead', '죽은 나무에 붙어서 얻어.']],
    result: '풀은 햇빛을 받아 스스로 양분을 만들었어.' },
  p05: { ask: '메뚜기를 먹는 생물은 몇이나 될까?', fit: 'many',
    options: [['one', '한 생물만 메뚜기를 먹을 거야.'], ['many', '둘 이상의 생물이 메뚜기를 먹을 거야.'], ['none', '메뚜기를 먹는 생물은 없을 거야.']],
    result: '메뚜기는 개구리와 참새, 두 생물에게 먹혀.' },
  p07: { ask: '배수구 아래 물이 흐려지고 물고기가 줄었어. 처음 원인은 무엇일까?', fit: 'people',
    options: [['people', '사람이 흘려보낸 오염 물질 때문일 거야.'], ['fish', '물고기가 스스로 떠나서일 거야.'], ['weather', '날씨가 흐려서일 거야.']],
    result: '사람의 행동이 환경을 바꾸고, 그 영향이 생물에게 이어졌어.' },
  p08: { ask: '대책 없이 둔 물가는 시간이 지나면 어떻게 될까?', fit: 'worse',
    options: [['worse', '물가가 더 나빠질 거야.'], ['same', '지금과 그대로일 거야.'], ['better', '저절로 맑아질 거야.']],
    result: '대책 없이 지낸 물가는 더 흐려졌어.' },
  p09: { ask: '더러워진 물가에 생물이 다시 돌아오게 하려면 어떻게 해야 할까?', fit: 'mix',
    options: [['mix', '물도 맑게 하고, 살 곳도 만들어야 해.'], ['water', '물만 맑게 하면 돼.']],
    result: '물이 맑아지고 살 곳이 생기자 생물이 차례로 돌아왔어.' },
  // Asked inside the glass, right after the single food chain fell apart (src/glass-garden.js).
  p10: { ask: '어떻게 하면 버틸까?', fit: 'web',
    options: [['web', '먹이를 여러 가지로'], ['many', '메뚜기를 아주 많이'], ['strong', '힘센 동물 한 마리']],
    result: '먹이 길이 여러 갈래라 메뚜기 없이도 양분이 이어졌어.' },
};
