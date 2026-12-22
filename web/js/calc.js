// ═══ کلندی — ماشین حساب v0.7 ═══
// سه حالت: ساده، مهندسی و نمودارِ مهندسی — دو‌زبانه (fa/en).
// پارسر عبارت (shunting-yard): توابع، ثابت‌ها، فاکتوریل، درصد (پسوند ÷۱۰۰)،
// توان، ضربِ ضمنی (2x، 2sin(x)‎)، unary منفی، پرانتز.
// نمودار: canvas با پن/زوم (درگ، چرخ، پینچ)، trace نقطه‌ای، شبکهٔ تطبیقی.

import { L, getLang, D, faDigits, enDigits } from "./i18n.js";

const EN = (s) => enDigits(s);
const FA = (s) => faDigits(s);
const fmtNum = (n) => {
  if (isNaN(n)) return "—";
  if (!isFinite(n)) return "∞";
  if (Math.abs(n) >= 1e15 || (Math.abs(n) < 1e-9 && n !== 0)) return D(n.toExponential(6).replace(/e\+?(-?)(\d+)/, "×10^$1$2"));
  const r = Math.round(n * 1e10) / 1e10;
  return D(String(r));
};

/* ─── پارسر: عبارت → RPN ─── */

const FUNCS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  ln: Math.log, log: Math.log10, sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp,
};
const CONSTS = { pi: Math.PI, e: Math.E, tau: 2 * Math.PI };

function tokenize(src) {
  const toks = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === " " || c === "\t") { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      const v = parseFloat(src.slice(i, j));
      if (isNaN(v)) throw { code: "calcErrNumber" };
      toks.push({ t: "num", v });
      i = j;
      continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      let j = i;
      while (j < src.length && /[a-zA-Z0-9_]/.test(src[j])) j++;
      const w = src.slice(i, j).toLowerCase();
      if (w in FUNCS) toks.push({ t: "func", v: w });
      else if (w in CONSTS) toks.push({ t: "num", v: CONSTS[w], sym: w });
      else if (w === "x") toks.push({ t: "var" });
      else if (w === "ans") toks.push({ t: "ans" });
      else throw { code: "calcErrUnknown", vars: { v: w } };
      i = j;
      continue;
    }
    if ("+-*/^()!".includes(c)) { toks.push({ t: c }); i++; continue; }
    if (c === "%") { toks.push({ t: "pct" }); i++; continue; }
    throw { code: "calcErrChar", vars: { v: c } };
  }
  return toks;
}

// تبدیل به RPN؛ wrap: ضربِ ضمنی
function parseToRPN(toks) {
  const out = [], ops = [];
  const prec = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 4, u: 5 };
  const rightAssoc = { "^": true, u: true };
  let prevT = null; // نوعِ توکنِ قبلی: num/var/ans/')'/'!' → پسِ عملوند
  const afterOperand = () => prevT === "num" || prevT === "var" || prevT === "ans" || prevT === ")" || prevT === "!";
  for (const tk of toks) {
    if (tk.t === "num" || tk.t === "var" || tk.t === "ans" || tk.t === "pct") {
      if (tk.t === "pct") {
        if (!afterOperand()) throw { code: "calcErrPct" };
        out.push({ t: "pct" });
        prevT = "!";
        continue;
      }
      if (afterOperand()) ops.push({ t: "op", v: "*" });
      out.push(tk);
      prevT = tk.t;
    } else if (tk.t === "func") {
      if (afterOperand()) ops.push({ t: "op", v: "*" });
      ops.push(tk);
      prevT = "func";
    } else if (tk.t === "(") {
      if (afterOperand()) ops.push({ t: "op", v: "*" });
      ops.push(tk);
      prevT = "(";
    } else if (tk.t === ")") {
      while (ops.length && ops[ops.length - 1].t !== "(") out.push(ops.pop());
      if (!ops.length) throw { code: "calcErrParen" };
      ops.pop();
      if (ops.length && ops[ops.length - 1].t === "func") out.push(ops.pop());
      prevT = ")";
    } else if (tk.t === "!") {
      if (!afterOperand()) throw { code: "calcErrFact" };
      out.push({ t: "fact" });
      prevT = "!";
    } else { // عملگر + - * / ^
      const v = tk.v || tk.t; // توکنِ عملگر ممکن است v نداشته باشد
      const isUnary = v === "-" && !afterOperand();
      if (isUnary) ops.push({ t: "op", v: "u" });
      else {
        while (ops.length) {
          const top = ops[ops.length - 1];
          if (top.t === "(" || top.t === "func") break;
          const p1 = prec[v], p2 = prec[top.v];
          if (p2 > p1 || (p2 === p1 && !rightAssoc[v])) out.push(ops.pop());
          else break;
        }
        ops.push({ t: "op", v });
      }
      prevT = "op";
    }
  }
  while (ops.length) {
    const o = ops.pop();
    if (o.t === "(") throw { code: "calcErrParen" };
    out.push(o);
  }
  return out;
}

function evalRPN(rpn, { x = 0, ans = 0, deg = true } = {}) {
  const st = [];
  const rad = (v) => (deg ? (v * Math.PI) / 180 : v);
  const fact = (n) => {
    if (n < 0 || Math.floor(n) !== n || n > 170) return NaN;
    let r = 1;
    for (let k = 2; k <= n; k++) r *= k;
    return r;
  };
  for (const tk of rpn) {
    if (tk.t === "num") st.push(tk.v);
    else if (tk.t === "var") st.push(x);
    else if (tk.t === "ans") st.push(ans);
    else if (tk.t === "pct") {
      const a = st.pop();
      if (a === undefined) throw { code: "calcErrIncomplete" };
      st.push(a / 100);
    } else if (tk.t === "fact") {
      const a = st.pop();
      if (a === undefined) throw { code: "calcErrIncomplete" };
      st.push(fact(a));
    } else if (tk.t === "func") {
      const a = st.pop();
      if (a === undefined) throw { code: "calcErrIncomplete" };
      const v = ["sin", "cos", "tan"].includes(tk.v) ? rad(a) : a;
      st.push(FUNCS[tk.v](v));
    } else {
      if (tk.v === "u") {
        const a = st.pop();
        if (a === undefined) throw { code: "calcErrIncomplete" };
        st.push(-a);
        continue;
      }
      const b = st.pop(), a = st.pop();
      if (a === undefined || b === undefined) throw { code: "calcErrIncomplete" };
      if (tk.v === "+") st.push(a + b);
      else if (tk.v === "-") st.push(a - b);
      else if (tk.v === "*") st.push(a * b);
      else if (tk.v === "/") st.push(a / b);
      else if (tk.v === "^") st.push(Math.pow(a, b));
    }
  }
  if (st.length !== 1) throw { code: "calcErrIncomplete" };
  return st[0];
}

export function evalExpr(src, opts = {}) {
  return evalRPN(parseToRPN(tokenize(src)), opts);
}

/* ─── رابط ─── */

const errText = (e) => (e && e.code ? L(e.code, e.vars) : String((e && e.message) || e));

export function initCalc() {
  const root = document.getElementById("tab-calc");
  if (!root) return;
  let mode = "simple";
  let expr = "";
  let ans = 0;
  let deg = true;
  const HKEY = "calendi.calcHistory";
  let history = [];
  try { history = JSON.parse(localStorage.getItem(HKEY) || "[]"); } catch {}
  const el = (id) => document.getElementById(id);
  const key = (d) => (getLang() === "fa" ? FA(d) : d);

  function render() {
    document.getElementById("calcTitle").textContent = L("calcTitle");
    const modes = [["simple", L("calcModeSimple"), "🧮"], ["sci", L("calcModeSci"), "🔬"], ["graph", L("calcModeGraph"), "📈"]];
    el("calcModes").innerHTML = modes.map(([k, lbl, ic]) =>
      `<button class="calc-mode${mode === k ? " on" : ""}" data-mode="${k}">${ic} ${lbl}</button>`).join("");
    el("calcKeypad").style.display = mode === "graph" ? "none" : "";
    el("calcDisplay").style.display = mode === "graph" ? "none" : "";
    el("calcGraph").style.display = mode === "graph" ? "" : "none";
    if (mode === "graph") renderGraphPanel();
    else renderKeypad();
    updateDisplay();
  }

  function renderKeypad() {
    const simple = [
      ["C", "fn danger", "C"], ["⌫", "fn danger", "⌫"], ["%", "op", "%"], ["÷", "op", "/"],
      [key("7"), "", "7"], [key("8"), "", "8"], [key("9"), "", "9"], ["×", "op", "*"],
      [key("4"), "", "4"], [key("5"), "", "5"], [key("6"), "", "6"], ["−", "op", "-"],
      [key("1"), "", "1"], [key("2"), "", "2"], [key("3"), "", "3"], ["+", "op", "+"],
      ["±", "fn", "±"], [key("0"), "", "0"], [".", "", "."], ["=", "eq", "="],
    ];
    const sci = [
      [deg ? L("calcDegShort") : L("calcRadShort"), "fn w2", "angle"], ["(", "fn", "("], [")", "fn", ")"], ["C", "fn danger", "C"], ["⌫", "fn danger", "⌫"], ["÷", "op", "/"],
      ["x!", "fn", "!"], ["x²", "fn", "^2"], ["xʸ", "fn", "^"], [key("7"), "", "7"], [key("8"), "", "8"], [key("9"), "", "9"], ["×", "op", "*"],
      ["π", "fn", "pi"], ["e", "fn", "e"], ["√", "fn", "sqrt("], [key("4"), "", "4"], [key("5"), "", "5"], [key("6"), "", "6"], ["−", "op", "-"],
      ["sin", "fn", "sin("], ["cos", "fn", "cos("], ["tan", "fn", "tan("], [key("1"), "", "1"], [key("2"), "", "2"], [key("3"), "", "3"], ["+", "op", "+"],
      ["ln", "fn", "ln("], ["log", "fn", "log("], ["1/x", "fn", "^-1"], ["±", "fn", "±"], [key("0"), "", "0"], [".", "", "."], ["=", "eq w2", "="],
    ];
    const keys = mode === "sci" ? sci : simple;
    el("calcKeypad").innerHTML = `<div class="calc-keys ${mode === "sci" ? "sci" : "simple"}">` +
      keys.map(([lbl, cls, act]) => `<button class="c ${cls}" data-act="${act}" data-lbl="${lbl}">${lbl}</button>`).join("") + `</div>`;
    updateDisplay();
  }

  function updateDisplay(result, err) {
    const ex = el("calcExpr");
    if (ex) ex.textContent = expr ? D(expr).replace(/\*/g, "×").replace(/-/g, "−") : (getLang() === "fa" ? "۰" : "0");
    const r = el("calcResult");
    if (r) {
      if (err) { r.textContent = "⚠ " + err; r.className = "calc-result err"; }
      else if (result !== undefined && !expr.includes("=")) { r.textContent = "= " + fmtNum(result); r.className = "calc-result"; }
      else { r.textContent = " "; r.className = "calc-result"; }
    }
    const h = el("calcHistory");
    if (h) {
      h.innerHTML = history.slice(0, 12).map((it, i) =>
        `<button class="calc-hist" data-hi="${i}" title="${L("calcHistTitle")}"><span>${D(it.e).replace(/\*/g, "×")}</span><b>${fmtNum(it.r)}</b></button>`).join("");
      h.style.display = history.length ? "" : "none";
    }
    const dg = el("calcDeg");
    if (dg) { dg.style.display = mode === "sci" ? "" : "none"; dg.textContent = L(deg ? "calcAngleDeg" : "calcAngleRad"); }
  }

  function press(act) {
    try {
      if (act === "=") {
        if (!expr.trim()) return;
        const r = evalExpr(expr, { ans, deg });
        if (isNaN(r)) throw { code: "calcErrNaN" };
        history.unshift({ e: expr, r: isNaN(r) ? 0 : r });
        try { localStorage.setItem(HKEY, JSON.stringify(history.slice(0, 30))); } catch {}
        ans = r;
        updateDisplay(r);
        return;
      }
      if (act === "C") expr = "";
      else if (act === "⌫") expr = expr.slice(0, -1);
      else if (act === "angle") { deg = !deg; }
      else if (act === "±") expr += "-";
      else expr += act;
      try { updateDisplay(evalExpr(expr, { ans, deg })); }
      catch { updateDisplay(); }
    } catch (e) {
      updateDisplay(undefined, errText(e));
    }
  }

  root.addEventListener("click", (e) => {
    const m = e.target.closest("[data-mode]");
    if (m) { mode = m.dataset.mode; render(); return; }
    const hb = e.target.closest("[data-hi]");
    if (hb) { expr = history[+hb.dataset.hi].e; updateDisplay(); return; }
    const b = e.target.closest(".calc-keys button");
    if (b) { press(b.dataset.act); return; }
    if (e.target.closest("#calcDeg")) { deg = !deg; updateDisplay(); }
  });

  root.addEventListener("keydown", (e) => {
    if (mode === "graph") return;
    if (e.key === "Enter") { press("="); e.preventDefault(); }
    else if (e.key === "Backspace") { press("⌫"); e.preventDefault(); }
    else if (e.key === "Escape") { press("C"); e.preventDefault(); }
    else if (/^[0-9.+\-*/^()%!]$/.test(e.key)) {
      expr += e.key;
      try { updateDisplay(evalExpr(expr, { ans, deg })); } catch { updateDisplay(); }
      e.preventDefault();
    }
  });

  /* ─── نمودار مهندسی ─── */
  const G = { xMin: -10, xMax: 10, yMin: -6, yMax: 6, funcs: ["sin(x)", "", ""], on: [true, false, false] };
  let canvas = null, ctx = null, drag = null, pinch = null, trace = null;

  function renderGraphPanel() {
    const gp = el("calcGraph");
    gp.innerHTML = `
      <div class="gr-inputs">
        ${[0, 1, 2].map((i) => `
          <div class="gr-in g${i}">
            <span class="gr-dot${G.on[i] ? "" : " off"}" data-tg="${i}" title="روشن/خاموش"></span>
            <input type="text" data-fi="${i}" value="${G.funcs[i]}" placeholder="${L("calcGraphPlaceholder", { v: D(i + 1) })}" spellcheck="false" autocomplete="off" />
          </div>`).join("")}
        <div class="gr-ctrl">
          <button id="grZoomIn" class="ghost-btn" title="${L("calcGraphZoomIn")}">＋</button>
          <button id="grZoomOut" class="ghost-btn" title="${L("calcGraphZoomOut")}">－</button>
          <button id="grReset" class="ghost-btn">${L("calcGraphReset")}</button>
          <span id="grRange" class="gr-range"></span>
        </div>
        <div class="gr-presets">
          ${["sin(x)", "x^2", "1/x", "sqrt(x)", "x^3-3x", "ln(x)", "sin(x)/x", "2sin(x)+cos(2x)"].map((f) => `<button class="gr-pre" data-pre="${f}">${D(f)}</button>`).join("")}
        </div>
      </div>
      <div class="gr-canvas-wrap"><canvas id="grCanvas"></canvas><div id="grTrace" class="gr-trace"></div></div>
      <p class="gr-help">${L("calcGraphHelp")}</p>`;
    gp.querySelectorAll("[data-fi]").forEach((inp) => {
      inp.addEventListener("input", () => { G.funcs[+inp.dataset.fi] = EN(inp.value); draw(); });
    });
    gp.querySelectorAll("[data-tg]").forEach((d) => {
      d.addEventListener("click", () => {
        const i = +d.dataset.tg;
        G.on[i] = !G.on[i];
        d.classList.toggle("off", !G.on[i]);
        draw();
      });
    });
    gp.querySelectorAll("[data-pre]").forEach((b) => {
      b.addEventListener("click", () => {
        G.funcs[0] = b.dataset.pre;
        G.on[0] = true;
        gp.querySelector("[data-fi='0']").value = b.dataset.pre;
        draw();
      });
    });
    gp.querySelector("#grZoomIn").onclick = () => zoom(0.8);
    gp.querySelector("#grZoomOut").onclick = () => zoom(1.25);
    gp.querySelector("#grReset").onclick = () => { G.xMin = -10; G.xMax = 10; G.yMin = -6; G.yMax = 6; draw(); };
    canvas = gp.querySelector("#grCanvas");
    ctx = canvas.getContext("2d");
    bindCanvas();
    draw();
  }

  function bindCanvas() {
    canvas.addEventListener("pointerdown", (e) => {
      if (pinch) return;
      drag = { x: e.clientX, y: e.clientY, xMin: G.xMin, xMax: G.xMax, yMin: G.yMin, yMax: G.yMax };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      if (drag) {
        const dx = ((e.clientX - drag.x) / r.width) * (drag.xMax - drag.xMin);
        const dy = ((e.clientY - drag.y) / r.height) * (drag.yMax - drag.yMin);
        G.xMin = drag.xMin - dx; G.xMax = drag.xMax - dx;
        G.yMin = drag.yMin + dy; G.yMax = drag.yMax + dy;
        draw();
      } else {
        trace = {
          x: G.xMin + ((e.clientX - r.left) / r.width) * (G.xMax - G.xMin),
        };
        draw();
      }
    });
    canvas.addEventListener("pointerup", () => { drag = null; });
    canvas.addEventListener("pointerleave", () => { if (!drag) { trace = null; draw(); } });
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      const cx = G.xMin + ((e.clientX - r.left) / r.width) * (G.xMax - G.xMin);
      const cy = G.yMax - ((e.clientY - r.top) / r.height) * (G.yMax - G.yMin);
      zoom(e.deltaY < 0 ? 0.85 : 1.18, { x: cx, y: cy });
    }, { passive: false });
    canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) {
        drag = null;
        pinch = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), xMin: G.xMin, xMax: G.xMax, yMin: G.yMin, yMax: G.yMax };
      }
    }, { passive: true });
    canvas.addEventListener("touchmove", (e) => {
      if (pinch && e.touches.length === 2) {
        e.preventDefault();
        const k = pinch.d / Math.max(20, Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY));
        const cx = (pinch.xMin + pinch.xMax) / 2, cy = (pinch.yMin + pinch.yMax) / 2;
        G.xMin = cx + (pinch.xMin - cx) * k; G.xMax = cx + (pinch.xMax - cx) * k;
        G.yMin = cy + (pinch.yMin - cy) * k; G.yMax = cy + (pinch.yMax - cy) * k;
        draw();
      }
    }, { passive: false });
    canvas.addEventListener("touchend", () => { pinch = null; });
    window.addEventListener("resize", draw);
  }

  function zoom(k, center) {
    const cx = center ? center.x : (G.xMin + G.xMax) / 2;
    const cy = center ? center.y : (G.yMin + G.yMax) / 2;
    G.xMin = cx + (G.xMin - cx) * k; G.xMax = cx + (G.xMax - cx) * k;
    G.yMin = cy + (G.yMin - cy) * k; G.yMax = cy + (G.yMax - cy) * k;
    draw();
  }

  function niceStep(range) {
    const raw = range / 8;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    for (const m of [1, 2, 5, 10]) if (raw <= m * mag) return m * mag;
    return 10 * mag;
  }
  const fmtAxis = (v) => {
    const a = Math.abs(v);
    if (a === 0) return D(0);
    if (a >= 10000 || a < 0.01) return D(v.toExponential(0).replace("+", ""));
    return D(+v.toFixed(4));
  };

  function draw() {
    if (!ctx || !canvas) return;
    const wrap = canvas.parentElement;
    const dpr = window.devicePixelRatio || 1;
    const W = wrap.clientWidth, H = Math.max(260, Math.min(460, Math.round(W * 0.7)));
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const dark = document.documentElement.dataset.theme === "dark";
    const bg = dark ? "#171b26" : "#fdfcf7";
    const grid = dark ? "#252b39" : "#ece6d4";
    const axis = dark ? "#8a93a8" : "#5a5344";
    const txt = dark ? "#9aa3b8" : "#6a6252";
    const colors = ["#e05c5c", "#3aa898", "#b8862c"];
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const X = (x) => ((x - G.xMin) / (G.xMax - G.xMin)) * W;
    const Y = (y) => H - ((y - G.yMin) / (G.yMax - G.yMin)) * H;
    const sx = niceStep(G.xMax - G.xMin), sy = niceStep(G.yMax - G.yMin);
    ctx.lineWidth = 1;
    ctx.font = "10px Shabnam, monospace";
    ctx.fillStyle = txt;
    ctx.textAlign = "center";
    for (let x = Math.ceil(G.xMin / sx) * sx; x <= G.xMax; x += sx) {
      const px = X(x);
      ctx.strokeStyle = Math.abs(x) < sx / 4 ? axis : grid;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
      if (Math.abs(x) >= sx / 4) ctx.fillText(fmtAxis(x), px, H - 4);
    }
    ctx.textAlign = "start";
    for (let y = Math.ceil(G.yMin / sy) * sy; y <= G.yMax; y += sy) {
      const py = Y(y);
      ctx.strokeStyle = Math.abs(y) < sy / 4 ? axis : grid;
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke();
      if (Math.abs(y) >= sy / 4) ctx.fillText(fmtAxis(y), 4, py - 3);
    }
    // کامپایل یک‌بارهٔ توابع فعال
    const active = [];
    G.funcs.forEach((f, i) => {
      if (f.trim() && G.on[i]) {
        try { active.push({ i, rpn: parseToRPN(tokenize(EN(f))) }); } catch {}
      }
    });
    const step = (G.xMax - G.xMin) / W;
    for (const { i, rpn } of active) {
      ctx.strokeStyle = colors[i];
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      let pen = false, lastPy = null;
      for (let px = 0; px <= W; px++) {
        const x = G.xMin + px * step;
        let y;
        try { y = evalRPN(rpn, { x, ans: 0, deg }); }
        catch { y = NaN; }
        if (typeof y !== "number" || !isFinite(y)) { pen = false; lastPy = null; continue; }
        const py = Y(y);
        if (py < -2 * H || py > 3 * H || (lastPy !== null && Math.abs(py - lastPy) > H)) {
          pen = false; lastPy = py; continue;
        }
        if (!pen) { ctx.moveTo(px, py); pen = true; } else ctx.lineTo(px, py);
        lastPy = py;
      }
      ctx.stroke();
    }
    // خطِ trace
    const tr = document.getElementById("grTrace");
    if (trace && !drag && active.length) {
      const px = X(trace.x);
      ctx.strokeStyle = dark ? "#454e63" : "#c9c2ab";
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
      ctx.setLineDash([]);
      let label = "x = " + fmtNum(trace.x);
      for (const { i, rpn } of active) {
        try {
          const y = evalRPN(rpn, { x: trace.x, ans: 0, deg });
          if (isFinite(y)) {
            ctx.fillStyle = colors[i];
            ctx.beginPath(); ctx.arc(px, Y(y), 4.5, 0, 7); ctx.fill();
            label += ` · f${D(i + 1)} = ${fmtNum(y)}`;
            break;
          }
        } catch {}
      }
      if (tr) { tr.textContent = label; tr.style.display = ""; }
    } else if (tr) tr.style.display = "none";
    const rg = document.getElementById("grRange");
    if (rg) rg.textContent = `x ∈ [${fmtNum(+G.xMin.toFixed(2))} , ${fmtNum(+G.xMax.toFixed(2))}] · y ∈ [${fmtNum(+G.yMin.toFixed(2))} , ${fmtNum(+G.yMax.toFixed(2))}]`;
  }

  render();
  root.tabIndex = 0;
  document.addEventListener("calendi:lang", () => render());
}
