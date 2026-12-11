# Audio provenance and release review

## New sound effects
- `src/theme-effects.js` is original procedural Web Audio code authored for this task. No third-party recordings, samples, audio service, or microphone.
- Theme: birdlike discovery sweeps and water-drop connections. No external sample license dependency; this is not an absolute legal warranty.
- User interaction unlock, mute/effects settings, narration priority, hidden-tab and page-exit stop are respected. Existing settings persistence is preserved.

## Preserved existing assets
- Existing Kenney Interface Sounds retained, with CC0 text available in project source/cache license files. The license expressly permits personal, educational, and commercial use. https://kenney.nl/assets/interface-sounds / https://creativecommons.org/publicdomain/zero/1.0/
- Runtime effects now use procedural synthesis without download/decode latency. Existing procedural music retained.
- 2026-11-18: the seven Kenney MP3s are not played by the app. They moved to `assets/audio/kenney/` (not shipped); five of them remain mixed into the concept MP4s. See `assets/audio/SOURCES.md`.

## NPC narration

> 2026-12-11: 모아 대사 69줄(파일 68개)을 여자 목소리 ElevenLabs `Sora K - Pure, Friendly Voice`(`JpGoUJuLFthrFkcdBy4k`, `eleven_v4`)로 다시 녹음했다. 모아는 그림·영상 모두 여자아이인데 예전 목소리 `Jusen`은 남자 목소리였다. 파일 이름은 그대로이고, 줄별 출처·SHA-256은 `docs/VOICE-MOA-20261211.json`이 앞의 두 기록보다 우선한다. 도토(Aria)·매듭 악당(Harry)은 그대로다.

> 2026-11-18: 아래 Supertonic 기록은 예전 기록이다. 현재 대사 음성은 ElevenLabs `eleven_v4`(유료 요금제, 상업 이용 가능)이며 줄별 출처는 `docs/VOICE-FILL-20261118.json`과 `docs/VOICE-PROVENANCE-20261110.json`에 있다(hint-p10 한 줄은 Seed Audio 복제, 재생성 예정).
- Existing Korean F1 welcome narration preserved; no new generation, recording, or recognition.
- Original source metadata: `6fbe294a-f11b-4639-9dac-18987cea7c15.json`, model `momo-voice`, Korean `ko`, voice `F1`, generated 2026-11-07T22:02:14.526Z. The metadata identifies Supertonic 3 / OpenRAIL-M. Its script exactly matches the runtime caption.
- Source WAV and distributed AAC durations are recorded below. Matching script and duration support the conversion lineage; lossy AAC cannot share the WAV hash.
- Official terms: https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE . Section 6 does not claim rights to generated output, subject to use restrictions. This is licensed educational narration, NOT public domain or an unconditional copyright-free claim.
- License snapshot: `SUPERTONIC3-LICENSE.txt`.

| File | SHA-256 | Duration seconds |
|---|---|---|
| 6fbe294a-f11b-4639-9dac-18987cea7c15.wav | ba609c307a02a68e91cf2e16df2f191c76943f810f6081870d3f76b378fa41a9 | 12.469116 |
| npc-welcome.m4a | 9957c71d4d8698486ef06fc794fc80e439fad78f67789f6f61bc5d5a77fa861d | 12.469116 |

## Current verification
- Unit suite and production build passed. Real Chrome AAC playback, manual stop, mute, hidden-tab event, navigation, missing-file fallback, and touch controls passed in `scripts/qa-welcome-voice.mjs` (project 13). No subjective speaker listening performed.

## Final character dialogue, 2026-11-10
- 27 new Korean lines: Moa welcome, ten activity guides, ten Doto first-step hints, five chapter summaries and certificate ending. Intentional Listen/Replay controls retain text-only progression.
- Generated locally by Momo, Qwen3-TTS-12Hz-1.7B-VoiceDesign, stock fictional character presets; no real-person voice cloning. The model is Apache-2.0: https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign/blob/main/LICENSE . This is not a public-domain or blanket rights warranty.
- Per-line script, source UUID, preset, transformations, MP3 SHA-256 and objective metrics are in `VOICE-PROVENANCE-20261110.json`. Accepted source manifest SHA-256: `bfefe67225f907d71a337bb070173c6c13282fef75cdfb31c2ccde5d9e853c26`.
- Blind Korean ASR matched all 27 original lines after whitespace/punctuation normalization. Integrated loudness −16.4 to −16.0 LUFS. ASR and waveform checks do not guarantee perceived pronunciation or speaker quality. No human physical-speaker listening was performed.
- Earlier Supertonic F1 welcome file and provenance remain preserved. The current welcome control uses the new Moa voice.
- This app has no continuous BGM: narration uses existing `mediaPriority` to suppress procedural effects. Route changes, modal closing, mute, hidden document, pagehide, and replacement dialogue stop playback.
