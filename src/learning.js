import { learningNotes } from './teaching-content.js';
export { learningNotes, curriculum } from './teaching-content.js';
import { finalCheck, needRight, careNeeds } from './engine.js';
import { activities, specimens, seawaterFeedback, roles, roleCards } from './data.js';
import { rolesTried, plansTried, reads, p06Unread, p06Effects } from './progress.js';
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
  p09: { title: '자원은 한정되어 있어', lines: ['한 대책으로 모든 문제를 해결하기는 어려워.', '오염 원인과 서식처를 함께 돌봐.', '작전을 바꾸고 결과를 비교해 더 나은 선택을 해.'], nodes: ['pipe','tree','water'] },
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
  p01: ['풍경의 돋보기 네 곳을 눌러 특징을 관찰해.', '움직이는지만 보지 말고 자라는지 생각해 봐.', '돋보기를 누르고 설명을 다시 읽어 봐. 그림에서 확인한 특징을 세 보기와 비교해.'],
  p02: ['선택된 카드를 읽고 생물·비생물 상자를 눌러. 끌어 놓아도 돼.', '카드가 스스로 자라고 살아가는지 생각해 봐.', '옮길 카드를 다시 눌러. 카드의 특징을 두 상자의 분류 기준과 비교해 봐.'],
  p03: ['선택된 관찰 카드를 읽고 맞는 역할을 눌러 줘. 끌어 놓아도 돼.', '카드의 문장에서 양분을 어디서 어떻게 얻는지 찾아봐.', '관찰 카드를 다시 눌러. 양분을 얻는 방법을 세 상자의 역할 설명과 비교해 봐.'],
  p04: ['없앨 역할을 고른 뒤 예상을 누르면 실험이 시작돼.', '역할을 뺀 뒤 어떤 막대가 달라졌는지 살펴봐.', '짙은 세로선(처음 상태)과 지금 막대를 비교해. 가장 멀리 간 막대를 눌러 봐.'],
  p05: ['생물에서 다른 생물로 끌어 연결해. 눌러 연결하면 다음 출발점이 선택돼.', '먹히는 생물에서 먹는 생물 쪽으로 이어. 수첩에서 먹이를 확인해.', '먹이 수첩을 눌러 내가 이으려는 두 생물의 기록을 찾아봐. 그 관계와 화살표 방향을 비교해.'],
  p06: ['생물을 제거하고 A와 B에서 남은 선을 살펴봐.', '두 모형에서 같은 생물을 뺐을 때 어디까지 길이 이어지는지 봐.', '같은 제거 버튼을 눌러 놓고 A와 B에서 뱀까지 선을 따라가 봐. 끊긴 곳과 남은 곳을 비교해.'],
  p07: ['현장 단서를 읽고 맞는 카드를 눌러. 빈칸에 바로 놓여.', '단서에서 처음에 일어난 일과 그 뒤 달라진 것을 찾아봐.', '현장 단서와 빈칸 제목을 다시 읽어 봐. 고른 카드가 그 칸의 질문에 답하는지 비교해.'],
  p08: ['사진 위를 직접 쓸어 전후를 비교해 봐.', '위의 대책 카드를 누르면 시간이 흘러. 사진 위를 쓸어서 다시 볼 수도 있어.', '다른 대책을 눌러 같은 곳을 다시 봐. 배수구 아래와 그루터기 주변이 각각 어떻게 달라졌는지 비교해.'],
  p09: ['대책을 고르고 작전을 실행해. 6포인트 안에서 바꿀 수 있어.', '대책 카드가 바꾸려는 것과 작전 결과의 막대를 비교해 봐.', '작전 바꾸기를 눌러 대책 하나만 바꿔 봐. 다시 실행하고 이전 작전과 같은 항목의 막대를 비교해.'],
  p10: ['조사 기록을 참고해서 요소와 먹이 길, 보전 대책을 살펴봐.', '점검 기록에서 확인할 항목을 찾아 해당 탭을 눌러 봐.', '해당 탭에서 한 가지를 바꾸고 다시 시험해. 점검 기록에서 바꾸기 전과 뒤를 비교해 봐.'],
};

// Start with the current tool; deeper hints explain how to inspect the evidence.
export function activityHint(id, d, context = {}, level = 0) {
  const guidance = activityGuidance(id, d, context);
  const hint = hints[id]?.[level];
  // A replay still needs the current experiment's clue, even after its first record.
  if (id === 'p04' && hint && level > 0) {
    if (d.restored && d.answer===roles.find(role => role.id===d.removed).prediction) return '세 막대가 처음 상태와 어떻게 달랐는지 기억하고, 다른 역할도 빼서 견줘 봐.';
    if (!d.ran) return '없앨 역할을 하나 눌러. 그 역할을 빼면 무엇이 달라질지 아래 예상 보기와 비교해.';
    if (d.step < 2) return '막대가 바뀌는 모습을 봐. 곧 마지막 모습이 나와.';
    if (level === 1) return '모형 그림에서 처음과 달라진 곳을 찾아봐. 짙은 세로선은 처음 상태야.';
    return '세 막대 끝을 처음 상태 선(짙은 세로선)과 하나씩 견줘 봐. 가장 멀리 간 막대를 눌러.';
  }
  // 2026-12-22: while the two effects are compared, the deeper hints are about counting arrows from 메뚜기.
  if (id === 'p06' && level > 0 && !context.completed && p06Effects(d)) return level === 1
    ? 'B에서 메뚜기부터 화살표를 따라가 봐. 개구리와 뱀까지 화살표를 몇 개 지나?'
    : '화살표 하나로 닿으면 바로 받는 직접 영향, 다른 생물을 지나야 닿으면 간접 영향이야.';
  if (context.completed || !hint) return guidance.text || hint || '';
  if (level === 0) {
    const initial = (id === 'p01' && !d.current && !d.found.length) ||
      (id === 'p02' && !Object.keys(d.groups).length) || (id === 'p03' && !Object.keys(d.roles).length) ||
      (id === 'p04' && !d.ran) || (id === 'p05' && !d.selected && !d.edges.length) ||
      (id === 'p06' && !d.tested.length) || (id === 'p07' && !d.row && !Object.keys(d.picks).length) ||
      (id === 'p08' && !d.seen.length) || (id === 'p09' && !d.selected.length);
    return initial ? hint : guidance.text;
  }
  if (level === 2) {
    if (id === 'p01' && (!d.current || d.found.includes(d.current))) return '아직 살펴보지 않은 돋보기 표시를 눌러. 무엇이 보이는지 자세히 봐.';
    if (id === 'p02' && guidance.selector?.includes('transfer')) return seawaterFeedback.hint;
    if (id === 'p09' && (context.strategyReflect ?? d.ran) && !needRight(d)) return '막대 끝이 점선까지 갔는지 하나씩 봐. 못 미친 막대를 누르고, 없으면 아래 단추를 눌러.';
    if (id === 'p09' && !(context.strategyReflect ?? d.ran)) return d.selected.length
      ? '작전 실행을 눌러. 결과의 막대를 보고 다음에 다시 비교할 항목을 골라 봐.'
      : '대책 카드를 눌러. 카드마다 바꾸려는 것과 남은 자원을 비교해 봐.';
    if (id === 'p10') {
      if (d.phase !== 'design' || guidance.selector?.includes('final-finish') || guidance.selector?.includes('final-shock')) return guidance.text;
      if (!d.tested) {
        if (guidance.selector?.includes('final-run')) return d.shock
          ? '수정안 시험을 눌러. 바꾸기 전과 뒤에 어떤 먹이 길이 남았는지 시험 기록을 비교해.'
          : '생태계 시험을 눌러. 결과를 읽고 다시 살펴볼 항목을 골라 봐.';
        return guidance.text;
      }
      return finalCheck(d).checks.find(check=>!check.ok)?.hint || guidance.text;
    }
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
  // The completion line beside the buttons already says what was found; the cue only names the next button.
  const replayingExperiment = id === 'p04' && (!d.restored || d.answer !== roles.find(role => role.id === d.removed).prediction);
  if (context.completed && id !== 'p10' && !replayingExperiment) return action(activities.findIndex(a => a.id === id) % 2 === 1
    ? '지도로 돌아가 변화를 살펴봐.'
    : '다음 장소를 탐험해.','[data-action="completion-next"]');
  switch (id) {
    case 'p01': return d.current && !d.found.includes(d.current)
      ? options('눈으로 본 특징과 맞는 설명을 골라.','[data-action="observe-answer"]')
      : options('돋보기 표시를 누르거나 큰 돋보기를 옮겨 봐.','.hotspot:not(.found)');
    case 'p02': {
      // 12-22: the full how-to (run, or drag the cards) sits beside the button; the guide line only names the action.
      if (!Object.keys(d.groups).length) return action('분류 달리기를 해 봐.','[data-action="p02-run"]');
      const selected = context.selectedSpecimen || specimens.find(item => !d.groups[item.id])?.id;
      if (selected) return options(`${specimens.find(item => item.id===selected).name} 카드를 어느 상자에 놓을까?`,'[data-action="specimen-place"]');
      if (!specimens.every(item => d.groups[item.id]===item.type)) return options('다시 살펴볼 카드를 골라 봐.','[data-action="specimen-pick"]');
      return options('바닷물 자체를 두 상자 중 어디에 놓을까?','[data-action="transfer"]');
    }
    case 'p03': {
      const selected = context.selectedRole || roleCards.find(card => !d.roles[card.id])?.id;
      if (!selected && roleCards.every(card => d.roles[card.id]===card.role)) return options('처음 보는 곳의 곰팡이는 어떤 역할일까? 골라 봐.','[data-action="role-transfer"]');
      return selected
        ? options(`${roleCards.find(card => card.id===selected).name}에게 맞는 역할 도장을 골라.`,'[data-action="role-place"]')
        : options('다시 살펴볼 카드를 골라 봐.','[data-action="role-pick"]');
    }
    case 'p04':
      if (d.restored && d.answer===roles.find(role => role.id===d.removed).prediction && rolesTried(d) < 2) return action('다른 역할도 빼 보고 무엇이 다르게 변하는지 견줘 봐.','[data-action="remove-role"]');
      if (!d.ran) return options(`${roles.find(role => role.id===d.removed).name}가 사라질 때를 예상해 봐.`,'[data-action="prediction"]');
      if (d.step<2) return action('모형 그림과 막대가 어떻게 달라지는지 지켜봐.','');
      return options('결과 막대를 읽어 봐.','[data-action="experiment-read"]'); // how to read it sits beside the bars
    case 'p05': return d.selected
      ? options('이 생물을 먹는 쪽을 골라.',`.web-node:not([data-value="${d.selected}"])`)
      : options('먹히는 생물에서 먹는 생물로 이어 봐.','.web-node');
    case 'p06': {
      const next = ['grasshopper','frog'].find(value => !d.tested.includes(value));
      if (p06Unread(d)) return action('양분 달리기를 해 봐.','[data-action="p06-run"]');
      if (p06Effects(d)) return options('메뚜기가 줄면 개구리와 뱀은?','[data-action="compare-effect"]');
      // Predict first: one organism leaves, every other condition stays the same.
      if (next && !d.predict?.[next]) return options(`조건은 그대로, ${next==='grasshopper'?'메뚜기':'개구리'}만 빼면? 예상해 봐.`,'[data-action="compare-predict"]');
      return next
        ? options(`${next==='grasshopper'?'메뚜기':'개구리'}를 빼고 두 먹이 길을 비교해.`,`[data-action="compare-remove"][data-value="${next}"]`)
        : options('두 모형의 변화가 다른 까닭을 골라.','[data-action="compare-answer"]');
    }
    case 'p07': {
      const next = ['action','change','impact'].find(key => d.picks[key]===undefined);
      if (!Object.keys(d.picks).length) return action('단서를 읽고 원인 추적 달리기를 해 봐. 카드를 끌어도 돼.','[data-action="p07-run"]');
      return next
        ? options('단서에 맞는 카드를 골라.',`[data-action="cause-pick"][data-value^="${next}:"]`)
        : options('단서와 다시 비교해 볼 카드를 골라.','[data-action="cause-pick"]');
    }
    case 'p08': {
      if (d.seen.length===4) return options('두 물가를 비교해서 알게 된 사실을 골라.','[data-action="time-answer"]');
      const next = ['neglect','protect'].find(p => !d.seen.includes(`${p}:before`) || !d.seen.includes(`${p}:after`));
      return action(next==='neglect'
        ? '대책 없이 지낸 물가의 변화를 봐.'
        : '대책을 세웠을 때 같은 물가의 변화를 봐.',`[data-action="time-policy"][data-value="${next}"]`);
    }
    case 'p09': {
      const showingResult = context.strategyReflect ?? d.ran;
      if (showingResult && needRight(d) && plansTried(d) < 2) return action('「작전 바꾸기」를 눌러 대책 하나를 바꿔 다시 실행해 봐.','[data-action="strategy-edit"]');
      if (showingResult && needRight(d) && careNeeds(d.selected).length) return action('「작전 바꾸기」로 대책을 바꿔 세 곳 모두 나아지게 해 봐.','[data-action="strategy-edit"]');
      if (showingResult) return needRight(d)
        ? options('이 작전으로 먼저 해결하려 한 문제를 골라.','[data-action="strategy-reason"]')
        : options('결과 막대를 읽어 봐.','[data-action="strategy-need"]'); // the question itself sits above the bars
      return d.selected.length
        ? action('고른 대책을 시험해 봐.','[data-action="strategy-run"]')
        : options('동전을 쓸 대책을 골라.','[data-action="strategy"]');
    }
    case 'p10': {
      if (d.phase==='report') return action('앞에서 모은 증거를 살펴보고 설계를 시작해.','[data-action="final-start"]');
      const result = finalCheck(d);
      const basicElements = ['light','water','soil','plants','fungi','frog','sparrow','snake'].every(value => d.elements.includes(value));
      const hasPrey = d.shock ? d.elements.includes('caterpillar') : ['grasshopper','caterpillar'].some(value => d.elements.includes(value));
      if (!basicElements || !hasPrey) return context.designTab==='elements'
        ? options(d.shock&&!hasPrey?'빠진 생물 없이 이어질까? 모형과 카드를 비교해 봐.':'모형에 놓을 요소를 골라.','[data-action="element"]')
        : action('「1 요소」에서 모형에 넣을 카드를 살펴봐.','[data-action="design-tab"][data-value="elements"]');
      if (!result.checks[2].ok) return context.designTab==='connections'
        ? options('먹히는 생물에서 먹는 생물로 이어 봐.','.web-node')
        : action('2 먹이 길을 눌러 화살표가 어디까지 이어지는지 살펴봐.','[data-action="design-tab"][data-value="connections"]');
      if (!result.checks[3].ok) return context.designTab==='policies'
        ? options('물가를 돌볼 대책을 골라.','[data-action="final-strategy"]')
        : action('3 보전 대책을 눌러 물가를 돌볼 방법을 골라.','[data-action="design-tab"][data-value="policies"]');
      if (!d.tested) return action(d.shock?'수정안 시험을 눌러 바꾼 먹이 길을 확인해.':'생태계 시험을 눌러 설계를 확인해.','[data-action="final-run"]');
      return d.shock
        ? action('변화 시험 통과! 복원 완료를 눌러 탐험을 마무리해.','[data-action="final-finish"]')
        : action('이번에는 메뚜기 없이 시험을 눌러 다른 먹이 길이 남는지 확인해.','[data-action="final-shock"]');
    }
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
const placeNames = { water: '물 상태', habitat: '서식처', forest: '숲 상태' };
export const retryNotes = {
  p02: (back, inLiving) => [inLiving && inLiving < back.length
      ? `생물 상자에서 ${inLiving}장, 비생물 상자에서 ${back.length - inLiving}장이 돌아왔어. 놓았던 상자의 기준과 다시 견줘 봐.`
      : `${inLiving ? '생물' : '비생물'} 상자에 둔 카드 ${back.length}장이 돌아왔어. 그 상자의 기준과 다시 견줘 봐.`,
    '돌아온 카드가 스스로 자라는지, 씨앗이나 알을 남기는지 생각해 봐.', '개구리는 자라고 알을 낳아. 돌아온 카드도 그런지 하나씩 견줘 봐.'],
  p03: names => [`${names.join('·')} 카드가 돌아왔어. 카드에 적힌 모습을 다시 읽어 봐.`, '카드에서 양분을 어디서 얻는지 찾아봐. 먹는 모습이 있어? 죽은 것에 붙어 있어?', '무언가를 먹는 모습이 적힌 카드부터 자리를 찾아 주자. 그다음에 죽은 것에 붙어 자라는 카드를 찾아봐.'],
  p04: (role, pick) => [({
      producer: { plants: '풀은 늘었어? 모형 그림에서 풀이 어떻게 됐는지 봐.', leaves: '쌓인 낙엽 막대는 처음과 같아. 달라진 두 막대를 찾아봐.' },
      consumer: { food: '먹이가 줄었는지 볼 동물이 남아 있어? 풀이 어떻게 됐는지 봐.', leaves: '쌓인 낙엽 막대는 처음과 같아. 길어진 막대를 찾아봐.' },
      decomposer: { food: '풀과 동물 막대는 처음과 같아. 달라진 막대를 찾아봐.', plants: '풀 막대는 처음과 같아. 바닥에 무엇이 늘었는지 봐.' },
    }[role] || {})[pick] || '모형 그림에서 처음과 달라진 곳을 찾아봐.', '짙은 세로선(처음)보다 길어지거나 짧아진 막대는 어느 것이야?',
    { producer: '풀이 사라진 뒤 동물이 어떻게 됐는지 봐. 동물은 무엇을 먹고 살지?', consumer: '동물이 사라진 뒤 풀이 어떻게 됐는지 봐. 풀을 먹던 것은 누구였지?', decomposer: '풀과 동물은 그대로야. 바닥에 무엇이 늘었는지 봐.' }[role]],
  // reversed: the two do eat each other, the other way round; otherwise they are not linked at all.
  p05: reversed => [reversed ? '반대 방향이야. 둘 가운데 누가 누구를 먹는지 떠올려 봐.' : '이 둘은 먹고 먹히는 사이가 아니야. 먹히는 생물부터 다시 골라 봐.',
    '먹이 수첩을 열어 방금 고른 두 생물의 기록을 견줘 봐. 누가 누구를 먹는다고 적혀 있어?'],
  p06: pick => [{ always: '생물이 많아도 물이나 살 곳이 나빠지면 살기 어려워. 남은 먹이 길을 봐.', kept: '두 번 모두 A와 B에서 같은 생물을 뺐어. 뺀 생물에 × 표시가 두 그물 모두에 있지? 뱀까지 가는 선을 따라가 봐.' }[pick] || 'A와 B에서 뱀까지 가는 선을 손가락으로 따라가 봐.',
    'B에서 메뚜기를 빼도 뱀까지 가는 길이 있어. 그 길은 어떤 생물을 지나가?', 'A에서도 풀부터 뱀까지 선을 따라가 봐. B와 달리 어디에서 막혀?'],
  // 2026-12-11: a wrong reading of the two panels points back to the panels, never at the answer.
  p04read: () => ['짙은 세로선(처음)에서 가장 멀리 간 막대를 찾아봐.', '세 막대 끝을 처음 선과 하나씩 견줘 봐.', '막대마다 처음 선과 끝 사이가 얼마나 벌어졌는지 견줘 봐. 어느 쪽이 가장 멀어?'],
  p06effect: who => who === 'frog'
    ? ['B에서 메뚜기와 개구리 사이의 화살표를 찾아봐. 몇 개야?', '개구리는 무엇을 먹어? 그 먹이가 줄면 어떻게 될까?', '메뚜기에서 개구리까지 화살표를 손가락으로 짚어 봐. 사이에 다른 생물이 있어?']
    : ['뱀이 메뚜기를 먹어? B에서 메뚜기부터 뱀까지 화살표를 따라가 봐.', '메뚜기와 뱀 사이에 어떤 생물이 있는지 찾아봐.', '메뚜기에서 뱀까지 화살표를 손가락으로 짚어 봐. 중간에 어떤 생물을 지나?'],
  p06read: () => ['두 판 아래 「뱀까지 남은 먹이 길」 칸을 다시 읽어 봐.', '판마다 풀부터 뱀까지 화살표를 따라가 봐. 어디에서 끊겨?', '칸마다 ✓와 × 가운데 무엇이 적혔는지 하나씩 소리 내어 읽어 봐.'],
  // 2026-12-11: says how many slots miss, not which: each slot has two cards, so naming it would give the answer.
  p07: (wrong, keys) => [`${wrong.length}칸이 달라. 왼쪽 단서 글과 칸을 하나씩 견줘 봐.`, keys, '단서 문장을 「사람이 한 일 → 달라진 환경 → 생물에게 생긴 일」 순서로 나눠 읽어 봐.'],
  p08: pick => [{ automatic: '모든 물가가 저절로 똑같이 회복될까? 두 물가의 「변화 후」를 견줘 봐.', clear: '대책 없이 지낸 물가의 「변화 후」를 다시 봐. 물 색이 어땠어?' }[pick] || '두 대책 카드를 다시 눌러 배수구 아래의 물을 견줘 봐.',
    '대책 없이 지낸 물가의 「변화 후」에서 물 색과 쓰레기는 어떻게 됐어?', '두 물가의 「변화 후」를 다시 쓸어 봐. 무엇이 달랐고, 그 차이는 어떤 행동에서 생겼을까?'],
  p09: (ids, pick) => [pick === 'none' ? '세 막대가 정말 모두 점선을 넘었어? 막대 끝을 점선과 하나씩 견줘 봐.' : `「${placeNames[pick]}」 막대 끝은 점선을 넘었어. 다른 막대를 봐.`,
      '막대 끝과 점선 사이를 손가락으로 짚어 봐. 점선 왼쪽에서 멈춘 막대가 있어?',
      '고른 대책 카드가 돌보는 곳을 떠올려 봐. 아무 대책도 돌보지 않은 곳의 막대는 어디까지 왔어?'],
};
// Said back after a right answer: the evidence the student just saw.
export const proofNotes = {
  p02: '생물은 스스로 자라. 물·햇빛·흙·공기·돌은 생물이 사는 환경이야.',
  p03: '풀·해바라기는 양분을 만들고, 개구리·애벌레는 다른 생물을 먹고, 버섯은 분해해.',
  p08: '대책이 없던 물가는 흐려졌고, 오염원을 줄이고 서식처를 지킨 물가는 맑아졌지.',
};
