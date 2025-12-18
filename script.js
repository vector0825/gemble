let points = 1_000_000;
let betPoint = 0;
let gameOver = true;

let deck = [];
let playerCards = [];
let dealerCards = [];

const pDiv = document.getElementById("playerCards");
const dDiv = document.getElementById("dealerCards");
const pSum = document.getElementById("playerSum");
const dSum = document.getElementById("dealerSum");
const pointsDiv = document.getElementById("points");
const resultDiv = document.getElementById("result");
const logDiv = document.getElementById("log");

const hitBtn = document.getElementById("hitBtn");
const standBtn = document.getElementById("standBtn");

const suits = ["♠", "♥", "♦", "♣"];
const values = [
  { v: 1, t: "A" }, { v: 2, t: "2" }, { v: 3, t: "3" }, { v: 4, t: "4" },
  { v: 5, t: "5" }, { v: 6, t: "6" }, { v: 7, t: "7" }, { v: 8, t: "8" },
  { v: 9, t: "9" }, { v: 10, t: "10" }, { v: 10, t: "J" },
  { v: 10, t: "Q" }, { v: 10, t: "K" }
];

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function createDeck() {
  deck = [];
  for (const s of suits)
    for (const v of values)
      deck.push({ value: v.v, text: v.t, suit: s });
  deck.sort(() => Math.random() - 0.5);
}

function draw() {
  return deck.pop();
}

function sum(cards) {
  let total = 0, aces = 0;
  for (const c of cards) {
    if (c.text === "A") { total += 11; aces++; }
    else total += c.value;
  }
  while (total > 21 && aces--) total -= 10;
  return total;
}

function createCard(card, hidden = false) {
  const el = document.createElement("div");

  if (hidden) {
    el.className = "card back deal";
    return el;
  }

  const isRed = card.suit === "♥" || card.suit === "♦";
  el.className = `card deal ${isRed ? "red" : "black"}`;

  el.innerHTML = `
    <div class="corner top">${card.text}${card.suit}</div>
    <div class="centerSuit">${card.suit}</div>
    <div class="corner bottom">${card.text}${card.suit}</div>
  `;
  return el;
}

function updateSums(showDealer = false) {
  pSum.textContent = `합계: ${sum(playerCards)}`;
  dSum.textContent = showDealer ? `합계: ${sum(dealerCards)}` : "";
  pointsDiv.textContent = points.toLocaleString();
}

function startRound() {
  if (!gameOver || betPoint <= 0) return;

  gameOver = false;
  points -= betPoint; // 배팅 시 차감
  updateSums();

  hitBtn.disabled = false;
  standBtn.disabled = false;
  document.querySelectorAll(".betBtn").forEach(b => b.disabled = true);

  createDeck();
  playerCards = [];
  dealerCards = [];
  pDiv.innerHTML = "";
  dDiv.innerHTML = "";
  resultDiv.textContent = "";

  // 플레이어 카드 2장
  for (let i = 0; i < 2; i++) {
    const c = draw();
    playerCards.push(c);
    pDiv.appendChild(createCard(c));
  }

  // 딜러 카드 (첫 장 숨김)
  dealerCards.push(draw(), draw());
  dDiv.appendChild(createCard(dealerCards[0], true));
  dDiv.appendChild(createCard(dealerCards[1]));

  updateSums();
}

hitBtn.onclick = () => {
  if (gameOver) return;
  const c = draw();
  playerCards.push(c);
  pDiv.appendChild(createCard(c));
  updateSums();

  if (sum(playerCards) > 21) end(false, "플레이어 Bust");
};

standBtn.onclick = async () => {
  if (gameOver) return;

  hitBtn.disabled = true;
  standBtn.disabled = true;

  // 딜러 첫 카드 오픈
  await delay(400);
  const openCard = createCard(dealerCards[0]);
  openCard.classList.add("flip");
  dDiv.replaceChild(openCard, dDiv.children[0]);

  updateSums(true);

  // 딜러 카드 추가
  while (sum(dealerCards) < 17) {
    await delay(600);
    const c = draw();
    dealerCards.push(c);
    dDiv.appendChild(createCard(c));
    updateSums(true);
  }

  const p = sum(playerCards);
  const d = sum(dealerCards);

  if (d > 21 || p > d) end(true, "플레이어 승리");
  else if (p < d) end(false, "딜러 승리");
  else end(null, "무승부");
};

function end(win, msg) {
  gameOver = true;
  document.querySelectorAll(".betBtn").forEach(b => b.disabled = false);

  if (win === true) points += betPoint * 2;
  if (win === null) points += betPoint;

  logDiv.innerHTML += `
    <div>${msg} | 플레이어 ${sum(playerCards)} : 딜러 ${sum(dealerCards)}
    (${betPoint.toLocaleString()})</div>
  `;

  resultDiv.textContent = msg;
  updateSums(true);
}

document.querySelectorAll(".betBtn").forEach(btn => {
  btn.onclick = () => {
    if (!gameOver) return;
    betPoint = btn.dataset.bet === "all" ? points : +btn.dataset.bet;
    if (betPoint > 0 && betPoint <= points) startRound();
  };
});
