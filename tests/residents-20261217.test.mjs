import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { residents } from '../src/residents.js';
import { voiceLines } from '../src/voice-lines.js';
import { chapters } from '../src/data.js';
const file = path => readFileSync(new URL('../' + path, import.meta.url));

test('장소마다 주민 한 명이 있고 그림·음성이 대사와 맞는다', () => {
  assert.equal(residents.length, chapters.length);
  const record = JSON.parse(file('docs/VOICE-RESIDENTS-20261217.json'));
  residents.forEach((r, i) => {
    assert.ok(file(`assets/web/resident-${r.art}.webp`).length > 1000, r.name);
    for (const kind of ['arrive', 'thanks']) {
      const id = `resident-${i + 1}-${kind}`, line = voiceLines.find(item => item.id === id), rec = record.lines.find(item => item.key === id);
      assert.equal(line.text, r[kind]); assert.equal(line.speaker, r.name); assert.equal(rec.text, r[kind], id);
      assert.equal(createHash('sha256').update(file(line.src.slice(2))).digest('hex'), rec.sha256, id);
    }
  });
});

test('도착 인사는 활동에서 알아낼 개념 낱말을 미리 말하지 않는다', () => {
  for (const r of residents) assert.doesNotMatch(r.arrive, /생물|비생물|생산자|소비자|분해자|먹이|양분|원인|서식처|쓰레기|벌목|오염/, r.name);
});

// 2026-12-18: the resident stands on the map once the place is done and says three more lines, one per press.
test('지도에 선 주민은 그림이 있고 세 턴의 대사와 음성이 맞는다', () => {
  const record = JSON.parse(file('docs/VOICE-RESIDENTS-CHAT-20261218.json'));
  residents.forEach((r, i) => {
    assert.ok(file(`assets/web/resident-px-${r.art}.webp`).length > 1000, r.name);
    assert.equal(r.chat.length, 3, r.name); assert.equal(new Set(r.chat).size, 3, r.name);
    r.chat.forEach((text, k) => {
      const id = `resident-${i + 1}-chat-${k + 1}`, line = voiceLines.find(item => item.id === id), rec = record.lines.find(item => item.key === id);
      assert.equal(line.text, text); assert.equal(line.speaker, r.name); assert.equal(rec.text, text, id);
      assert.equal(createHash('sha256').update(file(line.src.slice(2))).digest('hex'), rec.sha256, id);
      // p06's wrong answer says more kinds are always safe; a resident must not teach that.
      assert.doesNotMatch(text, /항상|언제나|무조건/, id);
    });
  });
  assert.equal(record.lines.length, residents.length * 3);
});

test('지도 주민은 마친 장소에만 서고 지도 그림 안의 다섯 자리에 놓인다', () => {
  const pages = String(file('src/app-pages.js')), actions = String(file('src/app-actions.js'));
  const spots = JSON.parse(pages.match(/const RESIDENT_SPOTS=(\[\[.*?\]\]);/)[1]);
  assert.equal(spots.length, residents.length);
  for (const [x, y] of spots) assert.ok(x > 60 && x < 1612 && y > 140 && y < 941, `${x},${y}`);
  assert.match(pages, /mapResidents = \(\) => residents\.map\(\(r,i\)=>chapterDone\(UI\.state,i\)\?/);
  assert.match(pages, /\$\{webNodes\(next\)\}\$\{mapResidents\(\)\}/);
  assert.match(actions, /action==='resident-chat'/);
});
