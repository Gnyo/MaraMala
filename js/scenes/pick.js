// ── 2. 재료 집게로 담기 ──

// 재료 한 조각이 (x0, y0)에서 그릇으로 날아가는 애니메이션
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
  screen('재료 담기', '<h2>재료 고르기</h2><p>재료 통을 누를 때마다 한 집게씩 그릇에 담겨요.</p><div>내 지갑 <b>' + money(wallet) + '</b></div><h3>내 그릇</h3><ul class="basket"></ul>', 'pick');
  const basket = panel.querySelector('.basket');
  const finish = button('다 담았다!', weigh);
  const bar = document.createElement('div'), tip = document.createElement('div');
  bar.className = 'bar';
  tip.className = 'tip';
  tip.hidden = true;
  props.append(bar, tip);
  const badges = [];
  const showTip = (i, x, y) => {
    const [name, g] = ingredients[i];
    tip.innerHTML = '<b>' + name + '</b> ' + g + 'g' + (counts[i] ? ' · ' + counts[i] + '번 담음' : '');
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
