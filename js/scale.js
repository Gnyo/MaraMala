// ── 계산대 저울 (도트) ──

// 3×5 도트 숫자 글꼴
const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };
// right 를 오른쪽 끝으로 맞춰 숫자를 찍음
function lcd(text, right, y, s = 2) {
  let x = right;
  for (const ch of [...String(text)].reverse()) {
    if (ch === '.') { x -= 2 * s; R(x, y + 4 * s, s, s, '#17300d'); continue }
    x -= 4 * s;
    const f = FONT[ch] || '';
    for (let k = 0; k < f.length; k++) if (f[k] === '1') R(x + k % 3 * s, y + (k / 3 | 0) * s, s, s, '#17300d')
  }
}
// 초록 LCD 창 하나
function lcdBox(x, y, text) {
  R(x, y, 66, 20, '#3a4a30');
  R(x + 2, y + 2, 62, 16, '#8ee060');
  R(x + 2, y + 2, 62, 1, '#b8f590');
  lcd(String(text).slice(-7), x + 62, y + 5)
}
// weight: g, drop: 0~1 그릇이 내려앉은 정도 (null 이면 빈 저울)
function scaleArt(c, weight, drop) {
  on(c, () => {
    ctx.clearRect(0, 0, 280, 300);
    oval(140, 292, 122, 6, 'rgba(60,35,20,.3)');
    // 기둥
    R(130, 60, 20, 150, '#8e979b');
    R(132, 60, 6, 150, '#dfe5e7');
    R(146, 60, 4, 150, '#6f777b');
    // 표시창
    R(54, 2, 172, 66, '#8e979b');
    R(56, 4, 168, 62, '#d3d9dc');
    R(61, 9, 158, 52, '#121314');
    lcdBox(68, 14, (weight / 1000).toFixed(3));
    lcdBox(146, 14, 20000);
    lcdBox(146, 38, weight * 20);
    for (const x of [70, 148]) R(x, 12, 12, 1, '#d24a3a');
    R(150, 36, 12, 1, '#d24a3a');
    R(72, 42, 8, 8, '#d24a3a');
    R(74, 44, 4, 4, '#121314');
    R(84, 44, 30, 1, '#7f8588');
    R(84, 48, 22, 1, '#7f8588');
    R(214, 12, 2, 46, '#33363a');
    // 몸통
    R(24, 214, 232, 74, '#8e979b');
    R(26, 216, 228, 68, '#c9d0d3');
    R(26, 216, 228, 4, '#e7ecee');
    R(32, 226, 102, 54, '#1c1d1f');
    for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) R(38 + q * 19, 232 + r * 15, 15, 11, '#2c2e31');
    R(36, 228, 10, 2, '#d24a3a');
    R(140, 226, 110, 54, '#1c1d1f');
    for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) {
      const x = 145 + q * 17, y = 230 + r * 12;
      R(x, y, 14, 10, q < 4 && !(r === 3 && q === 3) ? '#e9ebec' : q === 4 && r === 0 ? '#e8902a' : q === 5 && r === 0 ? '#d24a3a' : '#3a6fd0');
      R(x, y + 9, 14, 1, '#7d8588');
      R(x + 5, y + 3, 4, 4, q < 4 ? '#3a3c3f' : '#ffffffaa')
    }
    R(24, 286, 232, 4, '#6f777b');
    // 저울판
    for (let y = 188; y <= 214; y++) {
      const t = (y - 188) / 26, x0 = Math.round(48 - 14 * t), x1 = Math.round(232 + 14 * t);
      R(x0, y, x1 - x0, 1, y < 190 || y > 211 ? '#9aa3a7' : '#f6f8f8')
    }
    R(62, 194, 64, 5, '#d8352a');
    R(130, 195, 58, 2, '#2f5fc0');
    R(196, 194, 6, 5, '#d8352a');
    R(64, 204, 152, 1, '#d5dadc');
    // 그릇
    if (drop !== null) {
      ctx.save();
      ctx.translate(4, Math.round(33 - 60 * (1 - drop) * (1 - drop)));
      bowl(false, true, 0);
      ctx.restore()
    }
  })
}
// 저울용 캔버스를 만들어 장면에 붙임
function scaleCanvas() {
  const c = document.createElement('canvas');
  c.width = 280;
  c.height = 300;
  c.className = 'scaler';
  c.ariaLabel = '계산대 전자저울 도트 그림';
  props.append(c);
  return c
}
