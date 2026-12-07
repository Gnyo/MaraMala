// ── 3. 무게 재기 · 결제 · 엔딩 ──

const MIN_ORDER = 7000; // 최소 주문 금액(원)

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
    
    // 최소 주문 금액 미달이면 담던 재료 그대로 재료 담기 화면으로 돌려보냄
    if (price < MIN_ORDER) {
      panel.innerHTML = '<h2>“' + money(price) + '이네요.<br>더 담아오세요!”</h2><p>최소 주문 금액은 ' + money(MIN_ORDER) + '이에요.<br>' + money(MIN_ORDER - price) + '어치 더 담아 주세요.</p>';
      button('다시 담으러 가기', pick);
      return
    }
    panel.innerHTML = '<h2>“' + money(price) + '입니다~”</h2><p>직원 · 총 ' + weight + 'g × 20원<br>내 지갑 ' + money(wallet) + '</p>';
    button('결제하기', () => price <= wallet ? success(price) : declined(price))
  })
}

// 맵기 단계 (국물 색은 bowl.js 의 BROTHS)
const SPICES = ['0단계(백탕)', '1단계(약간 매운맛)', '2단계(중간 매운맛)', '3단계(강한 매운맛)'];

// 결제 성공 → 맵기 고르기
function success(price) {
  screen('맵기 선택', '<h2>“맵기는 어느 정도로 해 드릴까요?”</h2><p>직원 · 결제 완료! 남은 돈 <b>' + money(wallet - price) + '</b></p><div class="choices"></div>', 'serve');
  draw(false, false, 0);
  const choices = panel.querySelector('.choices');
  SPICES.forEach((label, level) => choices.append(button(label, () => cook(price, level))))
}

// 엔딩: 고른 맵기의 국물을 붓고 서빙
function cook(price, level) {
  screen('조리 중', '<h2>' + (level ? '빨간' : '뽀얀') + ' 국물 붓는 중…</h2><p>' + SPICES[level] + ' · 보글보글 끓이고 있어요.</p>', 'serve');
  play(1600, t => draw(false, false, t, level), () => {
    stage.textContent = '서빙 완료';
    panel.innerHTML = '<h2>맛있게 드세요!</h2><p>주문하신 마라탕 ' + SPICES[level] + ' 나왔습니다.<br>남은 돈 <b>' + money(wallet - price) + '</b></p>';
    props.innerHTML = '<i class="spark a">✦</i><i class="spark b">✧</i>';
    button('다시 주문하기', home)
  })
}

// 엔딩: 결제 실패
function declined(price) {
  screen('결제 실패', '<h2>“어? 결제가 안 되는데요?”</h2><p>' + money(price - wallet) + '이 부족합니다.</p>');
  button('계속', () => {
    screen('가게 밖', '<h2>쫓겨났어요!</h2><p>마라탕을 두고 빈손으로 나왔습니다.</p>');
    art.style.visibility = 'hidden';
    props.innerHTML = '<span class="door">🚪</span><span class="exit">🏃</span>';
    button('다시 도전하기', home)
  })
}
