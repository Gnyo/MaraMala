// ── 화면 공용 도구 ──

// 장면·패널을 새 화면으로 바꿈
function screen(label, html, mode = '') {
  stage.textContent = label;
  scene.className = 'scene ' + mode;
  art.style.visibility = 'visible';
  props.innerHTML = '';
  panel.innerHTML = html
}
// 패널에 행동 버튼 추가
function button(label, fn) {
  const b = document.createElement('button');
  b.className = 'action';
  b.textContent = label;
  b.onclick = fn;
  panel.append(b);
  return b
}
// ms 동안 frame(t: 0~1)을 매 프레임 호출한 뒤 done() (모션 줄이기 설정이면 즉시)
function play(ms, frame, done) {
  const start = performance.now(), dur = calm.matches ? 0 : ms;
  const tick = now => {
    const t = dur ? Math.min(1, (now - start) / dur) : 1;
    frame(t);
    t < 1 ? requestAnimationFrame(tick) : done()
  };
  requestAnimationFrame(tick)
}
