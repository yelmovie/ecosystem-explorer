# 생명의 그물 지도 최종점검 (2026-12-01 밤, 120점 고도화 전)

- 대상: `main` `9abc4af`(운영 Worker 버전 `5b8a7244-2fba-44b2-85ca-6dacf72cc286`, 배포 커밋 `9f085e6` — 그 뒤 커밋은 문서만)
- 지침: `_shared/SCORE-120-20261201.md`, 재는 법 `_shared/SCORE-MEASURE-20261120.md`, 스킬 `edu-final-check`
- 측정 자료: `.tmp/score-120-20261201/`(스크립트 `verify.cjs`·`extra.cjs`·`measure-run.mjs`, 기록 `logs/*base*`, 캡처 `shots/base*`·`shots/-contrast-*`·`shots/-zoom-*`)
- 화면 크기: 1280×800 · 1920×1080 · 1024×768 · 915×412(가로 폰). 125% 확대 1280×800 · 1024×768
- 같은 날 직접 잰 기록을 인용한 것: `docs/ACTIVITY-POLISH-20261201.md`(커밋 `9f085e6`, 그 뒤 앱 코드 변경 없음) — 한 바퀴·틀린 길·세 크기 겹침·콘솔·4xx

## 판정: 조건부 배포 가능

막힘·오류 없음. 감점은 구조(큰 파일), 실물 대기, 아래 WARNING이다. 배포를 막는 FAIL은 없다.

## 영역별

| 영역 | 결과 | 근거(이번에 본 것) |
|---|---|---|
| A 교육적 품질 | PASS · WARNING A8 · NOT TESTED A6·A12 | 자동 완주 봇이 「빛나는 것만 누르기」로 첫 스테이지(p01·p02) 완료(`extra-base-bot.json`, 27번 누름, 오답 7). 틀린 길 9활동 모두 3단계 안내가 다르고 정답을 바로 말하지 않음(`base-wrong.log`). **A8**: 무작위 누르기로 p03·p04·p06·p07·p09가 20번 안에 끝남(`extra-base-random.json`, 3번째 안내가 절반을 함께 풀어 줌) |
| B 기능 | PASS · NOT TESTED B16·B19 | 저장 세 상태·재진입·연타 통과(`base-saves.log` PASS), 끝낸 활동 재진입 화면(`extra-base-replay.json`). 40분 수업·실제 손가락은 실물 대기 |
| C 태블릿 UI | WARNING C3·C9·C20 · NOT TESTED C19 | **C3**: 활동 화면 힌트 버튼 91×44, 보기·안내 접기 44px(`metrics-base-saves.json` `under48`). **C20**: 1920×1080 지도 장소 이름표 17px. 125% 확대 잘림 0·가로 스크롤 0(`measure-zoom.log` 18화면). **C9**: p04 질문 「버섯(분해자)」 그림 위 대비 중앙값 2.34(<3, `measure-contrast.log`). 1024×768 p04 모형 이름표 「메뚜기·개구리 소비자」 끝 잘림(`shots/base/v-1024x768-p04-start.png`, 성적표 디자인 항목) |
| D 성능 | WARNING D3 · NOT TESTED D10 | **D3**: 이야기 영상 `story-intro.mp4` 7.7MB, `story-finale.mp4` 8.1MB(5MB 초과). 오프라인 재방문은 11-21 서비스워커 그대로 |
| E 코드 | WARNING E2·E6 | `src/app.js` 등 큰 파일, 긴 HTML 템플릿(11-21부터 남은 구조 감점) |
| F 데이터 안전 | PASS · WARNING F15 · NOT TESTED F12 | 깨진 저장은 원본을 지키고 임시 진행(F14, `extra-base-safety.json`), 초기화 전 백업(F8). **F15**: p06 완료 표시만 있어도 p07이 열림(옛 저장 호환, 11-21 결정). F12 그림 권리 자료 대기 |
| G 배포 | PASS | 운영 응답 200, 빌드·운영 해시 일치(`ACTIVITY-POLISH-20261201.md` 6절) |

## 120점 가산 칸에서 본 것(성적표에 점수)

- 성취 기록: 저장에 시도·도움 기록 키가 없다(`extra-base-safety.json` `S3.achievement: null`, `hasTriesOrHints: false`). 학생·교사가 보는 성취 기록 화면 없음.
- 활동 안 단계 표시: 측정(`metrics-base-*.json` `steps`)에 잡힌 곳은 p01(0/4)·p05(연결 n/8)뿐이다. p02·p03·p06·p08·p09·p10에는 없음.
- 끝낸 활동 재진입: 같은 완료 화면만 나온다(달라지는 것 없음, `extra-base-replay.json`).
