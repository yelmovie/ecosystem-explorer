// The bars are qualitative model indices, not real populations or percentages.
export function changeFromBaseline(value, baseline = 65) {
  return value < baseline ? '처음보다 감소' : value > baseline ? '처음보다 증가' : '처음과 같음';
}
// The result and deepest hint share the same qualitative comparison.
// What the model picture shows: the grass, the animals and the fallen leaves on the ground.
export const experimentLabels = ['풀','동물','쌓인 낙엽'];
export function experimentSummary(values) {
  return experimentLabels.map((label, i) => `${label} ${changeFromBaseline(values[i])}`).join(' · ');
}
const safe = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// read (2026-12-22): the student reads the graph itself. With read.action each row becomes a button (read.value(i)) and the
// word beside the bar is hidden; read.line draws the care line (strategy bars) the reading is about, before and after.
export const careLine = 50;
export function renderMetrics(values, labels = ['물 상태','서식처','숲 상태'], read = null) {
  const experiment = labels[0] === experimentLabels[0];
  return `<div class="metrics ${experiment ? 'baseline-metrics' : ''}${read?.action ? ' metrics-read' : ''}" role="${read?.action ? 'group' : 'list'}" aria-label="${experiment ? '처음 상태와 비교한 모형 변화' : '생태계 돌봄 상태'}">${values.map((raw,i) => {
    const v = Number.isFinite(raw) ? Math.max(0, Math.min(100, raw)) : 0;
    const description = experiment ? changeFromBaseline(v) : v < careLine ? '돌봄 필요' : v < 70 ? '개선 중' : '좋아짐';
    const bar = `<span>${safe(labels[i])}</span><div class="meter" aria-hidden="true"><i style="width:${v}%"></i>${experiment ? '<span class="baseline-tick" title="처음 상태"></span>' : ''}${read?.line ? `<span class="care-line" style="left:${read.line}%"></span>` : ''}</div>`;
    return read?.action ? `<button type="button" class="metric-read" data-action="${read.action}" data-value="${safe(read.value(i))}" aria-label="${safe(labels[i])} 막대">${bar}<b aria-hidden="true">${read.line ? '' : '?'}</b></button>`
      : `<div role="listitem">${bar}<b>${description}</b></div>`;
  }).join('')}</div>`;
}
