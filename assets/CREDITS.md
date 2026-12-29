# 캐릭터 음성 (2026-11-18)

게임에서 재생하는 모아·도토 대사 음성은 ElevenLabs 유료 요금제(상업 이용 가능)의 `eleven_v4` AI 생성 음성이다. 모아는 `Jusen - Gentle, Warm & Clear`, 도토는 `Aria – Bright & Youthful Korean` 라이브러리 음성을 쓴다. 실제 인물의 목소리를 복제하지 않았다. 2026-11-18에 만든 `audio/voices/el-*.mp3`의 줄별 대사·생성 ID·받아쓰기 검수·음량·SHA-256은 `docs/VOICE-FILL-20261118.json`, 그 전 ElevenLabs 줄은 `docs/VOICE-PROVENANCE-20261110.json`에 있다. 도토의 `audio/voices/hint-p10.mp3` 한 줄은 아직 Seed Audio 참조 복제본이며 ElevenLabs로 다시 만들 예정이다.

# 나눔스퀘어 네오 UI 글꼴 (2026-11-10)

네이버 공식 배포 원본 WOFF2 Regular/Bold를 수정 없이 함께 제공한다.
- 공식 안내: https://campaign.naver.com/nanumsquare_neo/
- 원본: https://campaign.naver.com/nanumsquare_neo/download/NaverNanumSquareNeo.zip
- 라이선스: SIL Open Font License 1.1. 전체 저작권 안내·전문은 `fonts/NanumSquareNeo-OFL.txt`.
- 기존 영상·삽화에 포함된 글자는 영상 제작 당시 글꼴을 유지한다.
- 이미지·영상·음성의 개별 출처와 제작 이력은 기존 `docs/ASSET_REVIEW.md` 및 `docs/reviews/` 기록을 따른다.

## 2026-11-12 과학 설명 그림

Codex의 OpenAI 기본 이미지 생성 도구로 프로젝트의 숲·물가 삽화에 맞춘 두 장을 생성했다. 글자와 조작 요소는 앱에서 분리해 표시한다.

| 적용 파일 | 설명과 용도 |
|---|---|
| `learning-v2/forest-floor-lab-v3.webp` | 물가와 숲 바닥을 담은 1280×720 배경. P04 역할 실험과 P10 생태계 설계에 적용 |
| `learning-v2/decomposer-log-v3.webp` | 죽은 나무를 분해하는 버섯과 균사를 나타낸 1000×667 설명 그림. P03·P04 개념 안내에 적용 |

버섯 그림은 한 사례를 설명하는 삽화이며 실 모양 균사를 크게 나타냈다. 앱에도 같은 설명을 붙였다. 외장 SSD에 원본 사본과 해시를 보존하고 실제 화면을 확인했다. 생성 도구가 임시로 저장한 이번 두 내장 원본은 외장 사본과 해시 일치를 확인한 뒤 정리했다. 생성·검증 근거는 `docs/reviews/EDUCATION-20261112.md`와 해당 증거 파일에 기록한다.

## 2026-11-13 생명의 그물 지도 일러스트

Codex 기본 이미지 생성 도구로 지도와 투명 캐릭터 두 종을 만들었다. 지도의 오솔길과 다리는 실제 이미지 위의 위치에 맞춰 조작 좌표를 지정한다.

- `web/ecology-map-v3.webp`: 관찰의 물가, 양분의 정원, 연결의 초원, 시간의 습지, 복원의 연구소.
- `web/moa-explorer-v3.webp`: 수달 연구원 모아의 전신.
- `web/doto-explorer-v3.webp`: 초록 스카프를 두른 다람쥐 도토의 전신.

## 2026-11-13 캐릭터 개편

Codex 이미지 생성 도구로 생태 탐험가 모아(사람)와 고양이 도토의 투명 전신, 지도 방향별 걷기, 음성 대화 얼굴을 만들었다. 지도 배경과 학습 장소는 그대로 유지한다.

- `web/moa-human-v4.webp`, `web/doto-cat-v4.webp`: 시작 화면의 전신 이미지
- `web/moa-walk-v4.webp`, `web/doto-walk-v4.webp`: 지도에서 쓰는 정면·후면·옆면 픽셀 스프라이트
- `web/moa-voice-v4.webp`, `web/doto-voice-v4.webp`: 기존 음성 재생에 맞춰 전환하는 대화 프레임
- `og/og-explorers-v4.jpg`: 새 캐릭터가 들어간 공유 이미지

## 2026-11-17 배경음 2곡 (Suno 생성)

| 적용 파일 | 재생 위치 | 출처 | 비고 |
|---|---|---|---|
| `audio/bgm/main-theme.mp3` (시작·홈·지도·활동 반복), `audio/bgm/final-theme.mp3` (엔딩·인증서 한 번, 지도 파이널 대화상자) | `src/audio.js`, `src/map-finale.js` | 2026-11-17 사용자가 Suno로 생성해 제공 | 원본은 references/suno 보관. 상업 이용 근거: 생성 당시 Suno Premier 유료 요금제(2026-11-18 사용자 확인) |

## 2026-11-17 지도 악당 효과음 (CC0)

과학34 공용 효과음 라이브러리(`_shared/sfx-library-20261117`, 라이선스 재확인 완료)에서 숲·물가 단원에 맞춰 골랐다. 라이브러리 처리(앞뒤 무음 제거·짧은 페이드·게인 정규화·모노 MP3) 외에 추가 편집은 없고, 재생 시 `src/audio.js`에서 음량·길이·2타 재생 속도만 조절한다. 재생은 `src/theme-effects.js`의 기존 효과음 규칙(음소거·목소리 재생 중 무음·탭 숨김 정지·한 번에 한 소리)을 따른다.

| 적용 파일 | 쓰임 | 원본(라이브러리 파일) | 작성자 | 라이선스 | 출처 |
|---|---|---|---|---|---|
| `audio/sfx/map-swing.mp3` | 공격 시작(잎 휘두르기, 앞 0.38초) | leafpilehit.wav (`leaf-rustle-03`) | j1987 | CC0 1.0 | https://freesound.org/people/j1987/sounds/106130 |
| `audio/sfx/map-hit-1.mp3` | 1타 명중, 2타 명중(낮은 재생 속도) | Wood knock (`wood-knock-01`) | Raclure | CC0 1.0 | https://freesound.org/people/Raclure/sounds/405549 |
| `audio/sfx/map-hit-heavy.mp3` | 3타 명중 | Loud Pillow Hit 2.wav (`hit-heavy-02`) | saturdaysoundguy | CC0 1.0 | https://freesound.org/people/saturdaysoundguy/sounds/388035 |
| `audio/sfx/map-exit.mp3` | 악당 퇴장(덤불로 사라짐, 앞 0.85초) | bushmovement.wav (`leaf-rustle-01`) | j1987 | CC0 1.0 | https://freesound.org/people/j1987/sounds/106114 |
| `audio/sfx/map-appear.mp3` | 악당이 처음 보일 때(페이지당 악당별 한 번) | Mouth Pop 1 (`villain-appear-02`) | michorvath | CC0 1.0 | https://freesound.org/people/michorvath/sounds/269501 |
| `audio/sfx/map-bump.mp3` | 아군이 악당에 닿아 움찔 | 68 Golpe Ardilla.wav (`hurt-bump-02`) | checholio | CC0 1.0 | https://freesound.org/people/checholio/sounds/443848 |

모든 악당 격퇴 축하음은 넣지 않았다. 파이널 대화상자가 열리면서 파이널 배경음이 시작돼 겹치기 때문이다.

## 2026-11-18 Kenney 효과음 사용 현황 정리

`audio/SOURCES.md`에 Kenney Interface Sounds 7개가 쓰임과 함께 적혀 있었지만, 앱 코드(`src/`)와 빌드 결과 어디에서도 재생하지 않는다. 화면 효과음은 `src/theme-effects.js` 합성음이고, 녹음 효과음은 위 지도 악당 6개뿐이다.

| 파일 | 상태 |
|---|---|
| `audio/kenney/click_003.mp3`, `audio/kenney/error_001.mp3` | 미사용(보관) |
| `audio/kenney/pluck_001.mp3`, `drop_003.mp3`, `switch_002.mp3`, `maximize_001.mp3`, `confirmation_002.mp3` | 앱에서는 미사용(보관). 개념 영상 MP4 제작 때 소리로 합성됨 |

7개 모두 `audio/kenney/`로 옮겨 배포본에서 뺐다. 출처·라이선스(CC0 1.0)는 `audio/SOURCES.md`, `audio/LICENSE.txt`에 그대로 둔다.

## 2026-11-18 성취 카드

지도의 매듭 악당을 세 번 맞혀 물리치면 받는 성취 카드 5장의 그림과 소리.

- 그림 `reward-cards/card-{1..5}-{0..4}.webp`(640×960), `reward-cards/thumb-{1..5}-{0..4}.webp`(96×144): 2026-11-18 ChatGPT 앱의 Codex 내장 이미지 도구(GPT 이미지)로 이 프로젝트를 위해 생성했다. 탐험가 모아(`web/moa-human-v4.webp`, `web/moa-voice-v4.webp`)·고양이 도토(`web/doto-cat-v4.webp`, `web/doto-voice-v4.webp`)와 다섯 장소의 활동 배경을 화풍 참고로 붙였다. 글자 없이 생성했고 테두리·별·이름은 코드(`src/reward-cards.js`, `src/reward-cards.css`)로 올린다. 원본 PNG는 `_scratch/reward-cards-20261118/gen/14/`에 있다. 학습용 장면 그림이며 과학 사실의 증거로 쓰지 않는다.
- 소리: 과학34 공용 효과음 라이브러리(`_shared/sfx-library-20261117`)에서 이름만 바꿔 복사했다(가공은 라이브러리에서 한 무음 제거·음량 정규화뿐). 모두 CC0 1.0이며 라이브러리 작성 때(2026-11-17) 원본 페이지에서 라이선스를 다시 확인했다. 재생은 지도 악당 효과음과 같은 경로(`src/audio.js` → `src/theme-effects.js`)라 음소거·음량·한 번에 한 소리 규칙을 그대로 따른다. 다만 카드가 열려 있는 동안에는 악당의 퇴장 대사 음성이 카드 소리를 끄지 않는다.

| 적용 파일 | 쓰임 | 라이브러리 파일 | 원본 제목 · 작성자 | 라이선스 | 출처 |
|---|---|---|---|---|---|
| `audio/sfx/card-whoosh.mp3` | 카드가 날아올 때·보관함 칸으로 날아갈 때(휙) | `sfx/wind-whoosh-03.mp3` | Slow Swosh 40 · qubodup | CC0 1.0 | https://freesound.org/people/qubodup/sounds/60027 |
| `audio/sfx/card-reveal.mp3` | 카드 공개(브론즈·실버·골드, 반짝) | `sfx/reward-01.mp3` | Fantasy_ui_Button_3.wav · ZenithInfinitiveStudios | CC0 1.0 | https://freesound.org/people/ZenithInfinitiveStudios/sounds/376745 |
| `audio/sfx/card-epic.mp3` | 카드 공개(홀로·레전드, 긴 징글) | `sfx/reward-03.mp3` | Achievement Happy Beeps Jingle · CogFireStudios | CC0 1.0 | https://freesound.org/people/CogFireStudios/sounds/619838 |
| `audio/sfx/card-slot.mp3` | 카드가 보관함 칸에 들어갈 때(톡) | `sfx/pickup-01.mp3` | item-pickup-v1.wav · DeltaCode | CC0 1.0 | https://freesound.org/people/DeltaCode/sounds/678384 |
| `audio/sfx/card-complete.mp3` | 다섯 장을 모두 모았을 때(모든 악당 격퇴 축하음). 지도 파이널 대화상자는 이 징글이 끝난 뒤 열린다(2026-11-19) | `sfx/victory-jingle-01.mp3` | Game Success Fanfare Short · el_boss | CC0 1.0 | https://freesound.org/people/el_boss/sounds/677858 |

## 2026-11-19 지도 발자국·장소 열림 소리 (CC0)

과학34 공용 효과음 라이브러리(`_shared/sfx-library-20261117`)에서 이름만 바꿔 복사했다(SHA-256으로 라이브러리 파일과 같음을 확인). 가공은 라이브러리에서 한 무음 제거·짧은 페이드·게인 정규화·모노 MP3뿐이고, 재생 때 `src/audio.js`에서 음량·재생 속도·길이만 조절한다. 모두 CC0 1.0이며 라이브러리 작성 때(2026-11-17) 원본 페이지에서 라이선스를 다시 확인했다.

효과음 갈래(`src/theme-effects.js`): 화면 합성음(UI)은 한 번에 하나, 지도 전투·성취 카드·장소 열림(보상)은 최대 4개까지 함께, 발자국은 따로 하나. 각 갈래는 자기 소리만 끊는다. 음소거·효과음 끄기·탭 숨김은 모두 멈춘다.

| 적용 파일 | 쓰임 | 라이브러리 파일 | 원본 제목 · 작성자 | 라이선스 | 출처 |
|---|---|---|---|---|---|
| `audio/sfx/map-step-1.mp3` | 지도에서 걸을 때 발자국(300ms마다 두 파일을 번갈아, 재생 속도 0.95 ±6%, 앞 0.3초) | `sfx/step-01.mp3` | Footstep on Stone · sgossner | CC0 1.0 | https://freesound.org/people/sgossner/sounds/197778 |
| `audio/sfx/map-step-2.mp3` | 〃 | `sfx/step-02.mp3` | concrete footstep 4 · Yoyodaman234 | CC0 1.0 | https://freesound.org/people/Yoyodaman234/sounds/166506 |
| `audio/sfx/map-unlock.mp3` | 지도에 새 장소가 처음 열렸을 때(잠금 풀림) | `sfx/open-01.mp3` | maximize_008 · Kenney (Interface Sounds 1.0) | CC0 1.0 | https://kenney.nl/assets/interface-sounds |
| `audio/sfx/map-unlock-chime.mp3` | 위 소리 0.12초 뒤 겹치는 작은 종소리(반짝) | `sfx/twinkle-03.mp3` | Fantasy_ui_Button_2.wav · ZenithInfinitiveStudios | CC0 1.0 | https://freesound.org/people/ZenithInfinitiveStudios/sounds/376746 |

## 2026-11-21 이야기 영상 (처음 이야기·마무리 이야기)

| 적용 파일 | 쓰임 | 만든 방법 | 조건 |
|---|---|---|---|
| `concepts/story-intro.mp4`·`story-intro.jpg` | 처음 「탐험 시작」을 누를 때 나오는 24초 영상(설정에서 다시 보기) | 장면 그림 3장(I1 물가, I2 매듭 악당, I3 다섯 장소)을 ChatGPT 앱의 Codex 이미지 도구(GPT 이미지, `gpt-imagegen` 스킬)로 만들고, ffmpeg로 카메라 움직임·0.8초 디졸브·자막·제목 모션을 합성. 배경음 `audio/bgm/main-theme.mp3` | GPT 이미지: ChatGPT 유료 요금제(사용자 확인 2026-11-21). 음악: 기존 장부의 Suno 줄 |
| `concepts/story-finale.mp4`·`story-finale.jpg` | 마지막 미션 「복원 완료」 뒤 나오는 24초 영상(설정에서 다시 보기) | 장면 그림 3장(F1 마지막 매듭, F2 다시 이어진 물가, F3 노을 골짜기), 같은 방법. 배경음 `audio/bgm/final-theme.mp3` | 같음 |
| `audio/voices/story-intro-1~3.mp3`, `story-finale-1~3.mp3` | 영상 장면에 맞춰 앱 목소리 재생기가 트는 대사 6줄 | 기존 ElevenLabs 녹음 `el-home-story`·`el-villain-5-5`·`el-ending-scene`을 문장 사이 쉼에서 자름(새 생성 없음) | 원래 녹음의 ElevenLabs 줄과 같음 |

- 그림 프롬프트·영상 시나리오: `.tmp/video-plan-20261121/life-web-video-plan.html`(공유 캔버스 https://claude.ai/artifact/175fhDiSY4j7maXaviG6hh). 참고 그림으로 `web/moa-human-v4`, `web/doto-cat-v4`, `map-encounters/villain-redraw`, `web/ecology-map-v3`, `web/bg-pond`, `learning-v2/river-protect`를 붙였다.
- 자막·제목 글꼴: 나눔스퀘어 네오(OFL, 글꼴 줄 FNT-01).
- 구글 플로우(Veo) 영상은 크레딧 부족으로 만들지 못했다(2026-11-21). Veo 클립이 생기면 `.tmp/story-video-20261121/clips/`의 같은 이름 파일만 바꾸고 `compose.py`를 다시 돌리면 된다.

- 2026-11-21 16:30 교체: 인트로 I2(매듭 악당 장면)를 구글 Flow Veo 3.1 Fast 영상으로 바꿨다(보조 계정 1, 화면 요금제 표시 PRO, 사용자 확인 2026-11-21: 유료, 생성 요청 15:56 KST, 시작 그림 `frames/i2.png`, 오른쪽 아래 작은 Veo 표시는 그대로). 나머지 장면은 아직 카메라 움직임 판.
- 2026-11-21 18:13 교체: 파이널 F1(마지막 매듭)을 Gemini 앱 「동영상 만들기」(Veo) 영상으로 바꿨다(보조 계정 1, 사용자 확인 2026-11-21: 유료, 시작 그림 `frames/f1.png`, 10초 중 앞 8초 사용, 오른쪽 아래 작은 Veo 표시 그대로). 남은 임시 판(카메라 움직임): 인트로 I1·I3, 파이널 F2·F3. I1은 Gemini에 보냈지만 생성이 시작되지 않았다.
- 2026-11-21 20:37 교체: 파이널 F2(다시 이어진 물가)를 Gemini 앱 「동영상 만들기」(Veo) 영상으로 바꿨다(보조 계정 1, 채팅 `863c806b211b3ec3`, 짧은 프롬프트로 세 번째 요청, 시작 그림 `frames/f2.png`, 앞 8초 사용, 오른쪽 아래 작은 Veo 표시 그대로). 먹이 관계는 시작 그림과 같고 잡아먹는 장면은 없다. 남은 임시 판(카메라 움직임): 인트로 I1·I3, 파이널 F3. I1·I3은 세 번 모두 Gemini 오류(「I encountered an error」, 「I'm having a hard time fulfilling your request」), F3은 요청이 전송되지 않았다. 마무리 영상 용량 약 7.9MB.
- 2026-11-22 11:51·11:56 교체: 인트로 I1(맑은 물가)·I3(지도 골짜기 초대)를 Gemini 앱 「동영상 만들기」(Veo) 영상으로 바꿨다(보조 계정 1, 채팅 I1 `b65245f219ad105b`·I3 `2a38c6f046a12c26`, 앞 8초 사용, 오른쪽 아래 작은 Veo 표시 그대로). 된 이유: Gemini 입력창 모드가 「Neon」이면 오류로 끝났고, 기본값 「자동 모드」로 바꾸니 바로 만들어졌다. 프롬프트는 「사람·동물의 종류·수·자리는 그림 그대로」를 맨 앞에 두고 카메라만 천천히 움직이게 했다(`*-vid-v4`). 생물·인물은 시작 그림 그대로, 잡아먹는 장면 없음. 처음 영상 용량 약 7.7MB.
- 2026-11-22 12:09 교체: 파이널 F3(노을 골짜기 축하)를 Gemini 앱 「동영상 만들기」(Veo) 영상으로 바꿨다(보조 계정 1, 채팅 `7ad4d054d2931683`, 입력창 「자동 모드」, 프롬프트 `f3-vid-v4`, 앞 8초 사용, Veo 표시 그대로). 이로써 이야기 영상 여섯 장면이 모두 Veo 영상이다. 카메라가 움직여 도토가 자막에 가리던 것을 피하려고 F3 자막 상자를 오른쪽으로 옮겼다(`x: 1000`). 마무리 영상 용량 약 8.1MB(7.7MiB).
- 2026-11-21 18:30 최종 마무리: 자막을 공용 `_shared/caption-motion-20261118/burn.py`(주아체 OFL)로 바꾸고, 인트로 끝 앱 제목 그림 `web/logo.webp` 모션과 파이널 끝 축하 모션(libass 도형)을 넣었다. 새 목소리 `audio/voices/story-finale-4.mp3` = ElevenLabs `eleven_v4`, 모아 목소리 Jusen, requestId `MrwUprFK1jtwTv7JAssq`. 길이 인트로 26초·파이널 28초. 자세한 기록 `docs/story-films-20261121/README.md`.

## 2026-11-22 인증서

- `web/cert-frame.webp`: 인증서 종이 테두리 그림. `gpt-imagegen`(GPT 이미지)으로 2026-11-22에 1회 생성, 앱의 수채 그림체에 맞춤(참새·애벌레·개구리·메뚜기·버섯, 글자 없음). 원본 `asset-bank/certificate/cert-frame-20261122.png`. 인증서 글자·받는 사람 밑줄 빈칸·도장은 그림에 굽지 않고 화면 글자로 얹는다. PNG 저장은 화면 배치를 읽어 캔버스로 그린다(새 의존성 없음).

## 2026-11-30 지도 고도화: 돌아오는 생물과 도감 완성 장식

`gpt-imagegen` 스킬(ChatGPT 앱의 Codex 이미지 도구, GPT 이미지)로 투명 배경 스프라이트 한 장(3×2칸)을 만들고 칸별로 잘라 쓴다. 참고 그림은 이 게임의 지도 캡처(`_scratch/map-ideas-20261129/refs/ref-14.png`)다. 글자는 넣지 않았다. 원본 시트는 외장 SSD `asset-bank/map-web-20261130/critters-sheet.png`(SHA-256 `1abc8ac5…80c5`)에 보존했다.

- `map-web/dragonfly.webp`, `butterfly.webp`, `fish.webp`, `heron.webp`, `squirrel.webp`: 복구된 구역에 돌아오는 생물(장식, 학습 입력 아님).
- `map-web/pedestal.webp`: 생물 도감(성취 카드 5장)을 다 모으면 광장 옆에 생기는 황금 잎 쉼터.
- 개구리는 기존 `learning-v2/frog.webp`를 그대로 쓴다.

## 2026-11-30 지도 고도화 2차: 메달·밧줄·메마른 소품·도감 책

사용자 지시(눈에 보이는 요소는 그림으로)에 따라 `gpt-imagegen` 스킬(ChatGPT 앱의 Codex 이미지 도구, GPT 이미지)로 투명 배경 그림 4장을 더 만들고 물체별로 잘라 쓴다. 참고 그림은 지도 캡처 `ref-14.png`와 시안 `p14-sample.png`다. 글자는 넣지 않았다. 원본 시트는 외장 SSD `asset-bank/map-web-20261130/`에 보존했다(`medals-sheet.png` 88a0d2d77c37fdf8… `rope-sheet.png` b8d78aa0791a5d76… `book-sheet.png` 9ee29fe4ba91989c… `dry-sheet.png` d2ec06f442cdb11e… ).

- 메달 시트 → `map-web/medal-0…4.webp`(장소 노드), `badge-check.webp`, `badge-lock.webp`(상태 배지), `ribbon.webp`(이름 띠).
- 밧줄 시트 → `rope.webp`(이음매 없는 타일), `knot.webp`, `fray-r.webp`, `fray-l.webp`, `sparkle.webp`, `sparkles.webp`, `leaf-green.webp`, `leaf-gold.webp`.
- 메마른 소품 시트 → `dry-crack`, `dry-grass`, `dry-shrub`, `dry-reeds`, `dry-sunflower`, `dry-leaves`(.webp).
- 책 → `book.webp`(생물 도감 바탕).

## 2026-12-01 활동 효과음 (CC0)

과학34 공용 효과음 라이브러리(`_shared/sfx-library-20261117`, 라이선스 재확인 완료)에서 조작 갈래마다 하나씩 골라 이름만 바꿔 복사했다(가공은 라이브러리에서 한 무음 제거·음량 정규화뿐). 활동 화면에서만 재생하고(`src/audio.js` `activityCues`), 음소거·효과음 크기·목소리 재생 중 무음·한 번에 한 소리 규칙은 기존과 같다(`src/theme-effects.js` `ui` 갈래). 파일을 읽지 못하면 기존 합성음이 대신 난다. 귀로 듣지는 못했고 라이브러리의 측정값(길이·LUFS)과 설명으로 골랐다.

| 적용 파일 | 쓰임 | 라이브러리 파일 · 길이 · 크기 | 원본 제목 — 만든이 | 라이선스 · 출처 | SHA-256 앞 16자 |
|---|---|---|---|---|---|
| `audio/sfx/act-drop.mp3` | 카드·화살표·대책을 놓을 때 | `drop-03.mp3` · 0.392 s · -23.6 LUFS | Claves hit (place_wood) — Versilian Studios / Sam Gossner | CC0 · https://github.com/sgossner/VCSL | `d695609843593d17` |
| `audio/sfx/act-pick.mp3` | 카드·돋보기 표시를 집을 때 | `pickup-02.mp3` · 0.104 s · -22.9 LUFS | Item or Material Pickup Pop 1 of 3 — el_boss | CC0 · https://freesound.org/people/el_boss/sounds/665183 | `e05abc891948889b` |
| `audio/sfx/act-found.mp3` | 맞는 설명·관찰을 찾았을 때 | `correct-01.mp3` · 0.34 s · -18.4 LUFS | confirmation_001 — Kenney | CC0 · https://kenney.nl/assets/interface-sounds | `287d54966793603e` |
| `audio/sfx/act-complete.mp3` | 활동을 마쳤을 때 | `reward-02.mp3` · 1.463 s · -18.4 LUFS | Fantasy_ui_Button_6.wav — ZenithInfinitiveStudios | CC0 · https://freesound.org/people/ZenithInfinitiveStudios/sounds/376748 | `87b0717f6b989428` |
| `audio/sfx/act-retry.mp3` | 다시 살펴볼 때(틀린 답) | `retry-01.mp3` · 0.366 s · -20.4 LUFS | question_002 — Kenney | CC0 · https://kenney.nl/assets/interface-sounds | `c445e6e4a49c8cd2` |
| `audio/sfx/act-whoosh.mp3` | 실험·작전·시간 변화를 시작할 때 | `wind-whoosh-03.mp3` · 0.575 s · -21.7 LUFS | Slow Swosh 40 — qubodup | CC0 · https://freesound.org/people/qubodup/sounds/60027 | `35286e952e795b77` |
| `audio/sfx/act-page.mp3` | 도토의 힌트를 펼칠 때 | `page-01.mp3` · 0.47 s · -25.5 LUFS | paper flip 1.wav — gynation | CC0 · https://freesound.org/people/gynation/sounds/82377 | `ce598fe372a55a8c` |

## 2026-12-01 활동 그림 (GPT 이미지)

`gpt-imagegen` 스킬(ChatGPT 앱의 Codex 이미지 도구)로 다섯 장을 만들었다. 참고 그림은 P01 배경 `web/bg-pond.webp`(그림체·빛). 글자는 넣지 않았다. 원본 PNG(1254×1254)는 `asset-bank/activity-polish-20261201/`(Git 제외), 앱에는 640×640 webp(품질 82)로 넣었다.

| 적용 파일 | 쓰임 | 그림 내용(직접 열어 확인) |
|---|---|---|
| `learning-v3/obs-plant.webp` | P01 물가의 풀을 돋보기로 본 모습 | 물가 풀 포기 한가운데에 연한 새잎이 올라옴 |
| `learning-v3/obs-water.webp` | P01 흐르는 물 | 이끼 낀 돌 사이로 물이 흐르고 물가에 풀이 자람 |
| `learning-v3/obs-sun.webp` | P01 햇빛 | 햇살이 풀잎에 비침 |
| `learning-v3/obs-mushroom.webp` | P01 죽은 나무의 버섯 | 썩어 부서지는 그루터기에 버섯이 무리 지어 자람 |
| `learning-v3/seawater.webp` | P02 바닷물 질문 | 바닷가 모래 위 유리병에 담은 바닷물 |

## 2026-12-01 성취 기록 배지 (GPT 이미지)

`gpt-imagegen` 스킬(ChatGPT 앱의 Codex 이미지 도구)로 배지 네 개를 한 장(2172×724, 투명 배경)에 만들어 잘랐다. 참고 그림은 지도 메달 시트 `.tmp/map-upgrade-20261130/gen/medals.png`(그림체·테두리·빛 방향). 글자는 넣지 않았다. 원본 PNG는 `asset-bank/score-120-20261201/badges.png`(sha256 앞 16자 `7be6baa4a20fa3b5`), 프롬프트는 `.tmp/score-120-20261201/gen-badges.sh`.

| 적용 파일 | 쓰임 | 그림 내용(직접 열어 확인) |
|---|---|---|
| `achievement/badge-solo.webp` | 혼자 해냈어요 | 금테 메달 위 금별과 잎 |
| `achievement/badge-helped.webp` | 도움받아 해냈어요 | 은테 메달 위 아이 손과 고양이 발 하이파이브 |
| `achievement/badge-done.webp` | 해냈어요(기록 전 완료) | 초록 테 메달 위 잎과 체크 |
| `achievement/badge-open.webp` | 아직 도전 중 | 구릿빛 테 메달 위 흙에서 돋는 새싹 |

## 2026-12-02 활동 마무리 그림·음성

- `learning-v3/moldy-bread.webp`(640×640, P03 「처음 보는 곳」 질문): `gpt-imagegen` 스킬(ChatGPT 앱의 Codex 이미지 도구, GPT 이미지), 참고 그림 `web/bg-pond.webp`. 나무 탁자 위 오래된 빵에 푸른·흰 곰팡이가 피고 그 자리가 물러진 모습(직접 열어 확인). 원본 PNG `asset-bank/activity-finish-20261202/moldy-bread.png`(Git 제외). SHA-256 앞 16자 `15e4be34d641de05`.
- 도토 힌트 음성 2줄: ElevenLabs Creator(계정 조회 2026-12-02 `tier: creator`), Creative Flows(MCP) `eleven_v4`, 목소리 `Aria – Bright & Youthful Korean`(`O2KReOFLpoR65nz6C9Se`, 기존 도토 힌트와 같음), flow `m8tdcQaCQ7Rlkg2bgxU5`. 받아쓰기(Whisper) 두 줄 모두 일치 1.0, -16 LUFS로 정리. 자세한 값은 `docs/VOICE-FILL-20261118.json`.
  - `audio/voices/el-hint-p01-3-v2.mp3`: P01 보기가 셋이 되어 「두 보기」를 「세 보기」로 다시 녹음(`489c4a408e61af77`). 예전 `el-hint-p01-3.mp3`은 지우지 않고 남겼다(쓰지 않음).
  - `audio/voices/el-hint-p09-4.mp3`: P09 결과 화면 힌트 3단계 새 줄(`1651f811eace0ae6`).

## 소리 고르기·크기 맞춤 (2026-12-05, earshot 검사)

원본 파일은 그대로 두고 새 파일을 만들어 코드가 새 파일을 부른다. 검사 기록은 `docs/reviews/SCORE-20261205.md` 「소리 검사(earshot)」.

| 새 파일 | 쓰는 곳 | 만든 방법 | 출처 · 라이선스 |
|---|---|---|---|
| `audio/sfx/act-retry-v3.mp3` | 활동의 오답·다시 하기 | Kenney Interface Sounds `error_005.ogg`를 −2 dB(−3.4 dBTP)로 MP3 변환. 옛 `act-retry.mp3`는 성공음처럼 들려 바꿈(같은 날 잠깐 쓴 `back_001` 판은 너무 작아 뺌) | Kenney · CC0 1.0 · https://kenney.nl/assets/interface-sounds (`audio/kenney_interfaceSounds.zip`, `audio/LICENSE.txt`) |
| `audio/sfx/map-swing-v2.mp3` | 지도 공격 시작(휘두르기) | `act-whoosh.mp3`를 앞 0.38초로 자르고 끝 0.08초 페이드. 옛 `map-swing.mp3`는 낙엽 바스락으로 들려 바꿈 | `act-whoosh.mp3`와 같음(위 표) |
| `audio/sfx/map-hit-heavy-v2.mp3` | 3타 명중(결정타) | `map-hit-heavy.mp3`를 +14 dB·리미터(−3.3 dBTP). 보통 타격보다 6.7 dB 작게 들리던 것을 맞춤 | `map-hit-heavy.mp3`와 같음(위 표) |
| `audio/voices/{welcome,guide-p01~p10,hint-p01~p09}-lv.mp3` (20개) | 같은 대사 | 원본에 +2.2 dB(나머지 110줄과 같은 −13.4 LUFS, 피크 −1 dBTP 아래) | 원본 대사와 같음(`docs/VOICE-PROVENANCE-20261110.json`) |
| `concepts/p02.mp4` (같은 이름) | 개념 영상 p02 | 영상은 그대로 복사하고 소리만 −3.4 dB(클리핑 +0.9 dBTP → −2.8). 원본은 `references/originals-20261205/p02.mp4`(Git 제외)와 Git 기록에 있음 | 개념 영상과 같음 |

## 지도 놀이 그림 (2026-12-16)

지도 위 씨앗·꽃·잎 화살표·참새·먼지·위쪽 띠(`src/map-quest.js`)에 쓰는 그림 10장. 글자는 넣지 않았다.

| 새 파일 | 쓰는 곳 | 만든 방법 | 출처 · 라이선스 |
|---|---|---|---|
| `map-web/{seed,bloom-0,bloom-1,bloom-2,bird-up,bird-down,dust,leaf-arrow,quest-star}.webp` (9장) | 지도 길 위 씨앗과 꽃, 길 안내 잎, 돌아온 참새, 발밑 먼지, 띠의 별 | GPT 이미지 1장(3×3 시트)을 칸별로 잘라 webp로 저장 | Codex 기본 이미지 도구(GPT 이미지), 2026-12-16 생성. 원본·프롬프트 `_scratch/design-14-20261216/` (`docs/RIGHTS-LEDGER-20261121.md` IMG-19) |
| `map-web/quest-scroll.webp` | 지도 위쪽 진행 띠 바탕 | GPT 이미지 1장을 여백만 걷어 900×134 webp로 저장 | 위와 같음 |

## 빠진 카드 그림 (2026-12-18)

12-16에 늘린 분류·역할 카드(`src/data.js`)의 그림 5장. 같은 카드 묶음(`learning-v2`)의 화풍에 맞췄고 글자는 넣지 않았다.

| 새 파일 | 쓰는 곳 | 만든 방법 | 출처 · 라이선스 |
|---|---|---|---|
| `learning-v3/card-{stone,air,dragonfly}.webp` | p02 분류 카드 돌·공기·잠자리. 공기는 눈에 보이지 않아 도는 바람개비와 바람결로 그렸다 | GPT 이미지 1장씩(투명 배경), 여백을 걷고 256×256 webp | Codex 기본 이미지 도구(GPT 이미지). 사용자 소유 생성물. 원본·프롬프트 `_scratch/design-14-20261218/` |
| `learning-v3/card-{sunflower,littercap}.webp` | p03 역할 카드 해바라기·낙엽버섯 | 위와 같음 | 위와 같음 |

## 지도에 선 주민 (2026-12-18)

장소를 마치면 그 장소의 주민이 지도의 건물 옆에 주인공과 같은 크기의 픽셀 그림으로 선다. 누를 때마다 새 대사 세 줄이 차례로 나온다.

| 새 파일 | 쓰는 곳 | 만든 방법 | 출처 · 라이선스 |
|---|---|---|---|
| `web/resident-px-{bawu,songi,deuri,garam,hangyeol}.webp` | 탐험 지도의 주민 5명(`src/app-pages.js` `mapResidents`) | GPT 이미지 시트 1장(투명 배경)을 한 명씩 잘라 64×72 칸으로 줄임 | Codex 기본 이미지 도구(GPT 이미지). 사용자 소유 생성물. 원본·프롬프트 `_scratch/design-14-20261218/npc-sheet.png`, `npc-gen-sheet.sh` |
| `audio/voices/resident-{1~5}-chat-{1~3}.mp3` | 지도 주민의 세 턴 대사 15줄 | ElevenLabs `eleven_v4`, 12-17 주민 목소리와 같은 5개 | ElevenLabs Creator 요금제(상업 이용 가능). 기록 `docs/VOICE-RESIDENTS-CHAT-20261218.json` |

## 새 놀이 그림 (2026-12-24)

달리기 세 곳과 p04·p09를 새 놀이로 바꾸며 넣은 그림. 글자는 넣지 않았다. 예전 달리기에만 쓰던 `learning-v3/prop-coin.webp`는 지웠다.

| 새 파일 | 쓰는 곳 | 만든 방법 | 출처 · 라이선스 |
|---|---|---|---|
| `learning-v3/lab-no-{producer,consumer,decomposer}.webp` | p04에서 한 역할을 뺀 뒤의 숲 | GPT 이미지. 원래 숲 그림을 참고로 붙여 같은 구도로 | Codex 기본 이미지 도구(GPT 이미지). 사용자 소유 생성물 |
| `web/restore-{bag,bottle,can,tray,wrapper,filter,bucket,fish}.webp` | p09 물가의 쓰레기 다섯 개, 배수구에 놓는 물건 세 개 | GPT 이미지 시트 1장을 칸별로 자름 | 위와 같음 |
| `web/restore-heal-{water,spots,bank,hill}.webp` | p09에서 되살아나는 물·바닥·둑·언덕, p09 개념 영상 | 이 앱의 `river-protect`에서 달라진 부분만 오림 | 바탕 그림과 같음 |
| `learning-v3/meadow-time.webp` | p02 시간 태엽의 들판 | 이 앱의 `habitat-valley`에서 해를 지움 | 바탕 그림과 같음 |

## 복구한 장소의 풀린 매듭 (2026-12-29)

`map-web/untied.webp`는 생명의 그물 지도에서 두 미션을 끝낸 장소의 이름 아래에 표시된다. GPT 이미지로 투명 배경의 원화를 생성하고 480×64 WebP로 최적화했다. 풀린 밧줄 사이의 새싹은 되살아난 장소를 뜻한다.

<details>
<summary>그림 생성 프롬프트</summary>

초등 생태계 탐험 게임 지도에 얹을 ‘매듭이 풀린 뒤’의 작은 2D 아이템 한 개. 투명 배경 PNG. 위에서 내려다본 따뜻한 동화풍 손그림 게임 원화. 방금 서로 풀려 나와 바닥 위에 느슨하게 놓인 짧은 황금빛 꼬임 밧줄 두 가닥을 가로로 나란히 그려 줘. 왼쪽과 오른쪽은 확실히 분리되어 닿지 않아. 왼쪽 가닥은 부드러운 얕은 S자 물결, 오른쪽 가닥은 반대 방향의 자연스러운 물결로 살짝 말려 나가. 양쪽 모두 끝에서 끝까지 짧고 도톰하며 4개의 둥근 마감 끝이 모두 보여. 가운데의 활짝 열린 빈틈에 싱그러운 초록 잎 두 장이 돋은 작은 새싹 한 포기. 두 끈이 새싹에 닿지 않게. 선명한 벌꿀 금색, 밝은 노랑 하이라이트, 진한 호박색 사선 꼬임과 가느다란 밤색 외곽선, 작은 화면에서도 읽히는 단순하고 귀여운 실루엣. 가로세로 비율 약 2.1 대 1의 낮고 넓은 구도, 정중앙에 크게, 여백은 작게. 완전히 풀려 있어야 하므로 고리, 매듭, 교차, 리본, 연결된 부분, 묶어 놓은 부분, 원, 테두리 액자, 글자, 숫자, 바닥, 흙, 배경, 그림자 판, 효과선은 그리지 마. 그림 바깥과 가닥 사이 모두 실제 투명 알파.

</details>
