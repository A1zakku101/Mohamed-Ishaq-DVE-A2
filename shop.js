const add = document.querySelector('#add');
const basket = document.querySelector('#basket');
const finishButtons = [...document.querySelectorAll('[data-finish]')];
const quantities = {V1: 0, V2: 0};
let feedbackTimer;
function showFinish(name) {
  document.querySelector('#finish').textContent = name;
  finishButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.finish === name)));
}
for (const button of finishButtons) {
  button.onclick = () => document.querySelector('[data-colour="' + button.dataset.finish + '"]').click();
}
for (const button of document.querySelectorAll('[data-colour]')) {
  button.addEventListener('click', () => showFinish(button.dataset.colour));
}
add.onclick = () => {
  const finish = document.querySelector('#finish').textContent;
  quantities[finish]++;
  document.querySelector('#count').textContent = quantities.V1 + quantities.V2;
  clearTimeout(feedbackTimer);
  add.textContent = 'Added';
  add.classList.add('added');
  feedbackTimer = setTimeout(() => {
    add.textContent = 'Add to cart';
    add.classList.remove('added');
  }, 1000);
};
document.querySelector('#bag-open').onclick = () => {
  const items = Object.entries(quantities).filter(([, quantity]) => quantity);
  document.querySelector('#contents').textContent = items.map(([colour, quantity]) => 'Sky Corner · ' + colour + ' × ' + quantity).join(' / ') || 'Your cart is empty.';
  basket.showModal();
};
document.querySelector('#close-cart').onclick = () => basket.close();
