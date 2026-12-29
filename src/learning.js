import { learningNotes } from './teaching-content.js';
export { learningNotes, curriculum } from './teaching-content.js';
import { gardenStep, placeReady, allBack } from './engine.js';
import { nextMove } from './restore-day.js';
import { asking, gardenMove, gardenHints } from './glass-garden.js';
import { activities, specimens, seawaterFeedback, roles, roleCards } from './data.js';
import { again, nextUnplaced, rolesTried, p06Step, riverReady, riverRead } from './progress.js';
// Shared, activity-specific learning cues. Hints reveal reasoning in three steps.
// One clock for each concept film: the film's scene cuts, the VTT captions, the caption
// highlight and the scene buttons all read these numbers (see films/ and tests/concept-timing).
export const conceptClock = { duration: 15, cues: [0, 5, 10] };
export const concepts = {
  p01: { title: '움직이면 모두 생물일까?', lines: ['물은 흐르지만 스스로 자라거나 번식하지 않아.', '풀과 버섯은 자라는 생물이야.', '움직임 하나보다 살아가는 특징을 살펴봐.'], nodes: ['water','plant','fungi'] },
  p02: { title: '함께 이루는 생태계', lines: ['생물은 자라고 살아가는 특징이 있어.', '햇빛·물·흙은 생물이 살아갈 환경이야.', '생물과 비생물 요소가 함께 생태계를 이뤄.'], nodes: ['plant','sun','water'] },
  p03: { title: '양분을 얻는 세 가지 방법', lines: ['생산자는 햇빛을 이용해 양분을 만들어.', '소비자는 다른 생물을 먹어 양분을 얻어.', '분해자는 죽은 생물을 분해하며 양분을 얻어.'], nodes: ['plant','frog','fungi'] },
  p04: { title: '한 역할이 사라지면', lines: ['한 가지 역할만 없애고 변화를 비교해.', '분해자가 없으면 죽은 생물의 분해가 느려져.', '다시 복원해서 역할과 변화의 관계를 확인해.'], nodes: ['plant','frog','fungi'] },
  p05: { title: '화살표는 어느 쪽으로?', lines: ['식물은 메뚜기에게 먹혀.', '메뚜기는 개구리와 참새에게 먹혀.', '화살표는 먹히는 생물에서 먹는 생물로 향해.'], nodes: ['plant','insect','frog'] },
  p06: { title: '다른 먹이 길이 있다면', lines: ['A는 한 갈래 사슬, B는 여러 갈래 그물이야.', '메뚜기가 사라지자 A는 뱀까지 가는 길이 끊겼어.', 'B에는 메뚜기를 거치지 않는 길이 남았어.'], nodes: ['plant','insect','frog','caterpillar'] },
  p07: { title: '변화의 원인을 이어 보자', lines: ['오염 물질을 흘려보내면 물이 오염돼.', '물이 오염되면 물속 생물이 살기 어려워져.', '사람의 행동 → 환경 변화 → 생물의 영향을 살펴봐.'], nodes: ['pipe','water','fish'] },
  p08: { title: '같은 장소, 달라진 내일', lines: ['아무 대책 없이 지낸 물가를 관찰해.', '오염원을 줄이고 서식처를 보호한 물가와 비교해.', '같은 조건에서 전후를 비교해야 차이를 알 수 있어.'], nodes: ['water','tree','frog'] },
  p09: { title: '물가를 되살리려면', lines: ['더러운 물이 나오는 곳부터 막아.', '쓰레기를 치우고 나무를 심으면 살 곳이 생겨.', '먹이와 살 곳이 있어야 생물이 돌아와.'], nodes: ['pipe','tree','water'] },
  p10: { title: '시험하고 고치는 생태 탐험가', lines: ['빛·물·흙과 생물의 역할을 갖추고 먹이 길을 이어.', '메뚜기가 사라졌을 때도 먹이 길이 남는지 시험해.', '결과를 보고 고치는 과정이 생태계 설계야.'], nodes: ['sun','plant','frog','fungi'] },
};
for (const c of Object.values(concepts)) Object.assign(c, { duration: conceptClock.duration, cues: [...conceptClock.cues] });

// The notebook gives observable descriptions. Students match these clues to the pictured organisms.
export const foodEvidence = {
  plants: '햇빛을 이용해 스스로 양분을 만들어.',
  grasshopper: '풀밭에서 뛰어다니며 턱으로 풀잎을 갉아 먹어.',
  caterpillar: '잎 위를 기어 다니며 풀잎이나 나뭇잎을 갉아 먹어.',
  frog: '잎을 갉아 먹는 곤충을 혀로 낚아채.',
  sparrow: '이 먹이그물에서는 잎을 갉아 먹는 곤충을 찾아 부리로 잡아.',
  snake: '이 먹이그물에서는 물가에서 뛰는 작은 동물과 날개 달린 작은 새를 사냥해.',
};

export const hints = {
  p01: ['풍경의 돋보기를 눌러 특징을 관찰해.', '움직이는지만 보지 말고 자라는지 생각해 봐.', '돋보기를 누르고 설명을 다시 읽어 봐. 그림에서 확인한 특징을 세 보기와 비교해.'],
  p02: ['선택된 카드를 읽고 생물·비생물 상자를 눌러. 끌어 놓아도 돼.', '카드가 스스로 자라고 살아가는지 생각해 봐.', '옮길 카드를 다시 눌러. 카드의 특징을 두 상자의 분류 기준과 비교해 봐.'],
  p03: ['선택된 관찰 카드를 읽고 맞는 역할을 눌러 줘. 끌어 놓아도 돼.', '카드의 문장에서 양분을 어디서 어떻게 얻는지 찾아봐.', '관찰 카드를 다시 눌러. 양분을 얻는 방법을 세 상자의 역할 설명과 비교해 봐.'],
  p04: ['없앨 역할을 고른 뒤 예상을 누르면 실험이 시작돼.', '역할을 뺀 뒤 숲이 어떻게 달라졌는지 살펴봐.', '「처음」 사진을 꾹 눌러 지금 숲과 견줘 봐. 달라진 것을 숲에서 눌러.'],
  p05: ['생물에서 다른 생물로 끌어 연결해. 눌러 연결하면 다음 출발점이 선택돼.', '먹히는 생물에서 먹는 생물 쪽으로 이어. 수첩에서 먹이를 확인해.', '먹이 수첩을 눌러 내가 이으려는 두 생물의 기록을 찾아봐. 그 관계와 화살표 방향을 비교해.'],
  p06: ['양분 구슬을 끌거나 다음 생물을 눌러 옮겨 봐. 화살표를 따라가면 돼.', '같은 생물이 사라진 A와 B에서 구슬이 어디까지 가는지 견줘 봐.', '빈자리를 만나면 다른 화살표를 찾아봐. A와 B 가운데 어디에 다른 길이 있어?'],
  p07: ['현장 단서를 읽고 맞는 카드를 눌러. 빈칸에 바로 놓여.', '단서에서 처음에 일어난 일과 그 뒤 달라진 것을 찾아봐.', '현장 단서와 빈칸 제목을 다시 읽어 봐. 고른 카드가 그 칸의 질문에 답하는지 비교해.'],
  p08: ['사진 위를 직접 쓸어 전후를 비교해 봐.', '시간 막대를 오른쪽으로 밀면 두 그림이 함께 바뀌어.', '처음을 꾹 눌렀다가 놓고 달라지는 곳을 살펴봐.'],
  p09: ['도와줄 곳을 하나 골라 봐. 물, 쓰레기, 언덕 어디든 좋아.', '더러운 물은 어디에서 나올까? 나오는 곳을 막아야 다시 더러워지지 않아.', '거름망은 배수구에, 쓰레기는 바구니에, 어린나무는 구멍에 놓아 봐.'],
};

// Start with the current tool; deeper hints explain how to inspect the evidence.
export function activityHint(id, d, context = {}, level = 0) {
  const guidance = activityGuidance(id, d, context);
  const hint = hints[id]?.[level];
  // A replay still needs the current experiment's clue, even after its first record.
  if (id === 'p04' && hint && level > 0) {
    if (d.restored && d.answer===roles.find(role => role.id===d.removed).prediction) return '이번 숲에서 달라진 것을 기억하고, 다른 역할도 빼서 견줘 봐.';
    if (!d.ran) return '없앨 역할을 하나 눌러. 그 역할을 빼면 무엇이 달라질지 아래 예상 보기와 비교해.';
    if (d.step < 2) return '숲이 바뀌는 모습을 봐. 곧 마지막 모습이 나와.';
    if (level === 1) return '숲 그림에서 처음과 달라진 것을 찾아봐. 왼쪽 위에 처음 사진이 있어.';
    return '「처음」 사진을 꾹 누르면 처음 숲이 보여. 손을 뗄 때 달라지는 것을 찾아 눌러.';
  }
  if (id === 'p08' && !context.completed) {
    if(!riverReady(d))return [guidance.text,'나무와 물가 그림을 하나씩 눌러 봐.','두 곳 모두 돌본 뒤 같은 시간 동안 비교해 보자.'][level];
    if(d.position<100)return [guidance.text,hints.p08[0],'아래 시간 막대를 오른쪽 끝까지 밀어도 돼.'][level];
    return [guidance.text,'「처음」을 꾹 눌렀다 놓아 봐. 어디가 달라져?', '물빛과 물가에 자라는 풀을 비교해 봐.'][level];
  }
  if (id === 'p06' && !context.completed) {
    const clues = {
      predict: [hints.p06[1], '화살표는 먹히는 생물에서 먹는 생물로 향해.', '메뚜기를 손가락으로 가리고 두 그림의 화살표를 따라가 봐.'],
      effects: ['A에서 메뚜기를 먹던 동물은 누구였지?', '메뚜기부터 화살표를 세어 봐. 개구리와 뱀까지 각각 몇 개일까?', '화살표 하나로 닿으면 직접 영향, 다른 생물을 거치면 간접 영향이야.'],
      rescue: ['B에서 개구리가 있던 자리를 빼고 살펴봐.', '뱀 쪽으로 향하는 화살표를 찾아봐.', '화살표의 뾰족한 쪽에서 반대로 한 칸만 짚어 봐.'],
      why: ['두 그림에서 구슬이 멈춘 곳을 견줘 봐.', '두 곳에서 똑같이 사라진 생물은 누구야?', '뱀에서 시작해 식물까지 선을 거꾸로 따라가 봐. 어디가 달라?'],
    };
    return clues[p06Step(d)]?.[level] || guidance.text;
  }
  // 2026-12-24: once the river is ready, the deeper hints are about who eats what, then about what was done first.
  if (id === 'p09' && level > 0 && !context.completed && placeReady(d)) return allBack(d)
    ? '맨 처음에 한 일을 떠올려 봐. 무엇을 막고, 무엇을 심었지?'
    : '동물은 먹이가 있어야 살 수 있어. 먹이가 되는 것부터 불러 봐.';
  if (id === 'p10' && level && d.phase === 'design' && asking(d)) return level === 1 ? '개구리와 참새에게 오는 화살표를 찾아봐.' : gardenHints.friends[1];
  if (id === 'p10') return level && d.phase === 'design' && gardenHints[gardenStep(d).replace('shake', 'first')]?.[level - 1] || guidance.text;
  if (context.completed || !hint) return guidance.text || hint || '';
  if (level === 0) {
    const initial = (id === 'p01' && !d.current && !d.found.length) ||
      (id === 'p02' && !Object.keys(d.groups).length) || (id === 'p03' && !Object.keys(d.roles).length) ||
      (id === 'p04' && !d.ran) || (id === 'p05' && !d.selected && !d.edges.length) ||
      (id === 'p07' && !d.row && !Object.keys(d.picks).length) ||
      (id === 'p08' && !d.seen.length) || (id === 'p09' && !d.selected.length);
    return initial ? hint : guidance.text;
  }
  if (level === 2) {
    if (id === 'p01' && (!d.current || d.found.includes(d.current))) return '아직 살펴보지 않은 돋보기 표시를 눌러. 무엇이 보이는지 자세히 봐.';
    if (id === 'p02' && (guidance.selector?.includes('transfer') || again('p02').includes('seawater'))) return seawaterFeedback.hint;
    if (['p02', 'p03'].includes(id) && again(id).length) return guidance.text; // 「카드를 다시 눌러」 would send the child to a card that is shut
  }
  return hint;
}
// One learning cue and one matching target keep instructions aligned with the UI.
export function activityGuidance(id, d, context = {}) {
  const action = (text, selector) => ({text, selector});
  const options = (text, selector) => ({text, selector, group: true});
  if (id === 'p10' && d.phase === 'ending') return d.practice
    ? action('탐험 인증서를 받아 봐.','[data-action="final-phase"][data-value="certificate"]')
    : action('내일 해 볼 일을 하나 골라 봐.','[data-action="practice-show"]');
  if (id === 'p10' && d.phase === 'certificate') return action('내 탐험 인증서를 보관해.','[data-action="print"]');
  if (id === 'p07' && context.completed) return action('물가와 숲이 어떻게 달라졌을까?', '[data-action="completion-next"]');
  // The completion line beside the buttons already says what was found; the cue only names the next button.
  const replayingExperiment = id === 'p04' && (!d.restored || d.answer !== roles.find(role => role.id === d.removed).prediction);
  if (context.completed && id !== 'p10' && !replayingExperiment) return action(activities.findIndex(a => a.id === id) % 2 === 1
    ? '지도로 돌아가 변화를 살펴봐.'
    : '다음 장소를 탐험해.','[data-action="completion-next"]');
  const back = again(id); // 2026-12-26: what has to be looked at again before the choices open
  switch (id) {
    case 'p01': return d.current && !d.found.includes(d.current)
      ? options('눈으로 본 특징과 맞는 설명을 골라.','[data-action="observe-answer"]')
      : options('돋보기 표시를 누르거나 큰 돋보기를 옮겨 봐.','.hotspot:not(.found)');
    case 'p02': {
      // 12-22: the full how-to (wind the wheel, or drag the cards) sits beside the button; the guide line only names the action.
      if (!Object.keys(d.groups).length) return action('시간 태엽을 돌려 봐.','[data-action="p02-wheel"]');
      const selected = context.selectedSpecimen || nextUnplaced(specimens, d.groups, id);
      if (back.includes('seawater')) return action('시간 태엽을 돌려 바닷물을 다시 살펴봐.','[data-action="p02-wheel"]'); // also while a sorted card is picked up to compare
      if (!selected && back.length) return action('시간 태엽을 돌려 돌아온 카드를 다시 살펴봐.','[data-action="p02-wheel"]');
      if (selected) return options(`${specimens.find(item => item.id===selected).name} 카드를 어느 상자에 놓을까?`,'[data-action="specimen-place"]');
      if (!specimens.every(item => d.groups[item.id]===item.type)) return options('다시 살펴볼 카드를 골라 봐.','[data-action="specimen-pick"]');
      return options('바닷물 자체를 두 상자 중 어디에 놓을까?','[data-action="transfer"]');
    }
    case 'p03': {
      const selected = context.selectedRole || nextUnplaced(roleCards, d.roles, id);
      if (back.includes('mold')) return action('곰팡이가 핀 빵을 눌러 다시 봐.','[data-action="mold-look"]');
      if (!selected && back.length) return options('돌아온 카드를 눌러 적힌 글을 다시 읽어 봐.',back.map(card => `[data-action="role-pick"][data-value="${card}"]`).join());
      if (!selected && roleCards.every(card => d.roles[card.id]===card.role)) return options('처음 보는 곳의 곰팡이는 어떤 역할일까? 골라 봐.','[data-action="role-transfer"]');
      return selected
        ? options(`${roleCards.find(card => card.id===selected).name}에게 맞는 역할 도장을 골라.`,'[data-action="role-place"]')
        : options('다시 살펴볼 카드를 골라 봐.','[data-action="role-pick"]');
    }
    case 'p04':
      if (d.restored && d.answer===roles.find(role => role.id===d.removed).prediction && rolesTried(d) < 2) return action('다른 역할도 빼 보고 무엇이 다르게 변하는지 견줘 봐.','[data-action="remove-role"]');
      if (!d.ran) return options(`${roles.find(role => role.id===d.removed).name}가 사라질 때를 예상해 봐.`,'[data-action="prediction"]');
      if (d.step<2) return action('숲이 어떻게 달라지는지 지켜봐.','');
      return options('숲에서 달라진 것을 눌러 봐.','[data-action="experiment-read"]');
    case 'p05': return back.length ? action('먹이 수첩을 열어 방금 고른 생물을 찾아봐.','[data-action="food-guide"]') : d.selected
      ? options('이 생물을 먹는 쪽을 골라.',`.web-node:not([data-value="${d.selected}"])`)
      : options('먹히는 생물에서 먹는 생물로 이어 봐.','.web-node');
    case 'p06': {
      const step=p06Step(d);
      if(step==='predict')return options('메뚜기가 사라지면 어느 뱀이 먹이를 못 구할까?','[data-action="compare-predict"]');
      if(step==='orb')return action('양분 구슬이 어디까지 가는지 살펴봐.','.orb-boards');
      if(step==='effects')return options('A에서 먹이가 줄어드는 순서를 골라 봐.','[data-action="compare-effect"]');
      if(step==='rescue')return options('개구리가 사라지면 B의 뱀은 뭘 먹을까?','[data-action="compare-rescue"]');
      return options('두 실험에서 B의 뱀까지 구슬이 간 까닭은?','[data-action="compare-answer"]');
    }
    case 'p07': {
      if (back.length) return action('단서를 눌러 다시 읽어 봐.','[data-action="cause-look"]');
      const next = ['action','change','impact'].find(key => d.picks[key]===undefined);
      if (!Object.keys(d.picks).length) return action('손전등으로 단서를 찾아봐. 카드를 끌어도 돼.','[data-action="p07-torch"]');
      const left = ['', '한', '두', '세'][d.recheck?.length]; // how many slots are still to be changed, never which
      return next
        ? options('단서에 맞는 카드를 골라.',`[data-action="cause-pick"][data-value^="${next}:"]`)
        : options(left ? `단서와 견줘 봐. 바꿔 볼 곳이 ${left} 군데 남았어.` : '단서와 다시 비교해 볼 카드를 골라.','[data-action="cause-pick"]');
    }
    case 'p08': {
      if(!riverReady(d))return options(d.care?.length?'남은 곳도 돌봐 줘.':'한쪽 물가만 돌봐 줘. 그림 두 개를 눌러 봐.', '[data-action="river-care"]:not(:disabled)');
      if(d.position<100)return action('시간을 보내며 두 물가를 비교해 봐.', '[data-action="river-play"]');
      if(!riverRead(d,'protect')&&!riverRead(d,'neglect'))return action('두 그림에서 달라진 곳을 한 곳씩 눌러 봐.', '');
      return action('다른 물가에서도 달라진 곳을 찾아봐.', '');
    }
    case 'p09': return nextMove(d);
    case 'p10': return d.phase === 'report' ? action('앞에서 모은 증거를 살펴보고 설계를 시작해.','[data-action="final-start"]') : gardenMove(d);
    default: return action('','');
  }
}
export function nextCue(id, d, context) {
  return activityGuidance(id,d,context).text;
}

// Wrong tries, in three steps: 1 where to look again, 2 a clue to compare, 3 half of it worked together.
// None of them names the answer. A function takes what the try showed (a count, a role, the draft).
// Wrong tries, in three steps. The first step answers the pick itself (which box, which card, which choice);
// the next two step up by count: a clue to compare, then half of it worked together. None of them names the answer.
// 2026-12-26: the guide line shows two lines at 1024 px, about 48 letters. What to do comes first, and the whole note stays under 46.
export const retryNotes = {
  p02: (back, inLiving) => [inLiving && inLiving < back.length
      ? `생물 상자에서 ${inLiving}장, 비생물 상자에서 ${back.length - inLiving}장이 돌아왔어. 시간 태엽으로 다시 살펴봐.`
      : `${inLiving ? '생물' : '비생물'} 상자에 둔 카드 ${back.length}장이 돌아왔어. 시간 태엽으로 다시 살펴봐.`,
    '시간 태엽을 돌려 돌아온 카드가 스스로 자라는지, 씨앗이나 알을 남기는지 봐.', '개구리는 자라고 알을 낳아. 돌아온 카드도 그런지 시간 태엽을 돌려 견줘 봐.'],
  p03: names => [`${names.length > 3 ? `카드 ${names.length}장이` : `${names.join('·')} 카드가`} 돌아왔어. 카드를 눌러 적힌 글을 다시 읽어 봐.`, '돌아온 카드를 눌러 봐. 먹는 모습이 있어? 죽은 것에 붙어 있어?', '돌아온 카드를 하나씩 눌러 봐. 먹는 모습이 적힌 카드부터 자리를 찾아 주자.'],
  // reversed: the two do eat each other, the other way round; otherwise they are not linked at all.
  p05: reversed => [reversed ? '반대 방향이야. 누가 누구를 먹는지 먹이 수첩에서 찾아봐.' : '이 둘은 먹고 먹히는 사이가 아니야. 먹이 수첩을 열어 봐.',
    '먹이 수첩을 열어 방금 고른 두 생물을 봐. 누가 누구를 먹는다고 적혀 있어?'],
  p06: pick => [pick==='kept'?'두 그림에 개구리가 지금 보이니?':'먹이가 닿으려면 어떤 조건이 필요할까?',
    '식물에서 출발한 구슬이 어디를 지나갔지?', '구슬이 멈춘 곳과 지나간 곳의 화살표를 비교해 봐.'],
  p06rescue: ['누른 동물에서 뱀으로 바로 이어지는 화살표가 있니?', '화살표의 뾰족한 쪽이 뱀을 향하는지 살펴봐.', '뱀에서 화살표를 거슬러 한 칸만 가 봐.'],
  // 2026-12-24: the pick is a thing in the forest (0 풀, 1 동물, 2 낙엽). The role that was pulled out is not the change it caused.
  p04read: (role, pick) => [
    (role === 'producer' && pick === 0) || (role === 'consumer' && pick === 1)
      ? `${['풀은', '동물은'][pick]} 아까 뺀 거야. 그래서 무엇이 달라졌는지 찾아봐.`
      : `${['풀은', '동물은', '낙엽은'][pick]} 처음과 같아. 「처음」 사진을 꾹 눌러 견줘 봐.`,
    '「처음」 사진을 꾹 눌렀다가 떼어 봐. 그때 달라지는 것이 있어?',
    { producer: '동물은 무엇을 먹고 살지? 지금 숲에 그 먹이가 있어?', consumer: '풀을 먹던 동물이 없어졌어. 그럼 풀은 어떻게 될까?', decomposer: '떨어진 낙엽을 분해하던 것이 없어졌어. 숲 바닥을 봐.' }[role]],
  p06effect: () => ['A에서 메뚜기를 먹던 동물부터 찾아봐.', '메뚜기에서 출발하는 화살표가 어디로 향하지?', 'A에서 메뚜기부터 뱀까지 손가락으로 한 칸씩 짚어 봐.'],
  // 2026-12-11: says how many slots miss, not which: each slot has two cards, so naming it would give the answer.
  p07: wrong => [`${wrong.length}칸이 달라. 단서를 눌러 다시 읽어 봐.`, '단서를 눌러 봐. 눈여겨볼 낱말 세 개를 알려 줄게.', '단서를 눌러 「사람이 한 일 → 달라진 환경 → 생물에게 생긴 일」 순서로 나눠 읽어 봐.'],
  p08: policy => ['「처음」을 꾹 눌렀다가 놓고 다시 찾아봐.', '두 그림에서 같은 자리를 번갈아 살펴봐.',
    policy === 'neglect' ? '물 색, 땅에 떨어진 것, 물가의 풀을 하나씩 견줘 봐.' : '배수구 아래와 그루터기 주변을 하나씩 견줘 봐.'],
};
// Said back after a right answer: the evidence the student just saw.
// The two questions after the cards: the look first (시간 태엽, 빵), then what to compare.
Object.assign(retryNotes, {
  p02sea: ['시간 태엽을 돌려 봐. 그 안에 사는 생물 말고 바닷물 자체를 나누는 거야.', '시간 태엽을 돌려 바닷물이 스스로 자라는지 봐. 물 카드와 견줘 봐.', '시간 태엽을 돌려 봐. 바닷물도 물이야. 물 카드는 어느 상자에 놓았지?'],
  p03mold: pick => [`빵을 다시 눌러 봐. ${pick === 'producer' ? '햇빛을 받아 양분을 만드는 푸른 잎이 보여?' : '곰팡이가 무엇을 잡아먹는 모습이 보여?'}`,
    '빵을 다시 눌러 봐. 버섯이 자란 죽은 나무는 어떻게 됐었지?', '빵을 다시 눌러 봐. 곰팡이는 버섯처럼 자라. 버섯은 어느 역할이었지?'],
});
export const proofNotes = {
  p02: '생물은 스스로 자라. 물·햇빛·흙·공기·돌은 생물이 사는 환경이야.',
  p03: '풀·해바라기는 양분을 만들고, 개구리·애벌레는 다른 생물을 먹고, 버섯은 분해해.',
  p08: '대책이 없던 물가는 흐려졌고, 오염원을 줄이고 서식처를 지킨 물가는 맑아졌지.',
};
