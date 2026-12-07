// ── 1. 첫 화면 · 소지금 입력 ──

function home() {
  counts = ingredients.map(() => 0);
  screen('영업 중', '<h1>마라<em>말아</em></h1><p>내 지갑으로 어디까지 담을 수 있을까요?</p>');
  draw(true, false, 1, 2); // 예시 마라탕: 국물 2단계(중간 매운맛)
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
