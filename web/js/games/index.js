// ═══ کلندی — منوی بازی‌ها v0.5 ═══
// هفت بازیِ محلی و آفلاین: شطرنج، نرد، حکم، دومینو، دوز، منچ و مار و پله.

import { clearBoard } from "./ui.js";
import { startLudo } from "./ludo.js";
import { startSNL } from "./snl.js";
import { startTTT } from "./tictactoe.js";
import { startChess } from "./chess.js";
import { startBackgammon } from "./backgammon.js";
import { startHokm } from "./hokm.js";
import { startDomino } from "./domino.js";

const TITLES = {
  chess: "شطرنج — شما سپید هستید",
  backgammon: "تخته نرد — شما سفید هستید",
  hokm: "حکم — تیمِ شما: شما + شریکِ شمال",
  domino: "دومینو — شما در برابر کامپیوتر",
  tictactoe: "دوز — شما ⨯ هستید",
  ludo: "منچ چهارنفره — شما قرمز هستید",
  snl: "مار و پله — شما قرمز هستید",
};

const GAMES = { chess: startChess, backgammon: startBackgammon, hokm: startHokm, domino: startDomino, tictactoe: startTTT, ludo: startLudo, snl: startSNL };

let cleanup = null;

function openGame(which) {
  const dlg = document.getElementById("gameDlg");
  const status = document.getElementById("gameStatus");
  const board = document.getElementById("gameBoard");
  const controls = document.getElementById("gameControls");
  const legend = document.getElementById("gameLegend");
  document.getElementById("gameTitle").textContent = TITLES[which] || "بازی";
  dlg.dataset.game = which;
  if (cleanup) cleanup();
  clearBoard(board);
  status.textContent = "آماده‌سازی…";
  controls.innerHTML = "";
  legend.innerHTML = "";
  dlg.showModal();
  requestAnimationFrame(() => {
    cleanup = GAMES[which]({ status, board, controls, legend });
  });
}

export function initGames() {
  const dlg = document.getElementById("gameDlg");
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
