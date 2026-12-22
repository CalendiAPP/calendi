// ═══ کلندی — ابزار مشترک بازی‌ها v0.7 ═══
// دو‌زبانه: همهٔ پیام‌ها با L() و همهٔ اعداد با D() قالب‌بندی می‌شوند.

import { L, D } from "../i18n.js";

/** عدد با ارقامِ زبانِ جاری */
export const faNum = (n) => D(n);

/** تاسِ نقطه‌ای (SVG-مانند با CSS grid) */
export function dieHTML(v, extra = "") {
  const dots = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const cells = Array.from({ length: 9 }, (_, i) =>
    `<i class="${dots[v] && dots[v].includes(i + 1) ? "d on" : "d"}"></i>`).join("");
  return `<span class="die ${extra}"><b>${cells}</b></span>`;
}

/** تاس با انیمیشنِ غلتیدن */
export function dieHTMLRoll(v, extra = "") {
  return `<span class="die rolling ${extra}" data-v="${v}"><b>${dieDots(v)}</b></span>`;
}
function dieDots(v) {
  const dots = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  return Array.from({ length: 9 }, (_, i) =>
    `<i class="${dots[v] && dots[v].includes(i + 1) ? "d on" : "d"}"></i>`).join("");
}

export function rollDie() {
  return 1 + Math.floor(Math.random() * 6);
}

/**
 * لژوند بازیکن‌ها: مشخص می‌کند کدام مهرهٔ کاربر است و کدام هوش مصنوعی.
 * players: [{ name, cls (p0..p4), me: bool, turn: bool }]
 */
export function renderLegend(el, players) {
  if (!el) return;
  el.innerHTML = players.map((p) =>
    `<span class="pl-chip ${p.cls} ${p.me ? "me" : ""} ${p.turn ? "turn" : ""}">
      <i class="pl-dot"></i>${p.me ? "★ " : "🤖 "}${p.name}
    </span>`
  ).join("");
}

export function clearBoard(board) {
  board.className = "game-board";
  board.innerHTML = "";
}

export function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/** نمایش پیام وضعیت + امتیاز در نوارِ وضعیت */
export function statusLine(msg, extra = "") {
  return `<span class="gs-msg">${msg}</span>${extra}`;
}
