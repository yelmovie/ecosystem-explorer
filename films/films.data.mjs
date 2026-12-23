// Ten films, one idea each. Text comes from src/learning.js (title, cue times); each film
// adds only name tags and its one-line conclusion. Changes are relative stages
// (처음 / 제거 후 / 복원 후, 대책 없이 / 보전), never counts, days or percentages.
// Cue times: beat 1 = cues[0], beat 2 = cues[1], beat 3 = cues[2] (the app's captions switch there too).
// poses: Moa's pose for each cue's line (look · point · think · surprise · thumb · cheer).
// 2026-12-11: no picture file is in more than two films (the frog's two drawings are in three each: six stages use the frog).
export const films = {
  p01: {
    conclusion: '움직임보다 살아가는 특징을 살펴봐', keyword: '살아가는 특징', poses: ['look', 'point', 'thumb'],
    build(k, [, b, c]) {
      const water = k.art('water', 400, 560, 250, 0.7, { alt: '흐르는 물' });
      k.arrow([280, 720], [520, 720], 1.4, { color: '#5cb6c9', width: 8, sound: null });
      k.label('물: 흐르지만 자라지 않아', 400, 820, 2.4, { to: [400, 660] });
      const grass = k.art('alt-plants', 790, 590, 270, 1.2, { how: 'fade', alt: '풀' }); // the same grass, small first, then grown (fade in: a pop would undo the small start)
      k.move(grass, { scale: .5, transformOrigin: '50% 100%' }, 1.2, .01);
      const mush = k.art('mushroom', 1180, 600, 250, 1.6, { how: 'fade', alt: '버섯' }); // this stage counts living things: the log has no moss
      k.move(mush, { scale: .72, transformOrigin: '50% 100%' }, 1.6, .01);
      // Beat 2: the two living things grow; water does not.
      k.punch(990, 600, b + .1, 1.08, 3.8);
      k.move(grass, { scale: 1 }, b + .5, 1.0);
      k.sfx('pop', b + .5, .5);
      k.label('풀: 자라', 790, 380, b + 1.2, { to: [790, 470], accent: true });
      k.move(mush, { scale: 1 }, b + 1.5, 1.0);
      k.label('버섯: 자라', 1180, 400, b + 2.2, { to: [1180, 480], accent: true });
      // Beat 3: sort by living features.
      k.label('생물', 790, 790, c + .2, { size: 36 });
      k.label('생물', 1180, 790, c + .4, { size: 36, sound: null });
      k.fade(water, c + .3, .45, .5);
      k.sfx('found', c + .9, .5);
    },
  },
  p02: {
    conclusion: '생물과 비생물 요소가 함께 생태계를 이뤄', keyword: '생태계', poses: ['point', 'look', 'cheer'],
    build(k, [, b, c]) {
      const spots = { tree: [300, 470], sun: [640, 400], frog: [980, 470], water: [450, 720], mushroom: [800, 730], soil: [1150, 720] };
      const pic = { sun: 'alt-sun', frog: 'alt-frog', water: 'alt-water' }; // soil and mushroom stay: the second drawings add a worm and moss
      const s = Object.fromEntries(Object.entries(spots).map(([id, [x, y]], i) => [id, k.art(pic[id] || id, x, y, 190, 0.6 + i * .25, { sound: i % 2 ? null : 'drop' })]));
      // Beat 1 end: living things gather on the left.
      k.move(s.tree, { y: 50 }, 3.0);
      k.move(s.frog, { x: -460, y: 50 }, 3.2);
      k.move(s.mushroom, { x: -390, y: -10 }, 3.4);
      k.heading('생물 · 스스로 자라', 410, 360, 4.0);
      // Beat 2: non-living factors gather on the right.
      k.move(s.sun, { x: 320, y: 120 }, b + .2);
      k.move(s.water, { x: 730, y: -200 }, b + .4);
      k.move(s.soil, { x: -80 }, b + .6);
      k.heading('비생물 요소 · 햇빛·물·흙', 1070, 360, b + 1.2);
      k.punch(1000, 560, b + .3, 1.06, 3.4);
      // Beat 3: one frame around both groups.
      k.frame(150, 280, 1290, 600, c + .2);
      k.label('생태계', 790, 860, c + 1.0, { accent: true, size: 44 });
      k.sfx('found', c + 1.0, .5);
    },
  },
  p03: {
    conclusion: '생산자·소비자·분해자는 양분을 얻는 방법이 달라', keyword: '양분을 얻는 방법', poses: ['point', 'look', 'thumb'],
    build(k, [, b, c]) {
      k.art('sun', 250, 370, 160, 0.6, { alt: '햇빛' });
      k.photo('obs-plant', 380, 640, 250, 1.1, { ratio: 1, how: 'pop', label: '풀' });
      k.sfx('drop', 1.1, .5);
      k.arrow([285, 435], [345, 525], 1.7, { color: 'var(--amber)', width: 8, dashed: true, sound: null });
      k.label('생산자<small>햇빛으로 양분을 만들어</small>', 400, 830, 2.4, { to: [390, 770], accent: true, size: 38 });
      // Beat 2: a consumer eats.
      k.art('alt-grasshopper', 690, 650, 200, b + .2, { alt: '메뚜기' });
      k.art('alt-frog', 990, 610, 240, b + .6, { flip: true, alt: '메뚜기 쪽으로 뛰는 개구리' });
      k.arrow([790, 645], [880, 630], b + 1.2, { width: 8 });
      k.label('소비자<small>다른 생물을 먹어 양분을 얻어</small>', 820, 330, b + 1.9, { to: [960, 510], accent: true, size: 38 });
      // Beat 3: a decomposer breaks down dead things.
      k.photo('obs-mushroom', 1250, 660, 250, c + .2, { ratio: 1, how: 'pop', label: '죽은 나무와 낙엽 사이의 버섯' });
      k.sfx('drop', c + .2, .5);
      k.label('분해자<small>죽은 생물을 분해해 양분을 얻어</small>', 1215, 452, c + .9, { to: [1250, 535], accent: true, size: 38 });
      k.sfx('found', c + 1.3, .5);
    },
  },
  p04: {
    conclusion: '한 역할만 바꾸고 비교하면 그 역할이 보여', keyword: '비교', poses: ['think', 'surprise', 'cheer'],
    build(k, [, b, c]) {
      k.phase(['처음', '분해자 제거 후', '복원 후'], [0.4, b + .2, c + .2]);
      k.photo('obs-plant', 330, 620, 210, 0.7, { ratio: 1, how: 'pop', label: '풀' });
      k.sfx('drop', 0.7, .5);
      k.art('frog', 640, 620, 210, 1.0, { sound: null });
      const mush = k.art('alt-mushroom', 950, 610, 230, 1.3);
      const pile = k.art('leaves', 1250, 700, 200, 1.6, { alt: '낙엽' });
      k.move(pile, { scale: .6 }, 1.6, .01);
      k.until(c, () => k.label('분해자만 없애 볼게', 950, 380, 2.3, { to: [950, 500] }));
      const mark = k.remove(mush, 950, 610, 230, 3.4);
      // Beat 2: time passes, fallen leaves are not broken down.
      k.punch(1200, 680, b + .4, 1.12, 3.6);
      k.move(pile, { scale: 1.05 }, b + .7, 1.4);
      const pile2 = k.art('alt-leaves', 1170, 760, 170, b + 1.4, { how: 'rise', sound: 'drop' });
      k.until(c + .6, () => k.label('낙엽이 쌓여<small>분해가 느려졌어</small>', 1290, 470, b + 2.2, { to: [1250, 590], accent: true }));
      // Beat 3: restore and compare with the start.
      k.restore(mush, mark, c + .1);
      k.fade(pile2, c + .7, 0, .8);
      k.move(pile, { scale: .65 }, c + .7, 1.2);
      k.label('처음처럼 돌아와', 1250, 860, c + 1.4, { size: 36 });
    },
  },
  p05: {
    // 2026-12-11: the game's own web (식물·메뚜기·애벌레·개구리·참새·뱀 in the same places) and its words:
    // 「식물」 (not 풀), and the grasshopper is eaten by two animals, as the stage's prediction shows.
    conclusion: '화살표: 먹히는 생물 → 먹는 생물', keyword: '먹히는 생물 → 먹는 생물', poses: ['look', 'point', 'thumb'],
    build(k, [, b, c]) {
      const P = { plants: [300, 560], grasshopper: [620, 390], caterpillar: [620, 730], frog: [960, 390], sparrow: [960, 730], snake: [1280, 560] };
      const N = { plants: '식물', grasshopper: '메뚜기', caterpillar: '애벌레', frog: '개구리', sparrow: '참새', snake: '뱀' };
      const node = (id, t, how = 'pop', sound = 'drop') => { k.art(`alt-${id}`, ...P[id], 190, t, { how, sound, alt: N[id] }); k.label(N[id], P[id][0], P[id][1] + 118, t + .3, { size: 30, sound: null }); };
      const link = (a, z, t, o = {}) => k.arrow(P[a], P[z], t, { color: 'var(--amber)', width: 9, gap: 100, ...o });
      node('plants', 0.5); node('grasshopper', 1.1);
      link('plants', 'grasshopper', 2.0);
      // Beat 2: two animals eat the grasshopper.
      k.punch(790, 480, b + .2, 1.08, 3.6);
      node('frog', b + .3); node('sparrow', b + .7, 'pop', null);
      link('grasshopper', 'frog', b + 1.3);
      link('grasshopper', 'sparrow', b + 1.9);
      // Beat 3: the rest of the web the student joined; every arrow runs from the eaten to the eater.
      node('caterpillar', c + .1, 'fade', null); node('snake', c + .2, 'fade', null);
      [['plants', 'caterpillar'], ['caterpillar', 'frog'], ['caterpillar', 'sparrow'], ['frog', 'snake'], ['sparrow', 'snake']]
        .forEach(([a, z], i) => link(a, z, c + .5 + i * .15, { color: 'var(--ink)', width: 6, dur: .35, sound: i ? null : 'drop' }));
      k.label('먹히는 생물', 300, 395, c + 1.5, { to: [300, 470], size: 34 });
      k.label('먹는 생물', 1280, 395, c + 1.8, { to: [1280, 470], size: 34, sound: null });
      k.sfx('found', c + 2.2, .5);
    },
  },
  p06: {
    // 2026-12-11: the stage compares A (한 갈래 먹이사슬) and B (여러 갈래 먹이그물) with the same organism taken out,
    // and reads 「뱀까지 남은 먹이 길」 under each. The film replays that comparison.
    conclusion: '먹이그물에는 다른 먹이 길이 남아', keyword: '다른 먹이 길', poses: ['think', 'surprise', 'point'],
    build(k, [, b, c]) {
      const at = x0 => ({ plants: [x0 + 70, 550], grasshopper: [x0 + 220, 430], caterpillar: [x0 + 220, 670], frog: [x0 + 400, 430], sparrow: [x0 + 400, 670], snake: [x0 + 550, 550] });
      const A = at(110), B = at(780), S = 105, G = 62;
      const ink = { width: 6, gap: G, dur: .3, sound: null };
      k.frame(110, 330, 620, 470, 0.3, { color: 'var(--ink)' });
      k.heading('A · 한 갈래 먹이사슬', 420, 296, 0.5, { size: 34 });
      k.frame(780, 330, 620, 470, 0.6, { color: 'var(--ink)' });
      k.heading('B · 여러 갈래 먹이그물', 1090, 296, 0.8, { size: 34 });
      const chain = ['plants', 'grasshopper', 'frog', 'snake'];
      const a = Object.fromEntries(chain.map((id, i) => [id, k.art(id, ...A[id], S, 1.0 + i * .15, { sound: i ? null : 'drop' })]));
      const chainEdges = [['plants', 'grasshopper'], ['grasshopper', 'frog'], ['frog', 'snake']];
      chainEdges.forEach(([p, q], i) => k.arrow(A[p], A[q], 1.7 + i * .2, ink));
      const web = ['plants', 'grasshopper', 'caterpillar', 'frog', 'sparrow', 'snake'];
      const w = Object.fromEntries(web.map((id, i) => [id, k.art(id, ...B[id], S, 2.4 + i * .12, { sound: i ? null : 'drop' })]));
      const webEdges = [['plants', 'grasshopper'], ['plants', 'caterpillar'], ['grasshopper', 'frog'], ['grasshopper', 'sparrow'], ['caterpillar', 'frog'], ['caterpillar', 'sparrow'], ['frog', 'snake'], ['sparrow', 'snake']];
      webEdges.forEach(([p, q], i) => k.arrow(B[p], B[q], 3.1 + i * .1, { ...ink, sound: i ? null : 'drop' }));
      // Beat 2: the grasshopper leaves both models; A loses its only way to the snake.
      const grey = { color: '#c4c9bf', width: 8, gap: G, sound: null, z: 9 };
      k.remove(a.grasshopper, ...A.grasshopper, 120, b + .2, { word: '사라짐' });
      k.remove(w.grasshopper, ...B.grasshopper, 120, b + .2, { word: '사라짐', sound: null }); // one swap for both: two at once clip
      k.punch(420, 560, b + .4, 1.1, 3.4);
      chainEdges.slice(0, 2).forEach(([p, q]) => k.arrow(A[p], A[q], b + .7, grey));
      [['plants', 'grasshopper'], ['grasshopper', 'frog'], ['grasshopper', 'sparrow']].forEach(([p, q]) => k.arrow(B[p], B[q], b + .7, grey));
      k.arrow(A.frog, A.snake, b + 1.3, grey);
      k.fade(a.frog, b + 1.3, .35, .5); k.fade(a.snake, b + 1.3, .35, .5);
      k.label('뱀까지 남은 길 × 없음', 420, 800, b + 2.0, { size: 32 });
      // Beat 3: in B the paths through the caterpillar still reach the snake.
      [['plants', 'caterpillar'], ['caterpillar', 'frog'], ['frog', 'snake'], ['caterpillar', 'sparrow'], ['sparrow', 'snake']]
        .forEach(([p, q], i) => k.arrow(B[p], B[q], c + .1 + i * .22, { color: 'var(--forest)', width: 9, gap: G, dur: .3, sound: i ? null : 'drop', z: 11 }));
      k.label('뱀까지 남은 길 ✓ 있음', 1090, 800, c + 1.3, { size: 32, accent: true });
      k.sfx('found', c + 1.5, .5);
    },
  },
  p07: {
    // 2026-12-11: the stage's own three picture cards (오염 물질 흘려보내기 → 물의 오염 → 물속 생물이 살기 어려워짐),
    // one after another, then the chain's three boxes above them.
    conclusion: '사람의 행동 → 환경 변화 → 생물의 영향', keyword: '환경 변화', poses: ['look', 'surprise', 'point'],
    build(k, [, b, c]) {
      const X = [320, 770, 1220], Y = 560, S = 340;
      const card = (i, src, name, t) => { k.photo(src, X[i], Y, S, t, { ratio: 1, how: 'pop', label: name }); k.sfx('drop', t, .5); k.label(name, X[i], Y + S / 2 + 44, t + .5, { size: 30, sound: null }); };
      const next = (i, t, y = Y, pad = S / 2 + 8) => k.arrow([X[i] + pad, y], [X[i + 1] - pad, y], t, { width: 8, sound: null, z: 45 });
      card(0, 'cause-dump', '오염 물질 흘려보내기', 0.6);
      next(0, 2.2);
      card(1, 'cause-murky', '물의 오염', 2.7);
      // Beat 2: who lives in that water.
      k.punch(995, 560, b + .1, 1.08, 3.7);
      next(1, b + .5);
      card(2, 'cause-fish', '물속 생물이 살기 어려워짐', b + 1.0);
      // Beat 3: the chain, read left to right.
      k.label('사람의 행동', X[0], 330, c + .2, { size: 34 });
      next(0, c + .4, 330, 135);
      k.label('환경 변화', X[1], 330, c + .6, { size: 34, accent: true });
      next(1, c + .8, 330, 135);
      k.label('생물의 영향', X[2], 330, c + 1.0, { size: 34 });
    },
  },
  p08: {
    conclusion: '같은 장소를 같은 조건에서 전후 비교해', keyword: '같은 조건', poses: ['look', 'think', 'thumb'],
    build(k, [, b, c]) {
      const big = [k.photo('river-before', 760, 570, 1000, 0.5, { label: '변화 전 물가' })];
      k.phase(['변화 전', '대책 없이 지낸 뒤', '다시 처음에서 · 대책 실행', '같은 장소 비교'], [0.5, 2.6, b + .2, c + .2]);
      big.push(k.wipe('river-neglect', 760, 570, 1000, 2.6));
      k.until(b + .2, () => k.label('쓰레기와 흐린 물이 늘었어', 760, 850, 3.6, { size: 36 }));
      // Beat 2: back to the same start, then protect it.
      big.push(k.photo('river-before', 760, 570, 1000, b + .2, { z: 7, how: 'fade' }));
      big.push(k.wipe('river-protect', 760, 570, 1000, b + 1.0, { z: 8 }));
      big.forEach(sel => k.fade(sel, c + .2, 0, .4));
      k.until(c + .2, () => k.label('오염원 줄이기 + 서식처 보호', 760, 850, b + 1.9, { size: 36, accent: true }));
      // Beat 3: the two results side by side, same frame.
      k.photo('river-neglect', 450, 570, 620, c + .2, { z: 20, label: '대책 없이' });
      k.photo('river-protect', 1110, 570, 620, c + .5, { z: 20, label: '보전 대책' });
      k.label('대책 없이', 450, 790, c + .8, { size: 34, z: 41 });
      k.label('보전 대책', 1110, 790, c + 1.0, { size: 34, z: 41, accent: true, sound: null });
    },
  },
  p09: {
    conclusion: '먹이와 살 곳이 있어야 생물이 돌아와', keyword: '먹이와 살 곳', poses: ['point', 'think', 'cheer'],
    build(k, [, b, c]) {
      // 2026-12-24: the stage's own order (물가 되살리기) on the stage's own river: stop the dirty water, then clear and plant,
      // then the living things come back along the food path. No points, plans or bars.
      const X = 640, Y = 590, W = 1060, at = (px, py) => [X - W / 2 + px * W / 100, Y - W * 9 / 32 + py * W * 9 / 1600], river = [];
      const put = (sel, p) => river.push([sel, p]), art = (src, p, w, t, opt) => put(k.art(src, ...p, w, t, { z: 12, ...opt }), p);
      const heal = (part, t, z, sound) => put(k.wipe(`restore-heal-${part}`, X, Y, W, t, { z, layer: true, sound }), [X, Y]);
      put(k.photo('river-neglect', X, Y, W, 0.4, { label: '더러운 물이 흐르는 물가' }), [X, Y]);
      art('restore-filter', at(19.4, 42.5), 122, 1.5, { alt: '거름망' });
      heal('water', 2.2, 7);
      k.until(b, () => k.label('더러운 물 막기', 500, 370, 1.9, { to: at(21, 38), size: 40, sound: null }));
      // Beat 2: clear the litter, plant the bare hill.
      heal('spots', b + .3, 6); heal('bank', b + .6, 6, null);
      k.until(c, () => k.label('쓰레기 치우기', 360, 850, b + .8, { to: at(12, 66), size: 40, sound: null }));
      [[69, 38], [79, 47], [87.5, 33]].forEach(([x, y], n) => art('sapling', at(x, y - 5), 112, b + 1.8 + n * .35, { alt: '어린나무' }));
      heal('hill', b + 2.9, 8, null);
      k.until(c, () => k.label('나무 심기', 920, 850, b + 2.1, { to: at(79, 56), size: 40, sound: null }));
      // The whole river steps back to make room for the animals.
      const S = .84, to = [560, 580];
      river.forEach(([sel, [px, py]]) => k.move(sel, { scale: S, x: Math.round(to[0] + S * (px - X) - px), y: Math.round(to[1] + S * (py - Y) - py) }, c, .6));
      // Beat 3: food first, then who eats it.
      const P = { plants: [1130, 430], grasshopper: [1335, 530], frog: [1130, 650], snake: [1335, 770] }, ids = Object.keys(P);
      ids.forEach((id, i) => k.art(id, ...P[id], 170, c + .6 + i * .65, { sound: 'drop' }));
      ids.slice(1).forEach((id, i) => k.arrow(P[ids[i]], P[id], c + 1 + i * .65, { color: 'var(--forest)', width: 9, gap: 92, dur: .3, sound: null, z: 11 }));
      k.sfx('found', c + 2.9, .5);
    },
  },
  p10: {
    // 2026-12-11: the stage's loop. A first design without the caterpillar passes, fails 「메뚜기 없이 시험」 (no way to the
    // frog, sparrow and snake), and the fix the game asks for is adding the caterpillar's links → 「수정안 시험」 passes.
    conclusion: '시험하고 고치는 과정이 생태계 설계야', keyword: '시험하고 고치는', poses: ['point', 'think', 'cheer'],
    build(k, [, b, c]) {
      k.phase(['설계', '메뚜기 없이 시험', '수정안 시험'], [0.4, b + .1, c + .1]);
      k.art('sun', 260, 380, 110, 0.5, { sound: null });
      k.art('water', 390, 380, 110, 0.7, { sound: null });
      k.art('soil', 520, 380, 110, 0.9);
      k.label('빛·물·흙', 710, 380, 1.3, { size: 32, sound: null });
      const P = { plants: [240, 640], grasshopper: [520, 500], caterpillar: [520, 780], frog: [800, 500], sparrow: [800, 780], snake: [1080, 640] };
      const n = Object.fromEntries(['plants', 'grasshopper', 'frog', 'sparrow', 'snake'].map((id, i) => [id, k.art(id, ...P[id], 150, 1.4 + i * .2, { sound: i % 2 ? null : 'drop' })]));
      k.art('alt-mushroom', 1300, 640, 150, 2.4, { sound: null, alt: '버섯' });
      k.label('분해자', 1300, 520, 2.7, { size: 32 });
      const ink = { width: 6, gap: 85, dur: .35, sound: null }, grey = { color: '#c4c9bf', width: 8, gap: 85, sound: null, z: 9 };
      const green = { color: 'var(--forest)', width: 9, gap: 85, dur: .3, sound: null, z: 11 };
      const first = [['plants', 'grasshopper'], ['grasshopper', 'frog'], ['grasshopper', 'sparrow'], ['frog', 'snake'], ['sparrow', 'snake']];
      first.forEach(([a, z], i) => k.arrow(P[a], P[z], 2.8 + i * .18, { ...ink, sound: i ? null : 'drop' }));
      // Beat 2: the test — without the grasshopper nothing reaches the frog, the sparrow or the snake.
      k.remove(n.grasshopper, ...P.grasshopper, 165, b + .5, { word: '사라짐' });
      first.slice(0, 3).forEach(([a, z]) => k.arrow(P[a], P[z], b + .9, grey));
      first.slice(3).forEach(([a, z]) => k.arrow(P[a], P[z], b + 1.5, grey));
      k.until(c, () => k.label('먹이 길이 끊겼어', 1080, 800, b + 2.2, { to: [1080, 715] }));
      // Beat 3: the fix — add the caterpillar and its links, then test again.
      k.punch(660, 700, c + .1, 1.08, 3.2);
      k.art('caterpillar', ...P.caterpillar, 150, c + .5, { alt: '애벌레' }); // after the zoom sound, not on it
      [['plants', 'caterpillar'], ['caterpillar', 'frog'], ['caterpillar', 'sparrow']].forEach(([a, z], i) => k.arrow(P[a], P[z], c + .8 + i * .25, { ...green, sound: i ? null : 'drop' }));
      first.slice(3).forEach(([a, z], i) => k.arrow(P[a], P[z], c + 1.6 + i * .2, green));
      k.label('메뚜기 없이도 이어져!', 1080, 800, c + 2.3, { to: [1080, 715], accent: true, size: 34, sound: null }); // the found sfx speaks for it
      k.sfx('found', c + 2.5, .5);
    },
  },
};
