// ── 마라탕 그릇 ──

// 첫 화면에 보여 줄 예시 재료 개수
const demo = [2, 2, 1, 1, 0, 1, 0, 1, 0, 1, 0, 2, 1, 1, 1, 1, 2, 0];
// 맵기 단계별 국물 색 [가장자리, 국물, 기름 윤기, 기름 방울 2색]
const BROTHS = [
  ['#bfae8c', '#e3d7bb', '#ede4cc', '#f6efdc', '#d8c9a4'], // 0단계 백탕: 뽀얀 사골빛
  ['#c46a2c', '#f0a055', '#f6b872', '#fbc887', '#e88a3c'], // 1단계: 연한 주황
  ['#a83a18', '#e2622e', '#ec7a3e', '#f58a4a', '#ffb347'], // 2단계: 주황빛 빨강
  ['#6e0c06', '#c41a10', '#d42a18', '#f2622a', '#ff9a3a']  // 3단계: 아주 빨강
];
// raw = true 이면 국물 없는 투명 빈 그릇에 재료만 담긴 모습
// broth 는 0~1, 국물이 차오른 정도 / level 은 맵기 단계(0~3)
function draw(full = true, raw = false, broth = 1, level = 3) {
  ctx.clearRect(0, 0, 280, 204);
  bowl(full, raw, broth, level)
}
// 그릇 표면 위에 n개의 점을 흩뿌림
const sprinkle = (seed, n, fn) => {
  for (let k = 0; k < n; k++) {
    const a = rand(seed + k) * 6.283, r = Math.sqrt(rand(seed + 50 + k));
    fn(136 + Math.round(Math.cos(a) * r * 64), 123 + Math.round(Math.sin(a) * r * 17), k)
  }
};
function bowl(full, raw, broth, level = 3) {
  const [edge, soup, sheen, oil1, oil2] = BROTHS[level];
  if (raw) {
    oval(139, 168, 86, 11, 'rgba(90,50,25,.22)');
    oval(136, 138, 79, 35, 'rgba(140,162,168,.6)');
    oval(136, 136, 76, 33, 'rgba(236,245,247,.65)');
    oval(136, 126, 82, 28, 'rgba(130,152,158,.85)');
    oval(136, 125, 79, 26, 'rgba(250,253,253,.92)');
    oval(136, 124, 74, 22, 'rgba(190,206,210,.9)');
    oval(136, 126, 67, 18, 'rgba(232,241,243,.95)');
    oval(136, 128, 40, 9, 'rgba(214,227,230,.9)');
  } else {
    // 검은 유광 사발 + 국물
    oval(139, 180, 86, 9, 'rgba(25,15,10,.35)'); // 그림자
    line([[204, 153], [249, 108]], '#663b25', 3); // 젓가락
    line([[208, 157], [255, 111]], '#663b25', 3);
    oval(136, 180, 30, 10, '#0c0c0d'); // 굽
    // 몸통: 위는 곧게 좁아지는 역삼각형(y 127~168), 아래는 둥근 바닥(y 169~180)
    for (let y = 127; y <= 180; y++) {
      const w = y <= 168
        ? Math.round(82 - 36 * (y - 127) / 41)
        : Math.round(46 * Math.sqrt(1 - ((y - 168) / 12) ** 2));
      R(136 - w, y, 2 * w + 1, 1, '#1d1d20')
    }
    line([[73, 145], [81, 155], [90, 165]], '#55575d', 2); // 몸통 광택
    line([[77, 150], [83, 158]], '#8a8c92');
    line([[182, 166], [187, 160]], '#3a3b40', 2);
    oval(136, 127, 83, 29, '#0e0e10'); // 테두리
    oval(136, 126, 82, 28, '#2a2a2e'); // 테두리 윗면
    line([[66, 112], [78, 106], [95, 102]], '#5a5b61', 2); // 테두리 광택
    line([[180, 101], [192, 104]], '#45464b');
    oval(136, 126, 77, 24, '#141416'); // 안쪽
    oval(136, 130, 60, 15, '#0a0a0b'); // 바닥
    if (broth > 0) {
      const rx = Math.round(30 + 44 * broth), ry = Math.round(8 + 14 * broth), y = Math.round(128 - 4 * broth);
      oval(136, y, rx, ry, edge);
      oval(136, y - 1, rx - 3, ry - 2, soup);
      if (broth > .3) oval(136, y - 2, rx - 10, ry - 6, sheen); // 기름 윤기
      if (broth > .6) sprinkle(900, 16, (x, y, k) => R(x, y, k % 3 ? 2 : 3, 1, k % 2 ? oil1 : oil2))
    }
  }
  const bits = [];
  (full ? demo : counts).forEach((n, i) => {
    for (let k = 0; k < Math.min(n, 5); k++) {
      const h = i * 31 + k * 7, a = rand(h) * 6.283, r = Math.sqrt(rand(h + 500));
      bits.push([ingredients[i][2], 122 + Math.round(Math.sin(a) * r * 12), 136 + Math.round(Math.cos(a) * r * 57), i, k])
    }
  });
  bits.sort((p, q) => p[0] - q[0] || p[1] - q[1]).forEach(([, y, x, i, k]) => piece(i, x, y, k));
  if (raw) {
    line([[70, 138], [76, 146], [86, 153]], '#ffffff', 2);
    line([[188, 104], [200, 108]], 'rgba(255,255,255,.9)');
    return
  }
  if (broth < 1) return;
  sprinkle(300, 3 * level, (x, y) => R(x, y, 2, 2, '#8a0e0a')); // 고춧가루: 매울수록 많이, 백탕은 없음
  sprinkle(400, 12, (x, y) => R(x, y, 1, 1, '#fff1c8'));
  sprinkle(500, 7, (x, y) => R(x, y, 2, 1, '#4f9a3a'));
  for (let k = 0; k < 3; k++) {
    const x = 108 + k * 26;
    line([[x, 96], [x + 3, 88], [x - 1, 82], [x + 3, 73]], '#fff3d2', 2)
  }
}
