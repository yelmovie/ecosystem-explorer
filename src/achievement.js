// 나의 성취 기록 (2026-12-01).
// 저장하는 것: 활동마다 틀린 횟수(tries), 쓴 도움 가운데 가장 높은 단계(hints, 0~3), 첫 완료 기록 여부(done),
// 다시 도전해 끝낸 횟수(again). 다시 도전 중인 한 판(run)은 메모리에만 두고 다시 열 때 버린다. 성취 단계는 저장하지 않고 여기서 계산한다.
// 이 기능이 생기기 전에 끝낸 활동은 기록이 없으므로 「해냈어요」(완료)로만 보여 준다. 없는 사실을 지어내지 않는다.
import { activities } from './data.js';
import { standards, standardIndexes } from './curriculum.js';

const int = (value, max) => Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : 0;
const count = record => ({ tries: int(record?.tries, 999), hints: int(record?.hints, 3) });

// 저장값은 믿지 않는다: 아는 활동의 숫자와 참·거짓만 남긴다.
export function restoreAchievement(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const { id } of activities) {
    const saved = Object.hasOwn(raw, id) ? raw[id] : null;
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) continue;
    out[id] = { ...count(saved), done: saved.done === true };
    if (int(saved.again, 99)) out[id].again = int(saved.again, 99);
    // run(다시 도전 중인 판)은 되살리지 않는다: 새로고침하면 그 판은 끝내지 않은 것으로 본다.
  }
  return out;
}

// 지금 세고 있는 칸: 첫 도전은 기록 자체, 다시 도전은 run. 끝낸 활동을 그냥 눌러 보는 것은 세지 않는다.
function counting(state, id) {
  if (!activities.some(a => a.id === id)) return null;
  const all = state.achievement ||= {}, record = all[id];
  if (!state.completed.includes(id)) return all[id] ||= { tries: 0, hints: 0, done: false };
  return record?.run || null;
}
// 틀린 시도 한 번. step은 그때 받은 안내의 단계(1 다시 볼 곳, 2 견줄 단서, 3 절반 함께 풀기).
export function noteTry(state, id, step = 1) {
  const now = counting(state, id); if (!now) return;
  now.tries = Math.min(999, now.tries + 1); now.hints = Math.max(now.hints, int(step, 3));
}
// 도토의 힌트를 step 단계(1~3)까지 열었다.
export function noteHint(state, id, step) { const now = counting(state, id); if (now) now.hints = Math.max(now.hints, int(step, 3)); }
// 첫 완료: 완료 표시를 넣기 전에 부른다.
export function noteDone(state, id) {
  if (!activities.some(a => a.id === id) || state.completed.includes(id)) return;
  const all = state.achievement ||= {}; (all[id] ||= { tries: 0, hints: 0, done: false }).done = true;
}
export const replaying = (state, id) => !!state.achievement?.[id]?.run;
// 다시 도전은 끝낸 활동만. p10은 엔딩·인증서 흐름이 있어 빼 둔다. 끝낸 답은 app.js가 메모리에 두고, 끝내지 않고 나가면 되돌린다.
export const canReplay = (state, id) => id !== 'p10' && state.completed.includes(id) && !replaying(state, id);
// 다시 도전 시작: 끝낸 활동만. 보상·완료 기록은 그대로 둔다.
export function startReplay(state, id) {
  if (!state.completed.includes(id) || !activities.some(a => a.id === id)) return false;
  const all = state.achievement ||= {}; (all[id] ||= { tries: 0, hints: 0, done: false }).run = { tries: 0, hints: 0 };
  return true;
}
// 다시 도전을 끝냈다: 더 나은 판(도움 단계가 낮거나, 같으면 덜 틀린 판)만 기록으로 남긴다.
export function finishReplay(state, id) {
  const record = state.achievement?.[id], run = record?.run; if (!run) return null;
  const better = !record.done || run.hints < record.hints || (run.hints === record.hints && run.tries < record.tries);
  if (better) Object.assign(record, { tries: run.tries, hints: run.hints, done: true });
  record.again = Math.min(99, (record.again || 0) + 1); delete record.run;
  return { better, level: activityLevel(state, id) };
}

// 단계: solo 혼자 해냈어요 · helped 도움받아 해냈어요 · done 해냈어요(기록 없는 예전 완료) · open 아직 도전 중
export const levelNames = { solo: '혼자 해냈어요', helped: '도움받아 해냈어요', done: '해냈어요', open: '아직 도전 중' };
export function activityLevel(state, id) {
  if (!state.completed.includes(id)) return 'open';
  const record = state.achievement?.[id];
  return record?.done ? (record.hints > 2 ? 'helped' : 'solo') : 'done';
}
// 성취기준을 아이 말로 옮긴 문장(원문은 curriculum.js, 교사용 보기에 함께 나온다).
export const standardInChildWords = [
  '생태계를 이루는 것을 생물과 비생물로 나눌 수 있어요.',
  '먹고 먹히는 관계를 먹이그물로 나타낼 수 있어요.',
  '사람이 생태계에 주는 영향을 알고, 지키는 일을 실천할 수 있어요.',
];
// 성취기준 하나에 묶인 활동을 모아 단계를 정한다.
export function standardLevels(state) {
  return standards.map(([code, text], index) => {
    const acts = activities.filter((_, i) => standardIndexes(i + 1).includes(index)).map(a => {
      const record = state.achievement?.[a.id], level = activityLevel(state, a.id);
      return { id: a.id, title: a.title, verb: a.verb, level, tries: record?.done ? record.tries : null, hints: record?.done ? record.hints : null, again: record?.again || 0 };
    });
    const levels = acts.map(a => a.level);
    const level = levels.includes('open') ? 'open' : levels.includes('helped') ? 'helped' : levels.includes('done') ? 'done' : 'solo';
    return { code, text, child: standardInChildWords[index], level, activities: acts };
  });
}

// 「나의 성취 기록」 한 칸(학생·교사 같은 내용). 단계는 그림 배지와 글이 함께 나온다. 이름·개인정보는 없다.
const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const badgeSrc = level => `./assets/achievement/badge-${level}.webp`;
const badge = (level, cls = '') => `<img class="ach-badge ${cls}" src="${badgeSrc(level)}" alt="" width="96" height="96" decoding="async" draggable="false">`;
export function achievementHtml(state, { teacher = false } = {}) {
  const rows = standardLevels(state), doneCount = state.completed.length;
  const act = a => `<li class="ach-act is-${a.level}">${badge(a.level, 'small')}<span><b>${esc(a.title)}</b><small>${levelNames[a.level]}${a.tries === null ? '' : ` · 다시 살펴본 횟수 ${a.tries}번 · 도움 ${a.hints ? `${a.hints}단계까지` : '없이'}`}${a.again ? ` · 다시 도전 ${a.again}번` : ''}</small></span></li>`;
  return `<div class="ach-sheet${teacher ? ' is-teacher' : ''}"><p class="ach-lead">${teacher ? `활동 ${doneCount}/10 완료. 단계는 이 기기에 남은 기록(틀린 횟수, 쓴 도움 단계)으로 계산했어요. 이름은 저장하지 않아요.` : '내가 해낸 것을 살펴봐요. 끝낸 활동은 「다시 도전」으로 도움 없이 해 볼 수 있어요.'}</p>\
<ul class="ach-legend" aria-label="배지 뜻">${['solo', 'helped', 'done', 'open'].map(level => `<li>${badge(level, 'small')}<span>${levelNames[level]}</span></li>`).join('')}</ul>\
<ol class="ach-rows">${rows.map(row => `<li class="ach-row is-${row.level}">${badge(row.level)}<div class="ach-copy"><h3>${esc(row.child)}</h3><p class="ach-level">${levelNames[row.level]}</p>\
${teacher ? `<p class="ach-standard">${esc(row.code)} ${esc(row.text)}</p>` : ''}<ul class="ach-acts">${row.activities.map(act).join('')}</ul></div></li>`).join('')}</ol>\
${teacher ? '<p class="ach-foot">혼자 해냈어요: 묶인 활동을 모두 끝냈고 3단계 도움(절반을 함께 풀기)을 쓴 활동이 없음 · 도움받아 해냈어요: 모두 끝냈고 3단계 도움을 쓴 활동이 있음 · 해냈어요: 기록 기능이 생기기 전에 끝낸 활동이 있음 · 아직 도전 중: 남은 활동이 있음. 실제 성취는 수업에서 교사가 확인해 주세요.</p>' : ''}</div>`;
}
