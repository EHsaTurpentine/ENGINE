(function () {
"use strict";
var FONT = ("0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 " +
  "2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 " +
  "1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 " +
  "0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 " +
  "7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E " +
  "7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43").split(" ").map(function (h) {
  var a = []; for (var i = 0; i < 10; i += 2) a.push(parseInt(h.substr(i, 2), 16)); return a; });
var COLS = 64, ROWS = 24, CW = 12, CH = 24, cv = document.getElementById("c"), ctx = cv.getContext("2d");
var BG = "#2ee04a", FG = "#0a2a10", inp = document.getElementById("inp");
var lines = [""], queue = "", typing = false, waiting = false, prompt = "", resolver = null, kind = "cmd", scroll = 0, cursorOn = true, sfx = null, ac = null;

function wrap(s) {
  if (s.length <= COLS) return [s];
  var out = [], rest = s;
  while (rest.length > COLS) {
    var cut = rest.lastIndexOf(" ", COLS); if (cut <= 0) cut = COLS;
    out.push(rest.slice(0, cut)); rest = rest.slice(cut).replace(/^ /, "");
  }
  out.push(rest); return out;
}
function pushText(t) { queue += t.replace(/\t/g, "        ").replace(/(?<=[^\n]{50})\n(?=\S)/g, " ").toUpperCase(); typing = true; }
function pump() {
  var n = 14;
  while (n-- && queue.length) {
    var i = queue.indexOf("\n"), chunk;
    if (i === 0) { lines.push(""); queue = queue.slice(1); continue; }
    chunk = i < 0 ? queue : queue.slice(0, i);
    // append up to n chars of the current line, wrapping when needed
    var take = Math.min(chunk.length, 3), piece = chunk.slice(0, take);
    queue = queue.slice(take); n -= 2;
    var cur = lines[lines.length - 1] + piece;
    if (cur.length > COLS) { var w = wrap(cur); lines[lines.length - 1] = w[0]; for (var k = 1; k < w.length; k++) lines.push(w[k]); }
    else lines[lines.length - 1] = cur;
    if (sfx && piece.trim()) sfx();
  }
  if (!queue.length) { typing = false; if (resolver && !waiting) { waiting = true; } }
  if (lines.length > 1500) lines.splice(0, lines.length - 1500);
}
function glyph(ch, cx, cy) {
  var code = ch.charCodeAt(0); if (code < 32 || code > 90) code = 63; var gl = FONT[code - 32]; ctx.fillStyle = FG;
  for (var col = 0; col < 5; col++) for (var r = 0; r < 7; r++) if ((gl[col] >> r) & 1) ctx.fillRect(cx + 2 + col * 2, cy + 5 + r * 2, 2, 2);
}
function draw() {
  ctx.fillStyle = BG; ctx.fillRect(0, 0, cv.width, cv.height);
  var all = lines.slice(), inputRow = -1;
  if (waiting && !typing) {
    var txt = (prompt + inp.value.toUpperCase());
    var last = all[all.length - 1] || "";
    // the prompt follows the last (usually empty) line
    var w = wrap(last + txt); all.splice(all.length - 1, 1); w.forEach(function (l) { all.push(l); }); inputRow = all.length - 1;
    if (w[w.length - 1].length >= COLS) all.push("");
  }
  var maxScroll = Math.max(0, all.length - ROWS); if (scroll > maxScroll) scroll = maxScroll;
  var start = Math.max(0, all.length - ROWS - scroll);
  for (var r = 0; r < ROWS && start + r < all.length; r++) { var s = all[start + r]; for (var c = 0; c < s.length; c++) glyph(s[c], c * CW, r * CH); }
  if (waiting && !typing && scroll === 0 && cursorOn) {
    var li = all.length - 1 - start, lc = (all[all.length - 1] || "").length; if (li < ROWS) { ctx.fillStyle = FG; ctx.fillRect(lc * CW + 1, li * CH + 3, CW - 3, CH - 6); }
  }
  if (scroll > 0) { ctx.fillStyle = FG; ctx.fillRect(cv.width - 60, 0, 60, 18); ctx.fillStyle = BG; ctx.font = "bold 11px monospace"; ctx.fillText("SCROLLED", cv.width - 56, 13); }
}
setInterval(function () { cursorOn = !cursorOn; }, 450);

function audio() { if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); sfx = function () { try { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = "square"; o.frequency.value = 1500 + Math.random() * 300; g.gain.setValueAtTime(.03, t); g.gain.exponentialRampToValueAtTime(.0001, t + .03); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .04); } catch (e) {} }; } catch (e) {} }

/* ---------------- io for the engine ---------------- */
var SAVEKEY = "engines80.colossal.save.";
var io = {
  write: function (s) { pushText(s); },
  readLine: function (p, k) {
    return new Promise(function (res) { prompt = p; kind = k; resolver = res; waiting = !queue.length; inp.value = ""; scroll = 0; inp.focus(); });
  },
  saveGame: function (name, obj) { try { localStorage.setItem(SAVEKEY + name, JSON.stringify(obj)); return true; } catch (e) { return false; } },
  loadGame: function (name) { try { var v = localStorage.getItem(SAVEKEY + name); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
};
function submit() {
  audio();
  if (typing) { // show everything at once
    var rest = queue; queue = ""; var parts = rest.split("\n");
    parts.forEach(function (p, i) { if (i > 0) lines.push(""); var cur = lines[lines.length - 1] + p; var w = wrap(cur); lines[lines.length - 1] = w[0]; for (var k = 1; k < w.length; k++) lines.push(w[k]); });
    typing = false; waiting = !!resolver; return;
  }
  if (!resolver || !waiting) return;
  var text = inp.value.replace(/\s+$/, ""); inp.value = "";
  var r = resolver; resolver = null; waiting = false;
  var show = (kind === "file" ? "" : prompt) + text.toUpperCase();
  var last = lines.pop(); var w = wrap(last + show); w.forEach(function (l) { lines.push(l); }); lines.push("");
  r(text);
}
function start() {
  lines = [""]; queue = ""; typing = false; waiting = false; resolver = null; scroll = 0;
  pushText("COLOSSAL CAVE ADVENTURE\nAFTER W. CROWTHER AND D. WOODS\nOPEN ADVENTURE 1.22, E. S. RAYMOND ET AL.\nENGINES-80 TAPE 004\n");
  var game = Advent.createAdventure(io, {});
  game.run().then(function () { end(); }, function (e) { if (e && e.name === "GameExit") end(); else { pushText("\nINTERNAL ERROR: " + e + "\n"); end(); } });
}
function end() {
  pushText("\n\nGAME OVER. PRESS ENTER TO PLAY AGAIN.\n");
  io.readLine("", "cmd").then(function () { start(); });
}

inp.addEventListener("keydown", function (e) {
  audio();
  if (e.key === "Enter") { e.preventDefault(); submit(); }
  else if (e.key === "PageUp") { e.preventDefault(); scroll += ROWS - 2; }
  else if (e.key === "PageDown") { e.preventDefault(); scroll = Math.max(0, scroll - (ROWS - 2)); }
});
cv.addEventListener("wheel", function (e) { e.preventDefault(); scroll = Math.max(0, scroll - Math.sign(e.deltaY) * 3); }, { passive: false });
document.getElementById("tv").addEventListener("click", function () { inp.focus(); });
inp.addEventListener("blur", function () { document.getElementById("hint").style.opacity = 1; }); inp.addEventListener("focus", function () { document.getElementById("hint").style.opacity = 0; });

// on-screen keys for phones and tablets
var keys = document.getElementById("keys");
["N", "S", "E", "W", "NE", "NW", "SE", "SW", "UP", "DOWN", "IN", "OUT", "LOOK", "INVENTORY", "HELP", "SUSPEND", "RESUME"].forEach(function (k) {
  var b = document.createElement("button"); b.textContent = k; b.type = "button";
  b.addEventListener("click", function () { audio(); if (typing) { submit(); return; } if (!waiting) return; inp.value = k; submit(); });
  keys.appendChild(b);
});
start(); inp.focus();
(function loop() { pump(); draw(); requestAnimationFrame(loop); })();
window.__colossal = { lines: function () { return lines; }, type: function (t) { inp.value = t; submit(); }, state: function () { return { typing: typing, waiting: waiting }; } };
})();
