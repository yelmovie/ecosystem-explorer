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
