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

// ── 도트 그리기 도구 ──
function on(canvas, fn) {
  const old = ctx;
  ctx = canvas.getContext('2d');
  fn();
  ctx = old
}
function R(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h)
}
function oval(x, y, rx, ry, color) {
  ctx.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const dx = Math.round(rx * Math.sqrt(1 - dy * dy / (ry * ry)));
    ctx.fillRect(x - dx, y + dy, 2 * dx + 1, 1)
  }
}
function cells([x0, y0], [x1, y1]) {
  const out = [], dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    out.push([x0, y0]);
    if (x0 === x1 && y0 === y1) return out;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx }
    if (e2 <= dx) { err += dx; y0 += sy }
  }
}
function line(points, color, w = 1) {
  ctx.fillStyle = color;
  for (let p = 1; p < points.length; p++)
    for (const [x, y] of cells(points[p - 1], points[p])) ctx.fillRect(x - (w >> 1), y - (w >> 1), w, w)
}

// ── 재료 한 조각 (0,0 기준 도트 그림) ──
const sprites = [
  () => { line([[0, 1], [1, 5]], '#d6e8a4', 2); oval(0, -2, 4, 3, '#2f6b34'); oval(-1, -3, 2, 1, '#4f9445'); line([[0, -4], [0, 1]], '#7fb25a') },
  () => { line([[-5, 2], [-2, 0], [2, 1], [5, -1]], '#f6f0d6'); R(5, -3, 2, 2, '#e3c544'); line([[-4, -2], [0, -3], [4, -2]], '#ebe1bd'); R(-6, -3, 2, 2, '#e3c544') },
  () => { R(-4, -3, 8, 7, '#f5f2d6'); R(-4, -3, 8, 2, '#c4dc7e'); R(-4, -3, 1, 7, '#e2dcb8'); line([[0, -1], [0, 3]], '#fffef4') },
  () => { oval(0, 1, 3, 4, '#d9c08e'); oval(0, 1, 2, 3, '#fbf2da'); oval(0, -3, 4, 2, '#a8784a'); R(-1, -4, 2, 1, '#c99a68') },
  () => { R(-1, 1, 2, 4, '#efe6d4'); oval(0, -1, 5, 3, '#7c746c'); oval(0, -2, 4, 2, '#9d958b'); line([[-3, -1], [3, -1]], '#6a625a') },
  () => { for (let k = 0; k < 4; k++) { const x = -3 + k * 2; line([[x, 4], [x + (k & 1), -3]], '#fbf8ec'); R(x + (k & 1) - 1, -4, 2, 1, '#d9c393') } },
  () => { oval(0, 0, 5, 4, '#efe9d6'); oval(-1, -1, 3, 2, '#fffdf4'); R(-5, -1, 1, 2, '#d6cbb0'); R(4, 1, 1, 2, '#d6cbb0'); R(1, 3, 2, 1, '#d6cbb0') },
  () => { oval(0, 0, 5, 4, '#2a1d18'); oval(1, -1, 3, 2, '#4a3529'); R(-2, 1, 2, 1, '#5e4636') },
  () => { R(-6, -2, 12, 4, '#e6cf94'); R(-6, -2, 12, 1, '#f6e7b8'); R(-6, 1, 12, 1, '#c6a866'); R(-2, -2, 1, 4, '#d4b878') },
  () => { line([[-5, 3], [5, -3]], '#d5a455', 3); line([[-5, 2], [4, -3]], '#f0cf8a'); for (const [a, b] of [[-3, 2], [0, 0], [3, -1]]) R(a, b, 1, 1, '#a8762f') },
  () => { for (let k = 0; k < 3; k++) line([[-6, -2 + k * 2], [-3, -3 + k * 2], [0, -1 + k * 2], [3, -3 + k * 2], [6, -2 + k * 2]], '#f0bd2a') },
  () => { line([[-6, -1], [-2, -3], [2, 0], [6, -2]], '#cdb994', 2); line([[-6, 3], [-2, 1], [2, 4], [6, 2]], '#cdb994', 2); line([[-6, -2], [-2, -4], [2, -1]], '#efe3c8') },
  () => { oval(0, 0, 4, 4, '#ec9670'); oval(-1, -1, 2, 2, '#ffcfb2'); R(2, 1, 1, 1, '#d4583c'); R(-2, 2, 1, 1, '#d4583c'); R(1, -3, 1, 1, '#d4583c') },
  () => { oval(0, 0, 5, 3, '#b23f2a'); line([[-3, -2], [3, -2]], '#e57d5d'); R(-2, 0, 1, 2, '#7a2618'); R(1, 0, 1, 2, '#7a2618') },
  () => { oval(0, 0, 6, 3, '#d6cfbe'); oval(0, -1, 5, 2, '#fbf9f2'); oval(5, 0, 1, 2, '#ece6d6') },
  () => { R(-4, -4, 9, 8, '#b99a5c'); R(-4, -4, 8, 7, '#ead7a4'); for (const [a, b] of [[-2, -2], [1, -3], [2, 0], [-3, 1], [0, 2]]) R(a, b, 1, 1, '#c4a66a') },
  () => { oval(0, 0, 6, 3, '#a8302c'); oval(-1, -1, 4, 1, '#c94a40'); line([[-4, 1], [-1, -1], [2, 1], [5, -1]], '#f2c4b8') },
  () => { oval(0, 0, 5, 4, '#c24a4e'); oval(0, 0, 3, 2, '#f4d7cf'); oval(0, 0, 2, 1, '#c24a4e'); R(0, 0, 1, 1, '#f4d7cf') }
];
function piece(i, x, y, v = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (v & 1) ctx.scale(-1, 1);
  sprites[i]();
  ctx.restore()
}

// ── 투명 재료 통 (40×32 도트) ──
const spots = [[10, 9], [21, 8], [31, 10], [15, 15], [27, 15], [9, 22], [20, 22], [31, 22], [14, 9], [25, 20]];
function tub(canvas, i) {
  on(canvas, () => {
    R(1, 2, 39, 30, '#8f9a9d');
    R(0, 0, 39, 30, '#c3cdcf');
    R(1, 1, 37, 28, '#eef2f2');
    R(3, 3, 33, 24, '#f9fbfb');
    R(1, 1, 37, 1, '#ffffff');
    R(1, 1, 1, 28, '#ffffff');
    ctx.save();
    ctx.beginPath();
    ctx.rect(3, 3, 33, 24);
    ctx.clip();
    [...spots].sort((a, b) => a[1] - b[1]).forEach(([x, y], k) => piece(i, x, y, k));
    ctx.restore();
    R(4, 4, 6, 1, '#ffffff88')
  })
}

// ── 집게 커서 ──
function tongs(open) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  on(c, () => {
    const arms = (open ? [[1, 10], [6, 14]] : [[2, 12], [4, 13]]).map(tip => cells([14, 1], tip));
    arms.flat().forEach(([x, y]) => R(x * 2 - 1, y * 2 - 1, 4, 4, '#2b1d16'));
    arms.forEach(pts => pts.forEach(([x, y], k) => R(x * 2, y * 2, 2, 2, k < 5 ? '#c8402e' : k > pts.length - 3 ? '#7d888e' : '#dfe6e8')));
    R(26, 0, 6, 6, '#2b1d16');
    R(28, 2, 2, 2, '#dfe6e8')
  });
  return 'url(' + c.toDataURL() + ') ' + (open ? '7 24' : '6 26') + ', pointer'
}
document.documentElement.style.setProperty('--tong', tongs(true));
document.documentElement.style.setProperty('--tong-shut', tongs(false));

// ── 마라탕 그릇 ──
const demo = [2, 2, 1, 1, 0, 1, 0, 1, 0, 1, 0, 2, 1, 1, 1, 1, 2, 0];
// raw = true 이면 국물 없는 투명 빈 그릇에 재료만 담긴 모습
// broth 는 0~1, 빨간 국물이 차오른 정도
function draw(full = true, raw = false, broth = 1) {
  ctx.clearRect(0, 0, 280, 204);
  bowl(full, raw, broth)
}
const sprinkle = (seed, n, fn) => {
  for (let k = 0; k < n; k++) {
    const a = rand(seed + k) * 6.283, r = Math.sqrt(rand(seed + 50 + k));
    fn(136 + Math.round(Math.cos(a) * r * 64), 123 + Math.round(Math.sin(a) * r * 17), k)
  }
};
function bowl(full, raw, broth) {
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
    oval(139, 169, 91, 12, '#ae784b');
    line([[204, 153], [249, 108]], '#663b25', 3);
    line([[208, 157], [255, 111]], '#663b25', 3);
    oval(136, 138, 79, 35, '#573122');
    oval(136, 136, 76, 34, '#b84a32');
    oval(136, 134, 68, 30, '#e27047');
    oval(136, 127, 83, 29, '#643425');
    oval(136, 125, 80, 27, '#ffe8b4');
    oval(136, 124, 74, 22, '#e6cfa0');
    oval(136, 126, 66, 18, '#d6b987');
    if (broth > 0) {
      const rx = Math.round(30 + 44 * broth), ry = Math.round(8 + 14 * broth), y = Math.round(128 - 4 * broth);
      oval(136, y, rx, ry, '#7e1a12');
      oval(136, y - 1, rx - 3, ry - 2, '#c4241a');
      if (broth > .6) sprinkle(900, 16, (x, y, k) => R(x, y, k % 3 ? 2 : 3, 1, k % 2 ? '#f2622a' : '#ffb347'))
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
  sprinkle(300, 9, (x, y) => R(x, y, 2, 2, '#8a0e0a'));
  sprinkle(400, 12, (x, y) => R(x, y, 1, 1, '#fff1c8'));
  sprinkle(500, 7, (x, y) => R(x, y, 2, 1, '#4f9a3a'));
  for (let k = 0; k < 3; k++) {
    const x = 108 + k * 26;
    line([[x, 96], [x + 3, 88], [x - 1, 82], [x + 3, 73]], '#fff3d2', 2)
  }
}

// ── 화면 ──
function screen(label, html, mode = '') {
  stage.textContent = label;
  scene.className = 'scene ' + mode;
  art.style.visibility = 'visible';
  props.innerHTML = '';
  panel.innerHTML = html
}
function button(label, fn) {
  const b = document.createElement('button');
  b.className = 'action';
  b.textContent = label;
  b.onclick = fn;
  panel.append(b);
  return b
}
function home() {
  counts = ingredients.map(() => 0);
  screen('영업 중', '<h1>마라<em>말아</em></h1><p>내 지갑으로 어디까지 담을 수 있을까요?</p>');
  draw();
  button('마라탕 재료 담기', budget)
}
function budget() {
  screen('소지금 입력', '<h2>얼마 들고 오셨어요?</h2><form><label for="cash">소지금 (원)</label><input id="cash" type="number" inputmode="numeric" min="0" max="9007199254740991" step="1" required placeholder="예: 10,000"><button class="action">재료 고르기</button></form>');
  panel.querySelector('input').focus();
  panel.querySelector('form').onsubmit = e => {
    e.preventDefault();
    wallet = Number(panel.querySelector('input').value);
    pick()
  }
}

// 재료 집게로 담기
function fly(i, x0, y0) {
  if (calm.matches) return draw(false, true);
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 14;
  c.className = 'fly';
  on(c, () => piece(i, 8, 7));
  props.append(c);
  const s = scene.getBoundingClientRect(), b = art.getBoundingClientRect();
  const x1 = b.left - s.left + b.width * .49, y1 = b.top - s.top + b.height * .6;
  c.animate([
    { transform: `translate(${x0}px,${y0}px)` },
    { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 30}px)`, offset: .45 },
    { transform: `translate(${x1}px,${y1}px) scale(.6)` }
  ], { duration: 480, easing: 'ease-in' }).onfinish = () => {
    c.remove();
    draw(false, true)
  }
}
function pick() {
  screen('재료 담기', '<h2>집게로 담아요</h2><p>재료 통을 누를 때마다 한 집게씩 그릇에 담겨요.</p><div>내 지갑 <b>' + money(wallet) + '</b></div><h3>내 그릇</h3><ul class="basket"></ul>', 'pick');
  const basket = panel.querySelector('.basket');
  const finish = button('다 담았다', weigh);
  const bar = document.createElement('div'), tip = document.createElement('div');
  bar.className = 'bar';
  tip.className = 'tip';
  tip.hidden = true;
  props.append(bar, tip);
  const badges = [];
  const showTip = (i, x, y) => {
    const [name, g] = ingredients[i];
    tip.innerHTML = '<b>' + name + '</b> 한 집게 ' + g + 'g' + (counts[i] ? ' · ' + counts[i] + '번 담음' : '');
    tip.hidden = false;
    const w = scene.clientWidth, half = tip.offsetWidth / 2 + 6;
    tip.style.left = Math.max(half, Math.min(w - half, x)) + 'px';
    tip.style.top = y + 'px'
  };
  const local = e => {
    const s = scene.getBoundingClientRect();
    return [e.clientX - s.left, e.clientY - s.top]
  };
  const centre = el => {
    const s = scene.getBoundingClientRect(), t = el.getBoundingClientRect();
    return [t.left - s.left + t.width / 2, t.top - s.top + t.height / 2]
  };
  const refresh = () => {
    finish.disabled = !grams();
    badges.forEach((b, i) => b.textContent = counts[i] || '');
    basket.innerHTML = grams() ? '' : '<li class="empty">아직 그릇이 비어 있어요</li>';
    counts.forEach((n, i) => {
      if (!n) return;
      const li = document.createElement('li'), minus = document.createElement('button');
      li.innerHTML = '<span>' + ingredients[i][0] + ' <small>×' + n + '</small></span>';
      minus.textContent = '−';
      minus.ariaLabel = ingredients[i][0] + ' 한 집게 빼기';
      minus.onclick = () => {
        counts[i]--;
        refresh();
        draw(false, true)
      };
      li.append(minus);
      basket.append(li)
    })
  };
  ingredients.forEach(([name], i) => {
    const b = document.createElement('button'), c = document.createElement('canvas'), badge = document.createElement('span');
    c.width = 40;
    c.height = 32;
    tub(c, i);
    badge.className = 'n';
    b.ariaLabel = name + ' 한 집게 담기';
    b.append(c, badge);
    badges.push(badge);
    b.onpointermove = e => showTip(i, ...local(e));
    b.onpointerleave = b.onblur = () => tip.hidden = true;
    b.onfocus = () => { const [x, y] = centre(b); showTip(i, x, y - b.offsetHeight / 2 + 6) };
    b.onclick = e => {
      counts[i]++;
      const [x, y] = e.detail ? local(e) : centre(b);
      fly(i, x, y);
      refresh();
      showTip(i, x, e.detail ? y : y - b.offsetHeight / 2 + 6)
    };
    bar.append(b)
  });
  refresh();
  draw(false, true)
}
// ── 계산대 저울 (도트) ──
const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };
function lcd(text, right, y, s = 2) {
  let x = right;
  for (const ch of [...String(text)].reverse()) {
    if (ch === '.') { x -= 2 * s; R(x, y + 4 * s, s, s, '#17300d'); continue }
    x -= 4 * s;
    const f = FONT[ch] || '';
    for (let k = 0; k < f.length; k++) if (f[k] === '1') R(x + k % 3 * s, y + (k / 3 | 0) * s, s, s, '#17300d')
  }
}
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
function scaleCanvas() {
  const c = document.createElement('canvas');
  c.width = 280;
  c.height = 300;
  c.className = 'scaler';
  c.ariaLabel = '계산대 전자저울 도트 그림';
  props.append(c);
  return c
}
function play(ms, frame, done) {
  const start = performance.now(), dur = calm.matches ? 0 : ms;
  const tick = now => {
    const t = dur ? Math.min(1, (now - start) / dur) : 1;
    frame(t);
    t < 1 ? requestAnimationFrame(tick) : done()
  };
  requestAnimationFrame(tick)
}
function weigh() {
  screen('무게 재기', '<h2>계산대로 오세요</h2><p>고른 재료를 저울에 올려 주세요.</p>', 'weigh');
  scaleArt(scaleCanvas(), 0, null);
  button('저울에 올리기', checkout)
}

// 저울에서 가격을 공개하고 소지금에 따라 엔딩 결정
function checkout() {
  const weight = grams(), price = weight * 20;
  screen('계산대', '<h2>저울에 올리는 중…</h2><p>숫자가 올라가요. 두근두근.</p>', 'weigh');
  const c = scaleCanvas();
  play(1600, t => {
    const n = Math.max(0, (t - .35) / .65);
    scaleArt(c, Math.round(weight * (1 - (1 - n) ** 3)), Math.min(1, t / .3))
  }, () => {
    panel.innerHTML = '<h2>“' + money(price) + '입니다~”</h2><p>직원 · 총 ' + weight + 'g × 20원<br>내 지갑 ' + money(wallet) + '</p>';
    button('결제하기', () => price <= wallet ? success(price) : declined(price))
  })
}
function success(price) {
  screen('조리 중', '<h2>빨간 국물 붓는 중…</h2><p>보글보글 끓이고 있어요.</p>', 'serve');
  play(1600, t => draw(false, false, t), () => {
    stage.textContent = '서빙 완료';
    panel.innerHTML = '<h2>맛있게 드세요!</h2><p>주문하신 마라탕 나왔습니다.<br>남은 돈 <b>' + money(wallet - price) + '</b></p>';
    props.innerHTML = '<i class="spark a">✦</i><i class="spark b">✧</i>';
    button('다시 주문하기', home)
  })
}
function declined(price) {
  screen('결제 실패', '<h2>“어? 결제가 안 되는데요?”</h2><p>' + money(price - wallet) + '이 부족합니다.</p>');
  button('계속', () => {
    screen('가게 밖', '<h2>쫓겨났어요!</h2><p>마라탕을 두고 빈손으로 나왔습니다.</p>');
    art.style.visibility = 'hidden';
    props.innerHTML = '<span class="door">🚪</span><span class="exit">🏃</span>';
    button('다시 도전하기', home)
  })
}
home();
