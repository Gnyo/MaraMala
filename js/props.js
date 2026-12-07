// ── 소품: 투명 재료 통 · 집게 커서 ──

// 투명 재료 통 (40×32 도트)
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

// 집게 커서 (open: 벌린 집게 / 닫힌 집게) → CSS cursor 값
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
