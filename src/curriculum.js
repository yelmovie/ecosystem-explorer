// One curriculum source for content, teacher guidance and regression tests.
export const standards = [
  [
    "[4과14-01]",
    "생태계의 구성 요소를 조사하여 생물 요소와 비생물 요소로 분류할 수 있다."
  ],
  [
    "[4과14-02]",
    "생물 요소들의 먹고 먹히는 관계를 조사하여 먹이그물로 표현할 수 있다."
  ],
  [
    "[4과14-03]",
    "인간 활동이 생태계에 미치는 영향을 조사하고, 생태계 보전을 위해 우리가 할 수 있는 일을 토의하여 실천할 수 있다."
  ]
];
// Which standards (indexes into `standards`) activity n (1~10) works on. One rule for the teacher notes and the achievement record.
export const standardIndexes = n => n === 10 ? [0, 1, 2] : n <= 2 ? [0] : n <= 4 ? [0, 1] : n <= 6 ? [1] : [2];
export const curriculumSource = {
  "title": "교육부 고시 제2022-33호 별책 9 과학과 교육과정",
  "url": "https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=141&boardSeq=93458&lev=0&search=",
  "checkedAt": "2026-11-12",
  "method": "교육부 원문 ZIP의 별책 9 HWP를 다시 내려받아 성취기준 3문장과 탐구 활동을 대조. 교사 현장 검수와 구분.",
  "needsReview": true,
  "reviewer": null,
  "license": "교육부 고시문 인용. 과학 자료·에셋의 이용 조건은 각각 별도."
};
