import { residents } from './residents.js';
import { orbLines } from './orb.js';
import { torchLines } from './torch.js';
import { wheelLines } from './time-wheel.js';
import { gardenLines, gardenHints } from './glass-garden.js';
export const voiceLines = [
  {
    "id": "welcome",
    "speaker": "모아",
    "text": "생태계 탐험을 시작하자! 생물과 주변 환경이 서로 어떤 영향을 주는지 살펴보고, 먹이 관계를 연결해 균형 잡힌 생태계를 만들어 보자.",
    "src": "./assets/audio/voices/welcome-lv.mp3"
  },
  {
    "id": "guide-p01",
    "speaker": "모아",
    "text": "물가에 도착했어. 곳곳을 조사하고, 눈으로 확인한 특징을 기록하자.",
    "src": "./assets/audio/voices/guide-p01-lv.mp3"
  },
  {
    "id": "hint-p01",
    "speaker": "도토",
    "text": "풍경의 돋보기를 눌러 특징을 관찰해.",
    "src": "./assets/audio/voices/hint-p01-lv.mp3"
  },
  {
    "id": "guide-p02",
    "speaker": "모아",
    "text": "찾아낸 것들을 기준에 따라 나누고, 다른 장소에도 같은 기준을 적용해 봐.",
    "src": "./assets/audio/voices/guide-p02-lv.mp3"
  },
  {
    "id": "hint-p02",
    "speaker": "도토",
    "text": "선택된 카드를 읽고 생물·비생물 상자를 눌러. 끌어 놓아도 돼.",
    "src": "./assets/audio/voices/hint-p02-lv.mp3"
  },
  {
    "id": "guide-p03",
    "speaker": "모아",
    "text": "생물이 양분을 얻는 흔적을 읽고, 세 가지 역할을 찾아보자.",
    "src": "./assets/audio/voices/guide-p03-lv.mp3"
  },
  {
    "id": "hint-p03",
    "speaker": "도토",
    "text": "선택된 관찰 카드를 읽고 맞는 역할을 눌러 줘. 끌어 놓아도 돼.",
    "src": "./assets/audio/voices/hint-p03-lv.mp3"
  },
  {
    "id": "guide-p04",
    "speaker": "모아",
    "text": "먼저 예상하고, 한 가지 역할만 없애 본 뒤 변화를 비교해 봐.",
    "src": "./assets/audio/voices/guide-p04-lv.mp3"
  },
  {
    "id": "hint-p04",
    "speaker": "도토",
    "text": "없앨 역할을 고른 뒤 예상을 누르면 실험이 시작돼.",
    "src": "./assets/audio/voices/hint-p04-lv.mp3"
  },
  {
    "id": "guide-p05",
    "speaker": "모아",
    "text": "먹히는 생물, 먹는 생물 순서로 눌러. 화살표는 양분이 이동하는 방향이야.",
    "src": "./assets/audio/voices/guide-p05-lv.mp3"
  },
  {
    "id": "hint-p05",
    "speaker": "도토",
    "text": "생물에서 다른 생물로 끌어 연결해. 눌러 연결하면 다음 출발점이 선택돼.",
    "src": "./assets/audio/voices/hint-p05-lv.mp3"
  },
  {
    "id": "guide-p06",
    "speaker": "모아",
    "text": "양분 구슬을 뱀까지 옮겨 봐. 한 생물이 사라지면 어떻게 될까?",
    "src": "./assets/audio/voices/guide-p06-lv.mp3"
  },
  {
    "id": "hint-p06",
    "speaker": "도토",
    "text": "양분 구슬을 끌거나 다음 생물을 눌러 옮겨 봐. 화살표를 따라가면 돼.",
    "src": "./assets/audio/voices/hint-p06-lv.mp3"
  },
  {
    "id": "guide-p07",
    "speaker": "모아",
    "text": "현장 단서를 읽고 인간의 활동부터 생물에게 생긴 영향까지 이어 봐.",
    "src": "./assets/audio/voices/guide-p07-lv.mp3"
  },
  {
    "id": "hint-p07",
    "speaker": "도토",
    "text": "현장 단서를 읽고 맞는 카드를 눌러. 빈칸에 바로 놓여.",
    "src": "./assets/audio/voices/hint-p07-lv.mp3"
  },
  {
    "id": "guide-p08",
    "speaker": "모아",
    "text": "같은 장소의 전후를 비교해. 우리의 행동에 따라 달라지는 것도 찾아보자.",
    "src": "./assets/audio/voices/guide-p08-lv.mp3"
  },
  {
    "id": "hint-p08",
    "speaker": "도토",
    "text": "사진 위를 직접 쓸어 전후를 비교해 봐.",
    "src": "./assets/audio/voices/hint-p08-lv.mp3"
  },
  {
    "id": "guide-p09",
    "speaker": "모아",
    "text": "지금까지 배운 것으로 물가를 되살리자! 먼저 어디를 도와줄까?",
    "src": "./assets/audio/voices/guide-p09-lv.mp3"
  },
  {
    "id": "hint-p09",
    "speaker": "도토",
    "text": "도와줄 곳을 하나 골라 봐. 물, 쓰레기, 언덕 어디든 좋아.",
    "src": "./assets/audio/voices/hint-p09-lv.mp3"
  },
  {
    "id": "guide-p10",
    "speaker": "모아",
    "text": "조사 기록을 바탕으로 새 생태계를 만들고, 변화를 견디는지 시험해 보자.",
    "src": "./assets/audio/voices/guide-p10-lv.mp3"
  },
  {
    "id": "hint-p10",
    "speaker": "도토",
    "text": "앞에서 모은 증거를 살펴보고 설계를 시작해.",
    "src": "./assets/audio/voices/el-hint-p10.mp3"
  },
  {
    "id": "summary-1",
    "speaker": "모아",
    "text": "생물과 비생물 요소가 함께 생태계를 이뤄.",
    "src": "./assets/audio/voices/el-summary-1.mp3"
  },
  {
    "id": "summary-2",
    "speaker": "모아",
    "text": "생산자·소비자·분해자는 서로 영향을 줘.",
    "src": "./assets/audio/voices/el-summary-2.mp3"
  },
  {
    "id": "summary-3",
    "speaker": "모아",
    "text": "먹이 경로가 이어지면 다른 먹이를 이용할 수도 있어.",
    "src": "./assets/audio/voices/el-summary-3.mp3"
  },
  {
    "id": "summary-4",
    "speaker": "모아",
    "text": "원인을 줄이고 서식처를 지키는 행동이 필요해.",
    "src": "./assets/audio/voices/el-summary-4.mp3"
  },
  {
    "id": "summary-5",
    "speaker": "모아",
    "text": "원인을 막고 살 곳을 만들면 생물이 돌아와.",
    "src": "./assets/audio/voices/el-summary-5.mp3"
  },
  {
    "id": "ending",
    "speaker": "모아",
    "text": "생물과 환경의 관계를 관찰하고, 직접 설계한 생태계를 시험하고 완성했어.",
    "src": "./assets/audio/voices/el-ending.mp3"
  },
  {
    "id": "home-story",
    "speaker": "모아",
    "text": "반가워, 탐험가! 나는 생태 탐험가 모아야. 물가와 숲에 이상 신호가 생겼어. 생물과 환경의 연결을 찾아 생명의 그물을 다시 이어 줘!",
    "src": "./assets/audio/voices/el-home-story.mp3"
  },
  {
    "id": "about",
    "speaker": "모아",
    "text": "생태 탐험가가 되어 숲의 이상 신호를 조사해. 각 장소의 두 활동을 마치면 다음 장소가 열려. 지도에서 장소를 골라 조사하기. 관찰·실험·연결의 증거 모으기. 새 생태계를 설계하고 고쳐 보기.",
    "src": "./assets/audio/voices/el-about.mp3"
  },
  {
    "id": "ending-scene",
    "speaker": "모아",
    "text": "다시 이어진, 생명의 그물. 찾아낸 증거와 고친 설계가 생물들의 먹이 길을 이어 줬어.",
    "src": "./assets/audio/voices/el-ending-scene.mp3"
  },
  {
    "id": "ending-change-trees",
    "speaker": "모아",
    "text": "숲을 되살릴 나무를 심었어. 물에 남은 오염은 계속 살펴보자.",
    "src": "./assets/audio/voices/el-ending-change-trees.mp3"
  },
  {
    "id": "ending-change-clean",
    "speaker": "모아",
    "text": "물가에 쌓인 쓰레기를 줄였어. 훼손된 숲도 앞으로 돌봐 주자.",
    "src": "./assets/audio/voices/el-ending-change-clean.mp3"
  },
  {
    "id": "ending-change-both",
    "speaker": "모아",
    "text": "오염 원인과 서식처를 돌봤어. 물과 숲의 남은 문제도 지켜보자.",
    "src": "./assets/audio/voices/el-ending-change-both.mp3"
  },
  {
    "id": "concept-p01-1",
    "speaker": "모아",
    "text": "물은 흐르지만 스스로 자라거나 번식하지 않아.",
    "src": "./assets/audio/voices/el-concept-p01-1.mp3"
  },
  {
    "id": "concept-p01-2",
    "speaker": "모아",
    "text": "풀과 버섯은 자라는 생물이야.",
    "src": "./assets/audio/voices/el-concept-p01-2.mp3"
  },
  {
    "id": "concept-p01-3",
    "speaker": "모아",
    "text": "움직임 하나보다 살아가는 특징을 살펴봐.",
    "src": "./assets/audio/voices/el-concept-p01-3.mp3"
  },
  {
    "id": "concept-p02-1",
    "speaker": "모아",
    "text": "생물은 자라고 살아가는 특징이 있어.",
    "src": "./assets/audio/voices/el-concept-p02-1.mp3"
  },
  {
    "id": "concept-p02-2",
    "speaker": "모아",
    "text": "햇빛·물·흙은 생물이 살아갈 환경이야.",
    "src": "./assets/audio/voices/el-concept-p02-2.mp3"
  },
  {
    "id": "concept-p02-3",
    "speaker": "모아",
    "text": "생물과 비생물 요소가 함께 생태계를 이뤄.",
    "src": "./assets/audio/voices/el-summary-1.mp3"
  },
  {
    "id": "concept-p03-1",
    "speaker": "모아",
    "text": "생산자는 햇빛을 이용해 양분을 만들어.",
    "src": "./assets/audio/voices/el-concept-p03-1.mp3"
  },
  {
    "id": "concept-p03-2",
    "speaker": "모아",
    "text": "소비자는 다른 생물을 먹어 양분을 얻어.",
    "src": "./assets/audio/voices/el-concept-p03-2.mp3"
  },
  {
    "id": "concept-p03-3",
    "speaker": "모아",
    "text": "분해자는 죽은 생물을 분해하며 양분을 얻어.",
    "src": "./assets/audio/voices/el-concept-p03-3.mp3"
  },
  {
    "id": "concept-p04-1",
    "speaker": "모아",
    "text": "한 가지 역할만 없애고 변화를 비교해.",
    "src": "./assets/audio/voices/el-concept-p04-1.mp3"
  },
  {
    "id": "concept-p04-2",
    "speaker": "모아",
    "text": "분해자가 없으면 죽은 생물의 분해가 느려져.",
    "src": "./assets/audio/voices/el-concept-p04-2.mp3"
  },
  {
    "id": "concept-p04-3",
    "speaker": "모아",
    "text": "다시 복원해서 역할과 변화의 관계를 확인해.",
    "src": "./assets/audio/voices/el-concept-p04-3.mp3"
  },
  {
    "id": "concept-p05-1",
    "speaker": "모아",
    "text": "식물은 메뚜기에게 먹혀.",
    "src": "./assets/audio/voices/el-concept-p05-1.mp3"
  },
  {
    "id": "concept-p05-2",
    "speaker": "모아",
    "text": "메뚜기는 개구리와 참새에게 먹혀.",
    "src": "./assets/audio/voices/el-concept-p05-2.mp3"
  },
  {
    "id": "concept-p05-3",
    "speaker": "모아",
    "text": "화살표는 먹히는 생물에서 먹는 생물로 향해.",
    "src": "./assets/audio/voices/el-concept-p05-3.mp3"
  },
  {
    "id": "concept-p06-2",
    "speaker": "모아",
    "text": "메뚜기가 사라지자 A는 뱀까지 가는 길이 끊겼어.",
    "src": "./assets/audio/voices/el-concept-p06-2.mp3"
  },
  {
    "id": "concept-p06-3",
    "speaker": "모아",
    "text": "B에는 메뚜기를 거치지 않는 길이 남았어.",
    "src": "./assets/audio/voices/el-concept-p06-3.mp3"
  },
  {
    "id": "concept-p07-1",
    "speaker": "모아",
    "text": "오염 물질을 흘려보내면 물이 오염돼.",
    "src": "./assets/audio/voices/el-concept-p07-1.mp3"
  },
  {
    "id": "concept-p07-2",
    "speaker": "모아",
    "text": "물이 오염되면 물속 생물이 살기 어려워져.",
    "src": "./assets/audio/voices/el-concept-p07-2.mp3"
  },
  {
    "id": "concept-p07-3",
    "speaker": "모아",
    "text": "사람의 행동 → 환경 변화 → 생물의 영향을 살펴봐.",
    "src": "./assets/audio/voices/el-concept-p07-3.mp3"
  },
  {
    "id": "concept-p08-1",
    "speaker": "모아",
    "text": "아무 대책 없이 지낸 물가를 관찰해.",
    "src": "./assets/audio/voices/el-concept-p08-1.mp3"
  },
  {
    "id": "concept-p08-2",
    "speaker": "모아",
    "text": "오염원을 줄이고 서식처를 보호한 물가와 비교해.",
    "src": "./assets/audio/voices/el-concept-p08-2.mp3"
  },
  {
    "id": "concept-p08-3",
    "speaker": "모아",
    "text": "같은 조건에서 전후를 비교해야 차이를 알 수 있어.",
    "src": "./assets/audio/voices/el-concept-p08-3.mp3"
  },
  {
    "id": "concept-p09-1",
    "speaker": "모아",
    "text": "더러운 물이 나오는 곳부터 막아.",
    "src": "./assets/audio/voices/el-concept-p09-1.mp3"
  },
  {
    "id": "concept-p09-2",
    "speaker": "모아",
    "text": "쓰레기를 치우고 나무를 심으면 살 곳이 생겨.",
    "src": "./assets/audio/voices/el-concept-p09-2.mp3"
  },
  {
    "id": "concept-p09-3",
    "speaker": "모아",
    "text": "먹이와 살 곳이 있어야 생물이 돌아와.",
    "src": "./assets/audio/voices/el-concept-p09-3.mp3"
  },
  {
    "id": "concept-p10-2",
    "speaker": "모아",
    "text": "메뚜기가 사라졌을 때도 먹이 길이 남는지 시험해.",
    "src": "./assets/audio/voices/el-concept-p10-2.mp3"
  },
  {
    "id": "concept-p10-3",
    "speaker": "모아",
    "text": "결과를 보고 고치는 과정이 생태계 설계야.",
    "src": "./assets/audio/voices/el-concept-p10-3.mp3"
  },
  {
    "id": "note-p01",
    "speaker": "모아",
    "text": "생물은 양분을 얻고 자라는 등 여러 생명 활동을 해. 움직임과 함께 자라는 특징도 살펴봐. 흐르는 물과 움직이지 않는 버섯을 비교할 수 있어.",
    "src": "./assets/audio/voices/el-note-p01.mp3"
  },
  {
    "id": "note-p02",
    "speaker": "모아",
    "text": "생물 요소와 비생물 요소가 서로 영향을 주며 생태계를 이뤄. 흙 자체는 비생물 요소야. 흙 속에 사는 작은 생물은 생물 요소로 나눠.",
    "src": "./assets/audio/voices/el-note-p02.mp3"
  },
  {
    "id": "note-p03",
    "speaker": "모아",
    "text": "양분을 얻는 방법에 따라 생산자·소비자·분해자로 나눠. 이 그림의 버섯은 죽은 나무를 분해하며 양분을 얻어. 세균 중에도 분해자 역할을 하는 생물이 있어.",
    "src": "./assets/audio/voices/el-note-p03.mp3"
  },
  {
    "id": "note-p04",
    "speaker": "모아",
    "text": "다른 조건을 같게 두고 한 역할을 바꾸어 결과를 비교해. 같은 역할의 생물을 모두 빼 본 모형이야. 처음 숲 사진과 견주면 무엇이 달라졌는지 보여.",
    "src": "./assets/audio/voices/el-note-p04.mp3"
  },
  {
    "id": "note-p05",
    "speaker": "모아",
    "text": "화살표는 먹히는 생물에서 먹는 생물로 향해. 먹이를 통해 양분이 이동해. 여기에는 물가에서 볼 수 있는 먹이 관계의 일부를 담았어. 실제 생물은 다른 먹이도 이용할 수 있어.",
    "src": "./assets/audio/voices/el-note-p05.mp3"
  },
  {
    "id": "note-p06",
    "speaker": "모아",
    "text": "먹이그물에 다른 먹이 길이 남으면 다른 먹이를 이용할 수 있어. 먹이 길과 함께 물·기후·서식처도 생존에 영향을 줘. 남은 길을 찾은 뒤 주변 환경도 살펴봐.",
    "src": "./assets/audio/voices/el-note-p06.mp3"
  },
  {
    "id": "note-p07",
    "speaker": "모아",
    "text": "사람의 행동이 환경을 바꾸고, 그 변화가 생물에 영향을 줄 수 있어. 단서를 읽고 원인과 결과를 이어 봐. 실제 현장에서는 여러 자료를 더 조사해 원인을 확인해.",
    "src": "./assets/audio/voices/el-note-p07.mp3"
  },
  {
    "id": "note-p08",
    "speaker": "모아",
    "text": "같은 장소와 같은 처음 조건에서 보전 대책에 따른 변화를 비교해. 그림은 변화의 방향을 보여 줘. 실제 회복에 걸리는 시간은 오염 정도와 주변 환경에 따라 달라.",
    "src": "./assets/audio/voices/el-note-p08.mp3"
  },
  {
    "id": "note-p09",
    "speaker": "모아",
    "text": "오염원을 막고, 생물이 사는 곳인 서식처를 되살리면 생물이 돌아올 수 있어. 동물은 먹이가 있어야 살아. 그래서 풀, 메뚜기, 개구리, 뱀 순서로 돌아왔어. 실제 물가는 되살아나는 데 여러 해가 걸려.",
    "src": "./assets/audio/voices/el-note-p09.mp3"
  },
  {
    "id": "note-p10",
    "speaker": "모아",
    "text": "생태계 모형을 만들고, 변화 뒤의 결과를 보고 고쳐 봐. 배운 것을 생활에서 실천해. 이번 시험은 이 물가 모형의 조건을 확인해. 실제 생태계는 여러 생물과 환경을 꾸준히 관찰하며 돌봐야 해.",
    "src": "./assets/audio/voices/el-note-p10.mp3"
  },
  {
    "id": "map-1",
    "speaker": "도토",
    "text": "다음은 관찰의 물가야. 오른쪽 아래 버튼을 누르면 길을 따라 함께 갈 수 있어!",
    "src": "./assets/audio/voices/el-map-1.mp3"
  },
  {
    "id": "map-2",
    "speaker": "도토",
    "text": "다음은 양분의 정원이야. 오른쪽 아래 버튼을 누르면 길을 따라 함께 갈 수 있어!",
    "src": "./assets/audio/voices/el-map-2.mp3"
  },
  {
    "id": "map-3",
    "speaker": "도토",
    "text": "다음은 연결의 초원이야. 오른쪽 아래 버튼을 누르면 길을 따라 함께 갈 수 있어!",
    "src": "./assets/audio/voices/el-map-3.mp3"
  },
  {
    "id": "map-4",
    "speaker": "도토",
    "text": "다음은 시간의 습지야. 오른쪽 아래 버튼을 누르면 길을 따라 함께 갈 수 있어!",
    "src": "./assets/audio/voices/el-map-4.mp3"
  },
  {
    "id": "map-5",
    "speaker": "도토",
    "text": "다음은 복원의 연구소야. 오른쪽 아래 버튼을 누르면 길을 따라 함께 갈 수 있어!",
    "src": "./assets/audio/voices/el-map-5.mp3"
  },
  {
    "id": "map-done",
    "speaker": "도토",
    "text": "모든 조사를 마쳤어! 이제 우리가 찾은 생명의 연결을 보고하러 가자.",
    "src": "./assets/audio/voices/el-map-done.mp3"
  },
  {
    "id": "hint-p01-3",
    "speaker": "도토",
    "text": "돋보기를 누르고 설명을 다시 읽어 봐. 그림에서 확인한 특징을 세 보기와 비교해.",
    "src": "./assets/audio/voices/el-hint-p01-3-v2.mp3"
  },
  {
    "id": "hint-p02-2",
    "speaker": "도토",
    "text": "카드가 스스로 자라고 살아가는지 생각해 봐.",
    "src": "./assets/audio/voices/el-hint-p02-2.mp3"
  },
  {
    "id": "hint-p02-3",
    "speaker": "도토",
    "text": "옮길 카드를 다시 눌러. 카드의 특징을 두 상자의 분류 기준과 비교해 봐.",
    "src": "./assets/audio/voices/el-hint-p02-3.mp3"
  },
  {
    "id": "hint-p03-2",
    "speaker": "도토",
    "text": "카드의 문장에서 양분을 어디서 어떻게 얻는지 찾아봐.",
    "src": "./assets/audio/voices/el-hint-p03-2.mp3"
  },
  {
    "id": "hint-p03-3",
    "speaker": "도토",
    "text": "관찰 카드를 다시 눌러. 양분을 얻는 방법을 세 상자의 역할 설명과 비교해 봐.",
    "src": "./assets/audio/voices/el-hint-p03-3.mp3"
  },
  {
    "id": "hint-p04-2",
    "speaker": "도토",
    "text": "역할을 뺀 뒤 숲이 어떻게 달라졌는지 살펴봐.",
    "src": "./assets/audio/voices/el-hint-p04-2.mp3"
  },
  {
    "id": "hint-p04-3",
    "speaker": "도토",
    "text": "「처음」 사진을 꾹 눌러 지금 숲과 견줘 봐. 달라진 것을 숲에서 눌러.",
    "src": "./assets/audio/voices/el-hint-p04-3.mp3"
  },
  {
    "id": "hint-p05-2",
    "speaker": "도토",
    "text": "먹히는 생물에서 먹는 생물 쪽으로 이어. 수첩에서 먹이를 확인해.",
    "src": "./assets/audio/voices/el-hint-p05-2.mp3"
  },
  {
    "id": "hint-p05-3",
    "speaker": "도토",
    "text": "먹이 수첩을 눌러 내가 이으려는 두 생물의 기록을 찾아봐. 그 관계와 화살표 방향을 비교해.",
    "src": "./assets/audio/voices/el-hint-p05-3.mp3"
  },
  {
    "id": "hint-p06-2",
    "speaker": "도토",
    "text": "같은 생물이 사라진 A와 B에서 구슬이 어디까지 가는지 견줘 봐.",
    "src": "./assets/audio/voices/el-hint-p06-2.mp3"
  },
  {
    "id": "hint-p06-3",
    "speaker": "도토",
    "text": "빈자리를 만나면 다른 화살표를 찾아봐. A와 B 가운데 어디에 다른 길이 있어?",
    "src": "./assets/audio/voices/el-hint-p06-3.mp3"
  },
  {
    "id": "hint-p07-2",
    "speaker": "도토",
    "text": "단서에서 처음에 일어난 일과 그 뒤 달라진 것을 찾아봐.",
    "src": "./assets/audio/voices/el-hint-p07-2.mp3"
  },
  {
    "id": "hint-p07-3",
    "speaker": "도토",
    "text": "현장 단서와 빈칸 제목을 다시 읽어 봐. 고른 카드가 그 칸의 질문에 답하는지 비교해.",
    "src": "./assets/audio/voices/el-hint-p07-3.mp3"
  },
  {
    "id": "hint-p08-2", "retired": true,
    "speaker": "도토",
    "text": "손잡이를 왼쪽 끝까지 밀어 봐. 그다음 「처음」 사진을 꾹 눌러 보며 달라진 곳을 찾아.",
    "src": "./assets/audio/voices/el-hint-p08-2-v2.mp3"
  },
  {
    "id": "hint-p08-3", "retired": true,
    "speaker": "도토",
    "text": "다른 대책을 눌러 같은 곳을 다시 봐. 배수구 아래와 그루터기 주변이 각각 어떻게 달라졌는지 비교해.",
    "src": "./assets/audio/voices/el-hint-p08-3.mp3"
  },
  {
    "id": "hint-p09-2",
    "speaker": "도토",
    "text": "더러운 물은 어디에서 나올까? 나오는 곳을 막아야 다시 더러워지지 않아.",
    "src": "./assets/audio/voices/el-hint-p09-2.mp3"
  },
  {
    "id": "hint-p09-3",
    "speaker": "도토",
    "text": "거름망은 배수구에, 쓰레기는 바구니에, 어린나무는 구멍에 놓아 봐.",
    "src": "./assets/audio/voices/el-hint-p09-3.mp3"
  },
  {
    "id": "hint-p09-4",
    "speaker": "도토",
    "text": "동물은 먹이가 있어야 살 수 있어. 먹이가 되는 것부터 불러 봐.",
    "src": "./assets/audio/voices/el-hint-p09-4.mp3"
  },
  {
    "id": "hint-p09-5",
    "speaker": "도토",
    "text": "맨 처음에 한 일을 떠올려 봐. 무엇을 막고, 무엇을 심었지?",
    "src": "./assets/audio/voices/el-hint-p09-5.mp3"
  },
  {
    "id": "concept-p06-1",
    "speaker": "모아",
    "text": "A는 한 갈래 사슬, B는 여러 갈래 그물이야.",
    "src": "./assets/audio/voices/el-concept-p06-1.mp3"
  },
  {
    "id": "concept-p10-1",
    "speaker": "모아",
    "text": "빛·물·흙과 생물의 역할을 갖추고 먹이 길을 이어.",
    "src": "./assets/audio/voices/el-concept-p10-1.mp3"
  },
  {
    "id": "hint-p01-2",
    "speaker": "도토",
    "text": "움직이는지만 보지 말고 자라는지 생각해 봐.",
    "src": "./assets/audio/voices/el-hint-p01-2.mp3"
  },
  {
    "id": "villain-1-1",
    "speaker": "매듭 악당",
    "text": "물은 움직여도 생물이 아닌 걸 알아냈어? 내 움직이는 돌 위장은 실패야!",
    "src": "./assets/audio/voices/el-villain-1-1.mp3"
  },
  {
    "id": "villain-1-2",
    "speaker": "매듭 악당",
    "text": "그래도 내 돌멩이는 굴러갈 땐 꽤 열심이라고!",
    "src": "./assets/audio/voices/el-villain-1-2.mp3"
  },
  {
    "id": "villain-1-3",
    "speaker": "매듭 악당",
    "text": "앗, 생물 관찰표가 펼쳐졌어!",
    "src": "./assets/audio/voices/el-villain-1-3.mp3"
  },
  {
    "id": "villain-1-4",
    "speaker": "매듭 악당",
    "text": "내가 숨긴 햇빛과 물 표시까지 보이잖아!",
    "src": "./assets/audio/voices/el-villain-1-4.mp3"
  },
  {
    "id": "villain-1-5",
    "speaker": "매듭 악당",
    "text": "흥, 관찰 표지는 제자리에 둘게!",
    "src": "./assets/audio/voices/el-villain-1-5.mp3"
  },
  {
    "id": "villain-2-1",
    "speaker": "매듭 악당",
    "text": "만드는 생물, 먹는 생물, 분해하는 생물을 다 찾았어? 역할표를 훔쳤는데!",
    "src": "./assets/audio/voices/el-villain-2-1.mp3"
  },
  {
    "id": "villain-2-2",
    "speaker": "매듭 악당",
    "text": "내 역할은 ‘매듭 묶기 담당’이면 되지!",
    "src": "./assets/audio/voices/el-villain-2-2.mp3"
  },
  {
    "id": "villain-2-3",
    "speaker": "매듭 악당",
    "text": "앗, 뺀 역할 카드가 돌아왔어!",
    "src": "./assets/audio/voices/el-villain-2-3.mp3"
  },
  {
    "id": "villain-2-4",
    "speaker": "매듭 악당",
    "text": "분해자 표시까지 다시 붙었잖아!",
    "src": "./assets/audio/voices/el-villain-2-4.mp3"
  },
  {
    "id": "villain-2-5",
    "speaker": "매듭 악당",
    "text": "쳇, 생태계 역할표는 돌려줄게!",
    "src": "./assets/audio/voices/el-villain-2-5.mp3"
  },
  {
    "id": "villain-3-1",
    "speaker": "매듭 악당",
    "text": "풀에서 메뚜기, 개구리로 잇다니! 내가 먹이 화살표를 반대로 돌렸는데!",
    "src": "./assets/audio/voices/el-villain-3-1.mp3"
  },
  {
    "id": "villain-3-2",
    "speaker": "매듭 악당",
    "text": "메뚜기 길을 막으면 다른 길까지 찾을 셈이야?",
    "src": "./assets/audio/voices/el-villain-3-2.mp3"
  },
  {
    "id": "villain-3-3",
    "speaker": "매듭 악당",
    "text": "앗, 뒤집은 화살표가 돌아갔어!",
    "src": "./assets/audio/voices/el-villain-3-3.mp3"
  },
  {
    "id": "villain-3-4",
    "speaker": "매듭 악당",
    "text": "내가 끊어 둔 먹이 길이 다시 이어져!",
    "src": "./assets/audio/voices/el-villain-3-4.mp3"
  },
  {
    "id": "villain-3-5",
    "speaker": "매듭 악당",
    "text": "흥, 먹이 길은 막지 않을게!",
    "src": "./assets/audio/voices/el-villain-3-5.mp3"
  },
  {
    "id": "villain-4-1",
    "speaker": "매듭 악당",
    "text": "물이 왜 흐려졌는지 찾아냈어? 배수구를 잎으로 가려 놨는데!",
    "src": "./assets/audio/voices/el-villain-4-1-v2.mp3"
  },
  {
    "id": "villain-4-2",
    "speaker": "매듭 악당",
    "text": "다음엔 그 손전등을 매듭으로 꽁꽁 묶을 테다!",
    "src": "./assets/audio/voices/el-villain-4-2-v2.mp3"
  },
  {
    "id": "villain-4-3",
    "speaker": "매듭 악당",
    "text": "앗, 가려 둔 배수구가 드러났어!",
    "src": "./assets/audio/voices/el-villain-4-3-v2.mp3"
  },
  {
    "id": "villain-4-4",
    "speaker": "매듭 악당",
    "text": "달라지기 전 물가도 다 보이잖아!",
    "src": "./assets/audio/voices/el-villain-4-4-v2.mp3"
  },
  {
    "id": "villain-4-5",
    "speaker": "매듭 악당",
    "text": "쳇, 잎은 치워 줄게. 물가는 너희가 지켜!",
    "src": "./assets/audio/voices/el-villain-4-5-v2.mp3"
  },
  {
    "id": "villain-5-1",
    "speaker": "매듭 악당",
    "text": "먹이 길이 끊겨도 버티는 생태계를 설계했어? 내 마지막 매듭인데!",
    "src": "./assets/audio/voices/el-villain-5-1.mp3"
  },
  {
    "id": "villain-5-2",
    "speaker": "매듭 악당",
    "text": "다음엔 너희 작전에 내 매듭도 하나 끼워 줘!",
    "src": "./assets/audio/voices/el-villain-5-2.mp3"
  },
  {
    "id": "villain-5-3",
    "speaker": "매듭 악당",
    "text": "앗, 복원 표지 앞의 끈이 풀렸어!",
    "src": "./assets/audio/voices/el-villain-5-3.mp3"
  },
  {
    "id": "villain-5-4",
    "speaker": "매듭 악당",
    "text": "다른 먹이 길까지 다시 이어졌어!",
    "src": "./assets/audio/voices/el-villain-5-4.mp3"
  },
  {
    "id": "villain-5-5",
    "speaker": "매듭 악당",
    "text": "흥, 매듭은 풀고 갈게. 데굴데굴 퇴장!",
    "src": "./assets/audio/voices/el-villain-5-5.mp3"
  },
  {
    "id": "story-intro-1",
    "speaker": "모아",
    "text": "반가워, 탐험가! 나는 생태 탐험가 모아야.",
    "src": "./assets/audio/voices/story-intro-1.mp3"
  },
  {
    "id": "story-intro-2",
    "speaker": "모아",
    "text": "물가와 숲에 이상 신호가 생겼어.",
    "src": "./assets/audio/voices/story-intro-2.mp3"
  },
  {
    "id": "story-intro-3",
    "speaker": "모아",
    "text": "생물과 환경의 연결을 찾아 생명의 그물을 다시 이어 줘!",
    "src": "./assets/audio/voices/story-intro-3.mp3"
  },
  {
    "id": "story-finale-1",
    "speaker": "매듭 악당",
    "text": "흥, 매듭은 풀고 갈게. 데굴데굴 퇴장!",
    "src": "./assets/audio/voices/story-finale-1.mp3"
  },
  {
    "id": "story-finale-2",
    "speaker": "모아",
    "text": "다시 이어진, 생명의 그물.",
    "src": "./assets/audio/voices/story-finale-2.mp3"
  },
  {
    "id": "story-finale-3",
    "speaker": "모아",
    "text": "찾아낸 증거와 고친 설계가 생물들의 먹이 길을 이어 줬어.",
    "src": "./assets/audio/voices/story-finale-3.mp3"
  },
  {
    "id": "story-finale-4",
    "speaker": "모아",
    "text": "해냈어! 너랑 함께한 탐험, 정말 즐거웠어. 고마워, 탐험가!",
    "src": "./assets/audio/voices/story-finale-4.mp3"
  },
  // Mini games (2026-12-24): 도토, the same voice as the hints. The words live in each game's file.
  ...[['orb-p06', orbLines], ['torch-p07', torchLines], ['wheel-p02', wheelLines], ['garden-p10', gardenLines], ...Object.entries(gardenHints).map(([step, lines]) => [`hint-p10-${step}`, Object.fromEntries(lines.map((text, i) => [i + 1, text]))])].flatMap(([g, lines]) => Object.entries(lines).map(([key, text]) => ({ id: `${g}-${key}`, speaker: '도토', text, src: `./assets/audio/voices/${g}-${key}.mp3` }))),
  // Residents: the words live in residents.js, so the bubble and the voice can never differ.
  ...residents.flatMap((r, i) => [['arrive', r.arrive], ['thanks', r.thanks], ...r.chat.map((text, k) => [`chat-${k + 1}`, text])].map(([kind, text]) => ({ id: `resident-${i + 1}-${kind}`, speaker: r.name, text, src: `./assets/audio/voices/resident-${i + 1}-${kind}.mp3` })))
];
