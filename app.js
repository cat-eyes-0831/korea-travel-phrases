const phrases = Array.isArray(window.PHRASES) ? window.PHRASES : [];
const searchInput = document.getElementById("search");
const list = document.getElementById("phrase-list");
const count = document.getElementById("result-count");
const categoryList = document.getElementById("category-list");
const favToggle = document.getElementById("favorites-toggle");
let activeCategory = "すべて";
let favoritesOnly = false;
let favorites = new Set(JSON.parse(localStorage.getItem("koreanPhraseFavorites") || "[]"));

function saveFavorites(){ localStorage.setItem("koreanPhraseFavorites", JSON.stringify([...favorites])); }
function categories(){ return ["すべて", ...new Set(phrases.map(p => p.category).filter(Boolean))]; }
function renderCategories(){
  categoryList.innerHTML = "";
  categories().forEach(category => {
    const button = document.createElement("button");
    button.className = "chip" + (activeCategory === category ? " active" : "");
    button.textContent = category;
    button.addEventListener("click", () => { activeCategory = category; renderCategories(); renderPhrases(); });
    categoryList.appendChild(button);
  });
}
function speak(phrase){
  if (phrase.audio) {
    const audio = new Audio(phrase.audio);
    audio.play().catch(() => alert("音声を再生できませんでした。もう一度お試しください。"));
    return;
  }
  if (!("speechSynthesis" in window)) { alert("このブラウザは音声読み上げに対応していません。"); return; }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(phrase.ko);
  utterance.lang = "ko-KR";
  utterance.rate = 0.88;
  const koreanVoice = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith("ko"));
  if (koreanVoice) utterance.voice = koreanVoice;
  speechSynthesis.speak(utterance);
}
function makeCard(p){
  const card = document.createElement("article"); card.className = "phrase-card";
  const top = document.createElement("div"); top.className = "card-top";
  const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = p.category || "その他";
  const fav = document.createElement("button"); fav.className = "fav-btn" + (favorites.has(p.id) ? " selected" : "");
  fav.type = "button"; fav.textContent = favorites.has(p.id) ? "♥" : "♡"; fav.setAttribute("aria-label","お気に入り");
  fav.addEventListener("click", () => { favorites.has(p.id) ? favorites.delete(p.id) : favorites.add(p.id); saveFavorites(); renderPhrases(); });
  top.append(tag, fav);
  const jp = document.createElement("p");
jp.className = "jp";
jp.textContent = p.ja;

card.append(top, jp);

// カタカナの読み方
if (p.reading) {
  const reading = document.createElement("p");
  reading.className = "pronunciation";
  reading.textContent = "読み方：" + p.reading;
  card.append(reading);
}

// 韓国語と音声ボタン
const row = document.createElement("div");
row.className = "kr-row";

const ko = document.createElement("p");
ko.className = "kr";
ko.lang = "ko";
ko.textContent = p.ko;

const play = document.createElement("button");
play.className = "speak";
play.type = "button";
play.textContent = "▶";
play.setAttribute("aria-label", "韓国語の音声を再生");
play.addEventListener("click", () => speak(p));

row.append(ko, play);
card.append(row);
  return card;
}
function renderPhrases(){
  const q = searchInput.value.trim().toLowerCase();
  const filtered = phrases.filter(p => {
    const matchesText = [p.ja,p.ko,p.reading].filter(Boolean).join(" ").toLowerCase().includes(q);
    return matchesText && (activeCategory === "すべて" || p.category === activeCategory) && (!favoritesOnly || favorites.has(p.id));
  });
  list.innerHTML = "";
  count.textContent = `${filtered.length}件のフレーズ`;
  if(!filtered.length){
    const empty=document.createElement("div");empty.className="empty-state";
    const icon=document.createElement("div");icon.className="empty-icon";icon.textContent="✈";
    const heading=document.createElement("h2");heading.textContent=phrases.length ? "該当するフレーズがありません" : "フレーズを追加していきましょう！";
    const desc=document.createElement("p");desc.textContent=phrases.length ? "検索語やカテゴリーを変えてみてください。" : "ここに日本語・韓国語・音声のセットが表示されます。使いたい言葉を教えてもらえれば、順番に登録していきます。";
    empty.append(icon,heading,desc);list.append(empty);return;
  }
  filtered.forEach(p => list.append(makeCard(p)));
}
searchInput.addEventListener("input", renderPhrases);
document.getElementById("clear-search").addEventListener("click",()=>{searchInput.value="";renderPhrases();searchInput.focus();});
favToggle.addEventListener("click",()=>{favoritesOnly=!favoritesOnly;favToggle.classList.toggle("active",favoritesOnly);favToggle.setAttribute("aria-pressed",String(favoritesOnly));renderPhrases();});
renderCategories();renderPhrases();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(console.error));
}
