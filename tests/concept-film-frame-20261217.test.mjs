import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The film carries its own title, conclusion band and captions, so the controls must stand beside it, not on it.
test('개념 영상은 멈췄을 때 위쪽 줄과 아래 도크 사이로 줄어든다', () => {
  const css = readFileSync(new URL('../src/scene-stage.css', import.meta.url), 'utf8');
  const js = readFileSync(new URL('../src/app-modals.js', import.meta.url), 'utf8');
  const rule = css.match(/dialog#modal\.concept-full:not\(\.concept-playing\)>\.concept-video\{([^}]*)\}/);
  assert.ok(rule, '멈춤 상태의 영상 상자 규칙이 있어야 한다');
  assert.match(rule[1], /top:var\(--concept-top/);
  assert.match(rule[1], /height:calc\(100% - var\(--concept-top[^)]*\) - min\(var\(--concept-bottom/);
  for (const name of ['--concept-top', '--concept-bottom']) assert.ok(js.includes(`setProperty('${name}'`), `${name} 값을 재서 넣어야 한다`);
  assert.match(css, /concept-full\.concept-playing \.concept-top \.science-focus-rail:not\(#_\)\{opacity:0/, '재생 중에는 장면 칩이 영상 제목을 덮지 않는다');
});

test('폰 가로에서는 조작부가 영상 옆 한 줄에 선다: 두 구역이 모든 화면을 빠짐없이 나눈다', () => {
  const css = readFileSync(new URL('../src/scene-stage.css', import.meta.url), 'utf8');
  const short = '(max-height:520px) and (min-aspect-ratio:8/5)';
  assert.ok(css.includes(`@media not all and ${short}{`), '태블릿 구역은 폰 가로 구역의 나머지다');
  const side = css.split(`@media${short}{`)[1];
  assert.ok(side, '폰 가로 구역이 있어야 한다');
  assert.match(side, /dialog#modal\.concept-full>\.concept-video:not\(#_\)\{width:calc\(100% - var\(--concept-side\)\)/, '영상은 조작부 자리를 비우고, 재생 중에도 같은 크기다');
  assert.match(side, /\.concept-dock:not\(#_\)\{left:auto;right:/);
});
