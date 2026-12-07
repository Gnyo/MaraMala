// ── 도트 그리기 도구 ──

// 잠시 다른 캔버스에 그리기
function on(canvas, fn) {
  const old = ctx;
  ctx = canvas.getContext('2d');
  fn();
  ctx = old
}
// 사각형
function R(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h)
}
// 도트 타원
function oval(x, y, rx, ry, color) {
  ctx.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const dx = Math.round(rx * Math.sqrt(1 - dy * dy / (ry * ry)));
    ctx.fillRect(x - dx, y + dy, 2 * dx + 1, 1)
  }
}
// 두 점 사이의 도트 좌표 (브레젠험)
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
// 꺾은선
function line(points, color, w = 1) {
  ctx.fillStyle = color;
  for (let p = 1; p < points.length; p++)
    for (const [x, y] of cells(points[p - 1], points[p])) ctx.fillRect(x - (w >> 1), y - (w >> 1), w, w)
}
