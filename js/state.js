// ── 재료 데이터 · DOM 참조 · 게임 상태 · 공용 유틸 ──

// [이름, 한 집게 무게(g), 그릇 속 층(0: 바닥에 깔리는 재료, 1: 위에 올라가는 재료)]
const ingredients = [
  ['청경채', 15, 1], ['숙주', 10, 0], ['배추', 20, 0], ['새송이버섯', 15, 1], ['느타리버섯', 10, 1], ['팽이버섯', 15, 1],
  ['백목이버섯', 8, 1], ['목이버섯', 8, 1], ['건두부', 15, 0], ['푸주', 15, 1], ['옥수수면', 40, 0], ['중국당면', 45, 0],
  ['새우완자', 15, 1], ['비엔나소시지', 12, 1], ['떡', 12, 1], ['얼린두부', 20, 1], ['소고기', 30, 1], ['양고기', 30, 1]
];
const panel = document.querySelector('#panel'), scene = document.querySelector('#scene'), props = document.querySelector('#props'), stage = document.querySelector('#stage'), art = document.querySelector('#art');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let ctx = art.getContext('2d'), counts = [], wallet = 0;
const money = n => n.toLocaleString('ko-KR') + '원';
const grams = () => counts.reduce((sum, n, i) => sum + n * ingredients[i][1], 0);
const rand = n => { const s = Math.sin(n * 12.9898 + 1) * 43758.5453; return s - Math.floor(s) };
