// ═══ کلندی — منوی بازی‌ها v0.7 ═══
// هفت بازیِ محلی و آفلاین: شطرنج، نرد، حکم، دومینو، دوز، منچ و مار و پله.
// دو‌زبانه — عنوان و رشته‌ها با i18n.

import { clearBoard } from "./ui.js";
import { L } from "../i18n.js";
import { startLudo } from "./ludo.js";
import { startSNL } from "./snl.js";
import { startTTT } from "./tictactoe.js";
import { startChess } from "./chess.js";
import { startBackgammon } from "./backgammon.js";
import { startHokm } from "./hokm.js";
import { startDomino } from "./domino.js";

const TITLES = {
  chess: () => L("gChessTitle"),
  backgammon: () => L("gBgTitle"),
  hokm: () => L("gHkTitle"),
  domino: () => L("gDmTitle"),
  tictactoe: () => L("gTtTitle"),
  ludo: () => L("gLuTitle"),
  snl: () => L("gSnTitle"),
};

const GAMES = { chess: startChess, backgammon: startBackgammon, hokm: startHokm, domino: startDomino, tictactoe: startTTT, ludo: startLudo, snl: startSNL };

let cleanup = null;

function openGame(which) {
  const dlg = document.getElementById("gameDlg");
  const status = document.getElementById("gameStatus");
  const board = document.getElementById("gameBoard");
  const controls = document.getElementById("gameControls");
  const legend = document.getElementById("gameLegend");
  document.getElementById("gameTitle").textContent = TITLES[which] ? TITLES[which]() : L("gGamesTitle");
  document.getElementById("gameRestart").textContent = L("gRestart");
  dlg.dataset.game = which;
  if (cleanup) cleanup();
  clearBoard(board);
  status.textContent = "…";
  controls.innerHTML = "";
  legend.innerHTML = "";
  dlg.showModal();
  requestAnimationFrame(() => {
    cleanup = GAMES[which]({ status, board, controls, legend });
  });
}

/** بازنمایی کارت‌های بازی با زبانِ جاری */
function renderGameCards() {
  const cards = [
    ["chess", "gChessName", "gChessDesc", "chesscard.jpg"],
    ["backgammon", "gBackgammonName", "gBackgammonDesc", "bgcard.jpg"],
    ["hokm", "gHokmName", "gHokmDesc", "hokmcard.jpg"],
    ["domino", "gDominoName", "gDominoDesc", "dominocard.jpg"],
    ["tictactoe", "gTttName", "gTttDesc", "tttcard.jpg"],
    ["ludo", "gLudoName", "gLudoDesc", "ludocard.jpg"],
    ["snl", "gSnlName", "gSnlDesc", "snlcard.jpg"],
  ];
  document.getElementById("gamesTitle").textContent = L("gGamesTitle");
  document.querySelectorAll(".game-card").forEach((el) => el.remove());
  const grid = document.querySelector(".games-grid");
  for (const [k, name, desc, img] of cards) {
    const b = document.createElement("button");
    b.className = "game-card";
    b.dataset.game = k;
    b.innerHTML = `
      <img src="img/games/${img}" alt="" loading="lazy" width="300" height="170" />
      <div class="game-card-body">
        <h3>${L(name)}</h3>
        <p>${L(desc)}</p>
      </div>
      <span class="game-play">${L("gPlay")}</span>`;
    grid.appendChild(b);
  }
}

export function initGames() {
  const dlg = document.getElementById("gameDlg");
  renderGameCards();
  document.addEventListener("calendi:lang", renderGameCards);
  document.getElementById("gamesSection").addEventListener("click", (e) => {
    const card = e.target.closest("[data-game]");
    if (card) openGame(card.dataset.game);
  });
  document.getElementById("gameClose").addEventListener("click", () => dlg.close());
  document.getElementById("gameRestart").addEventListener("click", () => {
    const which = dlg.dataset.game;
    if (which) openGame(which);
  });
  dlg.addEventListener("close", () => { if (cleanup) cleanup(); cleanup = null; });
}
