// films.data.mjs + kit/ → films/pNN/ (one HyperFrames project per concept film).
// Pictures are the game's own art: the learning illustrations (assets/learning-v2, then learning-v3 for the
// second drawings alt-*, the magnified obs-* and the cause-* cards), the river scenes and Moa's half-body poses
// (assets/web/moa-pose-*). Sounds are the game's Kenney CC0 effects.
// Run: node films/build.mjs [p09 …]   (needs ffprobe, to read how long each voice line is)
import { mkdir, copyFile, writeFile, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { concepts } from '../src/learning.js';
import { voiceLines } from '../src/voice-lines.js';
import { films } from './films.data.mjs';
import { createFilm, page } from './kit/kit.mjs';

const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '..');
const gsapPath = process.env.GSAP_PATH || '/Users/yel/.local/node/lib/node_modules/hyperframes/dist/vendor/npm/gsap@3.15.0/dist/gsap.min.js';
const css = await readFile(join(here, 'kit', 'kit.css'), 'utf8');
// Seconds each cue's voice line lasts (the app plays concept-pNN-K at the cue): Moa nods only while she speaks.
const spoken = (id, i) => { const v = voiceLines.find(l => l.id === `concept-${id}-${i + 1}`); return v ? +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(root, v.src)]) : 0; };

const only = process.argv.slice(2);
for (const [id, spec] of Object.entries(films)) {
  if (only.length && !only.includes(id)) continue;
  const c = concepts[id], dir = join(here, id), img = join(dir, 'assets', 'img'), sfx = join(dir, 'assets', 'sfx');
  await mkdir(img, { recursive: true }); await mkdir(sfx, { recursive: true });
  const fonts = join(dir, 'assets', 'fonts');
  await mkdir(fonts, { recursive: true });
  for (const font of ['NanumSquareNeoTTF-bRg.woff2', 'NanumSquareNeoTTF-cBd.woff2', 'NanumSquareNeoTTF-dEb.woff2', 'NanumSquareNeo-OFL.txt']) {
    await copyFile(join(root, 'assets', 'fonts', font), join(fonts, font));
  }
  await copyFile(gsapPath, join(dir, 'assets', 'gsap.min.js'));
  for (const s of ['pluck_001', 'drop_003', 'switch_002', 'maximize_001', 'confirmation_002', 'LICENSE.txt']) await copyFile(join(root, 'assets/audio', s.includes('.') ? s : `kenney/${s}.mp3`), join(sfx, s.includes('.') ? s : `${s}.mp3`));
  const film = createFilm({ id, title: c.title, cues: c.cues, duration: c.duration, conclusion: spec.conclusion, keyword: spec.keyword, poses: spec.poses, talk: c.cues.map((_, i) => spoken(id, i)) });
  spec.build(film, c.cues);
  const f = film.film, used = new Set([...f.parts.join('').matchAll(/assets\/img\/([a-z-]+)\.webp/g)].map(m => m[1]));
  for (const name of used) await copyFile(join(root, 'assets/learning-v2', `${name}.webp`), join(img, `${name}.webp`)).catch(() => copyFile(join(root, 'assets/learning-v3', `${name}.webp`), join(img, `${name}.webp`))).catch(() => copyFile(join(root, 'assets/web', `${name}.webp`), join(img, `${name}.webp`)));
  for (const pose of new Set(spec.poses)) await copyFile(join(root, 'assets/web', `moa-pose-${pose}.webp`), join(img, `moa-pose-${pose}.webp`));
  await writeFile(join(dir, 'index.html'), page(f, css));
  await writeFile(join(dir, 'hyperframes.json'), JSON.stringify({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' }, media: { autoProxy: true }, authoringSkill: 'hyperframes' }, null, 2) + '\n');
  await writeFile(join(dir, 'meta.json'), JSON.stringify({ id, name: `개념영상 ${id} · ${c.title}` }, null, 2) + '\n');
  console.log(`${id}: ${f.parts.length} parts, ${f.sounds.length} sounds, ${c.duration}s`);
}
