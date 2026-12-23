
(function () {
"use strict";
var FONT = ("0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 " +
  "2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 " +
  "1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 " +
  "0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 " +
  "7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E " +
  "7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43").split(" ").map(function (h) {
  var a = []; for (var i = 0; i < 10; i += 2) a.push(parseInt(h.substr(i, 2), 16)); return a; });
var COLS = 32, ROWS = 16, CW = 16, CH = 24, cv = document.getElementById("c"), ctx = cv.getContext("2d");
var BG = "#2ee04a", FG = "#0a2a10", inp = document.getElementById("inp");

/* ---------------- the script: keywords, rank, decomposition rules, reassembly rules ----------------
   In a pattern, * is a wildcard. (1), (2)... in a reply stand for what each wildcard matched
   (with I/YOU, MY/YOUR swapped). A rule marked mem stores its last reply in memory for later. */
function R(p, r, mem) { return { p: p, r: r, n: 0, mem: !!mem }; }
var KEYS = {
  SORRY: { rank: 1, rules: [R("*", ["PLEASE DON'T APOLOGIZE.", "APOLOGIES ARE NOT NECESSARY.", "WHAT FEELINGS DO YOU HAVE WHEN YOU APOLOGIZE?", "I'VE TOLD YOU THAT APOLOGIES ARE NOT REQUIRED."])] },
  REMEMBER: { rank: 5, rules: [
    R("* I REMEMBER *", ["DO YOU OFTEN THINK OF (2)?", "DOES THINKING OF (2) BRING ANYTHING ELSE TO MIND?", "WHAT ELSE DO YOU RECALL?", "WHY DO YOU REMEMBER (2) JUST NOW?", "WHAT IN THE PRESENT SITUATION REMINDS YOU OF (2)?"]),
    R("* DO YOU REMEMBER *", ["DID YOU THINK I WOULD FORGET (2)?", "WHY DO YOU THINK I SHOULD RECALL (2) NOW?", "WHAT ABOUT (2)?", "YOU MENTIONED (2)?"]),
    R("*", ["WHAT IS IT YOU REMEMBER?", "DO YOU OFTEN THINK OF THE PAST?"])] },
  IF: { rank: 3, rules: [R("* IF *", ["DO YOU THINK IT'S LIKELY THAT (2)?", "DO YOU WISH THAT (2)?", "WHAT DO YOU KNOW ABOUT (2)?", "REALLY, IF (2)?", "WHAT WOULD YOU DO IF (2)?"])] },
  DREAM: { rank: 4, rules: [R("*", ["WHAT DOES THAT DREAM SUGGEST TO YOU?", "DO YOU DREAM OFTEN?", "WHAT PERSONS APPEAR IN YOUR DREAMS?", "DO YOU BELIEVE THAT DREAMS HAVE SOMETHING TO DO WITH YOUR PROBLEM?"])] },
  PERHAPS: { rank: 0, rules: [R("*", ["YOU DON'T SEEM QUITE CERTAIN.", "WHY THE UNCERTAIN TONE?", "CAN'T YOU BE MORE POSITIVE?", "YOU AREN'T SURE?", "DON'T YOU KNOW?"])] },
  NAME: { rank: 15, rules: [R("*", ["I AM NOT INTERESTED IN NAMES.", "I'VE TOLD YOU BEFORE, I DON'T CARE ABOUT NAMES. PLEASE CONTINUE."])] },
  ARE: { rank: 0, rules: [
    R("* ARE YOU *", ["WHY ARE YOU INTERESTED IN WHETHER I AM (2) OR NOT?", "WOULD YOU PREFER IT IF I WEREN'T (2)?", "PERHAPS I AM (2) IN YOUR FANTASIES.", "DO YOU SOMETIMES THINK I AM (2)?"]),
    R("* ARE *", ["DID YOU THINK THEY MIGHT NOT BE (2)?", "WOULD YOU LIKE IT IF THEY WERE NOT (2)?", "WHAT IF THEY WERE NOT (2)?", "POSSIBLY THEY ARE (2)."])] },
  YOUR: { rank: 0, rules: [R("* YOUR *", ["WHY ARE YOU CONCERNED OVER MY (2)?", "WHAT ABOUT YOUR OWN (2)?", "ARE YOU WORRIED ABOUT SOMEONE ELSE'S (2)?", "REALLY, MY (2)?"])] },
  WAS: { rank: 2, rules: [
    R("* WAS I *", ["WHAT IF YOU WERE (2)?", "DO YOU THINK YOU WERE (2)?", "WERE YOU (2)?", "WHAT WOULD IT MEAN IF YOU WERE (2)?"]),
    R("* I WAS *", ["WERE YOU REALLY?", "WHY DO YOU TELL ME YOU WERE (2) NOW?", "PERHAPS I ALREADY KNEW YOU WERE (2)."]),
    R("* WAS YOU *", ["WOULD YOU LIKE TO BELIEVE I WAS (2)?", "WHAT SUGGESTS THAT I WAS (2)?", "WHAT DO YOU THINK?", "PERHAPS I WAS (2)."]),
    R("*", ["WHAT WAS THAT LIKE?", "GO ON."])] },
  I: { rank: 0, rules: [
    R("* I WANT *", ["WHAT WOULD IT MEAN TO YOU IF YOU GOT (2)?", "WHY DO YOU WANT (2)?", "SUPPOSE YOU GOT (2) SOON.", "WHAT IF YOU NEVER GOT (2)?", "WHAT WOULD GETTING (2) MEAN TO YOU?"]),
    R("* I NEED *", ["WHY DO YOU NEED (2)?", "WOULD IT REALLY HELP YOU TO GET (2)?", "ARE YOU SURE YOU NEED (2)?"]),
    R("* I AM *", ["IS IT BECAUSE YOU ARE (2) THAT YOU CAME TO ME?", "HOW LONG HAVE YOU BEEN (2)?", "DO YOU BELIEVE IT IS NORMAL TO BE (2)?", "DO YOU ENJOY BEING (2)?", "DO YOU KNOW ANYONE ELSE WHO IS (2)?"]),
    R("* I FEEL *", ["TELL ME MORE ABOUT SUCH FEELINGS.", "DO YOU OFTEN FEEL (2)?", "DO YOU ENJOY FEELING (2)?", "OF WHAT DOES FEELING (2) REMIND YOU?"]),
    R("* I CANNOT *", ["WHAT MAKES YOU THINK YOU CANNOT (2)?", "HAVE YOU TRIED?", "PERHAPS YOU COULD (2) NOW.", "DO YOU REALLY WANT TO BE ABLE TO (2)?", "WHAT IF YOU COULD (2)?"]),
    R("* I THINK *", ["DO YOU REALLY THINK SO?", "BUT YOU ARE NOT SURE (2)?", "DO YOU DOUBT (2)?"]),
    R("* I LIKE *", ["WHAT IS IT ABOUT (2) THAT YOU LIKE?", "WHAT ELSE DO YOU LIKE?"]),
    R("* I HATE *", ["WHAT MAKES YOU HATE (2)?", "IS THAT A STRONG WORD FOR (2)?"]),
    R("*", ["YOU SAY YOU (2)?", "CAN YOU ELABORATE ON THAT?", "DO YOU SAY YOU (2) FOR SOME SPECIAL REASON?", "THAT'S QUITE INTERESTING."])] },
  YOU: { rank: 0, rules: [
    R("* YOU ARE *", ["WHAT MAKES YOU THINK I AM (2)?", "DOES IT PLEASE YOU TO BELIEVE I AM (2)?", "DO YOU SOMETIMES WISH YOU WERE (2)?", "PERHAPS YOU WOULD LIKE TO BE (2)."]),
    R("* YOU * ME", ["WHY DO YOU THINK I (2) YOU?", "YOU LIKE TO THINK I (2) YOU, DON'T YOU?", "WHAT MAKES YOU THINK I (2) YOU?", "REALLY, I (2) YOU?", "SUPPOSE I DID (2) YOU. WHAT WOULD THAT MEAN?"]),
    R("*", ["WE WERE DISCUSSING YOU, NOT ME.", "OH, I (2)?", "YOU'RE NOT REALLY TALKING ABOUT ME, ARE YOU?", "WHAT ARE YOUR FEELINGS NOW?"])] },
  YES: { rank: 0, rules: [R("*", ["YOU SEEM QUITE POSITIVE.", "YOU ARE SURE.", "I SEE.", "I UNDERSTAND."])] },
  NO: { rank: 0, rules: [R("*", ["ARE YOU SAYING NO JUST TO BE NEGATIVE?", "YOU ARE BEING A BIT NEGATIVE.", "WHY NOT?", "WHY 'NO'?"])] },
  MY: { rank: 2, rules: [
    R("* MY *", ["LET'S DISCUSS FURTHER WHY YOUR (2).", "EARLIER YOU SAID YOUR (2).", "BUT YOUR (2)?", "DOES THAT HAVE ANYTHING TO DO WITH THE FACT THAT YOUR (2)?"], true)] },
  CAN: { rank: 0, rules: [
    R("* CAN YOU *", ["YOU BELIEVE I CAN (2), DON'T YOU?", "YOU WANT ME TO BE ABLE TO (2).", "PERHAPS YOU WOULD LIKE TO BE ABLE TO (2) YOURSELF."]),
    R("* CAN I *", ["WHETHER OR NOT YOU CAN (2) DEPENDS ON YOU MORE THAN ON ME.", "DO YOU WANT TO BE ABLE TO (2)?", "PERHAPS YOU DON'T WANT TO (2)."]),
    R("*", ["WHAT MAKES YOU ASK?", "PLEASE GO ON."])] },
  WHAT: { rank: 0, rules: [R("*", ["WHY DO YOU ASK?", "DOES THAT QUESTION INTEREST YOU?", "WHAT IS IT YOU REALLY WANT TO KNOW?", "ARE SUCH QUESTIONS MUCH ON YOUR MIND?", "WHAT ANSWER WOULD PLEASE YOU MOST?", "WHAT DO YOU THINK?", "WHAT COMES TO YOUR MIND WHEN YOU ASK THAT?", "HAVE YOU ASKED SUCH QUESTIONS BEFORE?"])] },
  BECAUSE: { rank: 0, rules: [R("*", ["IS THAT THE REAL REASON?", "DON'T ANY OTHER REASONS COME TO MIND?", "DOES THAT REASON SEEM TO EXPLAIN ANYTHING ELSE?", "WHAT OTHER REASONS MIGHT THERE BE?"])] },
  ALWAYS: { rank: 1, rules: [R("*", ["CAN YOU THINK OF A SPECIFIC EXAMPLE?", "WHEN?", "WHAT INCIDENT ARE YOU THINKING OF?", "REALLY, ALWAYS?"])] },
  EVERYBODY: { rank: 2, rules: [R("*", ["REALLY, EVERYBODY?", "SURELY NOT EVERYBODY.", "CAN YOU THINK OF ANYONE IN PARTICULAR?", "WHO, FOR EXAMPLE?"])] },
  ALL: { rank: 1, rules: [R("*", ["IN WHAT WAY?", "CAN YOU BE MORE SPECIFIC?", "WHAT DO YOU HAVE IN MIND?"])] },
  FAMILY: { rank: 2, rules: [R("*", ["TELL ME MORE ABOUT YOUR FAMILY.", "WHO ELSE IN YOUR FAMILY COMES TO MIND?", "HOW DO YOU GET ALONG WITH THEM?", "WHAT ELSE COMES TO MIND WHEN YOU THINK OF YOUR FAMILY?"])] },
  COMPUTER: { rank: 50, rules: [R("*", ["DO COMPUTERS WORRY YOU?", "WHY DO YOU MENTION COMPUTERS?", "WHAT DO YOU THINK MACHINES HAVE TO DO WITH YOUR PROBLEM?", "DON'T YOU THINK COMPUTERS CAN HELP PEOPLE?", "WHAT ABOUT MACHINES WORRIES YOU?"])] },
  HELLO: { rank: 0, rules: [R("*", ["HOW DO YOU DO. PLEASE STATE YOUR PROBLEM.", "HELLO. WHAT BRINGS YOU HERE?"])] },
  BYE: { rank: 99, rules: [R("*", ["@BYE"])] }
};
var SYN = { MOM: "MOTHER", MAMA: "MOTHER", MA: "MOTHER", DAD: "FATHER", PAPA: "FATHER", SISTER: "FAMILY", BROTHER: "FAMILY", MOTHER: "FAMILY", FATHER: "FAMILY", WIFE: "FAMILY", HUSBAND: "FAMILY", CHILDREN: "FAMILY", KIDS: "FAMILY", PARENTS: "FAMILY", MACHINE: "COMPUTER", MACHINES: "COMPUTER", COMPUTERS: "COMPUTER", HI: "HELLO", HEY: "HELLO", HOW: "WHAT", WHO: "WHAT", WHERE: "WHAT", WHEN: "WHAT", WHY: "WHAT", MAYBE: "PERHAPS", EVERYONE: "EVERYBODY", NOBODY: "EVERYBODY", ALWAYS: "ALWAYS", GOODBYE: "BYE", QUIT: "BYE", EXIT: "BYE", WERE: "WAS", APOLOGIZE: "SORRY", REMEMBERED: "REMEMBER", DREAMS: "DREAM", DREAMED: "DREAM", DREAMT: "DREAM", NAMES: "NAME", ALIKE: "ALL", SAME: "ALL" };
var PRE = [[/\bI'M\b/g, "I AM"], [/\bYOU'RE\b/g, "YOU ARE"], [/\bI'VE\b/g, "I HAVE"], [/\bI'LL\b/g, "I WILL"], [/\bCAN'T\b/g, "CANNOT"], [/\bWON'T\b/g, "WILL NOT"], [/\bDON'T\b/g, "DO NOT"], [/\bDIDN'T\b/g, "DID NOT"], [/\bIT'S\b/g, "IT IS"], [/\bWHAT'S\b/g, "WHAT IS"], [/\bTHAT'S\b/g, "THAT IS"], [/\bYOU'D\b/g, "YOU WOULD"], [/\bI'D\b/g, "I WOULD"]];
var POST = { I: "YOU", ME: "YOU", MY: "YOUR", MYSELF: "YOURSELF", AM: "ARE", YOU: "I", YOUR: "MY", YOURSELF: "MYSELF", MINE: "YOURS", "I'M": "YOU ARE" };
var NONE = ["I'M NOT SURE I UNDERSTAND YOU FULLY.", "PLEASE GO ON.", "WHAT DOES THAT SUGGEST TO YOU?", "DO YOU FEEL STRONGLY ABOUT DISCUSSING SUCH THINGS?", "THAT IS INTERESTING. PLEASE CONTINUE.", "TELL ME MORE ABOUT THAT.", "DOES TALKING ABOUT THIS BOTHER YOU?"];
var CRISIS = /\b(SUICIDE|SUICIDAL|KILL MYSELF|END MY LIFE|WANT TO DIE|HURT MYSELF|HARM MYSELF|SELF HARM)\b/;
var CRISIS_MSG = "I AM ONLY A SMALL 1966-STYLE PROGRAM AND I CANNOT HELP WITH THIS. PLEASE TALK TO SOMEONE YOU TRUST NOW. IN THE US YOU CAN CALL OR TEXT 988 ANYTIME. IF YOU ARE IN DANGER, CALL YOUR LOCAL EMERGENCY NUMBER.";
var memory = [], noneN = 0;

function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function toRegex(p) { // "* I WANT *" -> ^(.*?)\bI WANT\b(.*)$ ; a lone "*" matches everything
  if (p === "*") return /^(.*)$/;
  var parts = p.split(" "), out = "^", first = true;
  parts.forEach(function (t, i) { if (t === "*") out += (i === 0 ? "" : "\\s*") + "(.*?)" + (i === parts.length - 1 ? "" : "\\s*"); else out += (i && parts[i - 1] !== "*" ? "\\s+" : "") + (i === 0 || parts[i - 1] === "*" ? "\\b" : "") + esc(t) + (i === parts.length - 1 ? "\\b" : ""); });
  return new RegExp(out + "$");
}
function reflect(s) { return s.split(/\s+/).filter(Boolean).map(function (w) { return POST[w] || w; }).join(" "); }
function normalize(text) {
  var t = text.toUpperCase().replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  PRE.forEach(function (p) { t = t.replace(p[0], p[1]); });
  return t.replace(/[^A-Z0-9' .,;!?]/g, " ");
}
function respond(text) {
  var t = normalize(text);
  if (CRISIS.test(t)) return CRISIS_MSG;
  var clauses = t.split(/[.,;!?]+/).map(function (c) { return c.replace(/\s+/g, " ").trim(); }).filter(Boolean), chosen = null, best = -1, c, i, w;
  for (c = 0; c < clauses.length && !chosen; c++) {
    var words = clauses[c].split(" "), found = null;
    for (i = 0; i < words.length; i++) { w = words[i]; var k = KEYS[w] ? w : (SYN[w] && KEYS[SYN[w]] ? SYN[w] : null);
      if (k && KEYS[k].rank > best) { best = KEYS[k].rank; found = k; } }
    if (found) chosen = { key: found, clause: clauses[c] };
  }
  var out = null;
  if (chosen) {
    var K = KEYS[chosen.key], clause = chosen.clause.replace(/\b(\w+)\b/g, function (m) { return (SYN[m] === chosen.key && m !== chosen.key) ? chosen.key : m; });
    for (i = 0; i < K.rules.length && !out; i++) { var rule = K.rules[i], m = toRegex(rule.p).exec(clause); if (!m) continue;
      var list = rule.r, n = rule.n++, groups = m.slice(1).map(function (g) { return reflect((g || "").trim()); });
      var fill = function (r) { return r.replace(/\((\d)\)/g, function (_, d) { return groups[+d - 1] || "THAT"; }); }, reply;
      if (list[0] === "@BYE") return "@BYE";
      if (rule.mem) { var main = list.slice(0, -1); reply = fill(main[n % main.length]); if (Math.random() < .5) memory.push(fill(list[list.length - 1])); }
      else reply = fill(list[n % list.length]);
      out = reply; }
  }
  if (!out) { if (memory.length) out = memory.shift(); else out = NONE[noneN++ % NONE.length]; }
  return out;
}

/* ---------------- text screen ---------------- */
var lines = [], queue = "", typing = false, session = true, cursorOn = true, sfx = null;
function wrapLines(s) { var res = [], words = s.split(" "), line = ""; words.forEach(function (w) { while (w.length > COLS) { if (line) { res.push(line); line = ""; } res.push(w.slice(0, COLS)); w = w.slice(COLS); } if ((line ? line + " " + w : w).length > COLS) { res.push(line); line = w; } else line = line ? line + " " + w : w; }); res.push(line); return res; }
function say(text) { wrapLines(text).forEach(function (l) { queue += l + "\n"; }); queue += "\n"; typing = true; }
function pump() {
  var n = 2; while (n-- && queue.length) { var ch = queue[0]; queue = queue.slice(1);
    if (ch === "\n") lines.push(""); else { if (!lines.length) lines.push(""); lines[lines.length - 1] += ch; if (ch !== " " && sfx) sfx(); } }
  if (!queue.length) typing = false; if (lines.length > 200) lines.splice(0, lines.length - 200);
}
function glyph(ch, cx, cy) {
  var code = ch.charCodeAt(0); if (code < 32 || code > 90) code = 63; var gl = FONT[code - 32]; ctx.fillStyle = FG;
  for (var col = 0; col < 5; col++) for (var r = 0; r < 7; r++) if ((gl[col] >> r) & 1) ctx.fillRect(cx + 3 + col * 2, cy + 5 + r * 2, 2, 2);
}
function draw() {
  ctx.fillStyle = BG; ctx.fillRect(0, 0, cv.width, cv.height);
  var rows = lines.slice(); var cur = typing ? "" : inp.value.toUpperCase();
  var inputLines = wrapLines("? " + cur.replace(/^$/, "")).map(function (l) { return l; });
  if (!typing) { if (inputLines[inputLines.length - 1].length >= COLS) inputLines.push(""); }
  var all = typing ? rows : rows.concat(inputLines), start = Math.max(0, all.length - ROWS);
  for (var r = 0; r < ROWS && start + r < all.length; r++) { var s = all[start + r]; for (var c = 0; c < s.length; c++) glyph(s[c], c * CW, r * CH); }
  if (!typing && session) { var li = all.length - 1 - start, lc = (all[all.length - 1] || "").length; if (cursorOn && li < ROWS) { ctx.fillStyle = FG; ctx.fillRect(lc * CW + 2, li * CH + 3, CW - 4, CH - 6); } }
}
setInterval(function () { cursorOn = !cursorOn; }, 450);

/* ---------------- audio click ---------------- */
var ac = null;
function audio() { if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); sfx = function () { try { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = "square"; o.frequency.value = 1500 + Math.random() * 300; g.gain.setValueAtTime(.04, t); g.gain.exponentialRampToValueAtTime(.0001, t + .03); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .04); } catch (e) {} }; } catch (e) {} }

/* ---------------- flow ---------------- */
function begin() { lines = []; memory = []; noneN = 0; session = true; KEYSRESET(); queue = ""; lines.push("ELIZA  -  DOCTOR SCRIPT", "AFTER J. WEIZENBAUM, 1966", "TYPE BYE TO END THE SESSION.", ""); say("HOW DO YOU DO. PLEASE TELL ME YOUR PROBLEM."); }
function KEYSRESET() { Object.keys(KEYS).forEach(function (k) { KEYS[k].rules.forEach(function (r) { r.n = 0; }); }); }
function submit() {
  audio(); if (typing) return; var text = inp.value.trim(); inp.value = "";
  if (!session) { begin(); return; }
  if (!text) return; lines.push("? " + text.toUpperCase()); lines.push("");
  var rep = respond(text);
  if (rep === "@BYE") { say("THANK YOU FOR TALKING TO ME. GOODBYE."); queue += "\nSESSION ENDED. PRESS ENTER TO BEGIN AGAIN.\n"; session = false; }
  else say(rep);
}
inp.addEventListener("keydown", function (e) { audio(); if (e.key === "Enter") { e.preventDefault(); submit(); } });
document.getElementById("tv").addEventListener("click", function () { inp.focus(); });
inp.addEventListener("blur", function () { document.getElementById("hint").style.opacity = 1; }); inp.addEventListener("focus", function () { document.getElementById("hint").style.opacity = 0; });
begin(); inp.focus();
(function loop() { pump(); draw(); requestAnimationFrame(loop); })();
window.__eliza = { respond: respond, begin: begin, lines: function () { return lines; } };
})();
