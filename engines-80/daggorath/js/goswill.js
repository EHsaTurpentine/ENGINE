/* GO SWILL?  --  an original text-and-vector dorm adventure for the Daggorath Cassette Deck (Side C).
 * Fall 1991, Wallace Complex, University of Idaho. The story and floor plan are fictional; the wing names
 * (Ballard, Stevenson, Willey, Gooding) and the 1963 cafeteria are real. Runs on the deck's 256x192 screen.
 */
(function () {
"use strict";

/* ---------------------------------------------------------------- 5x7 font (classic column-major, bit0 = top row) */
var FONT = ("0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 " +
  "2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 " +
  "1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 " +
  "0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 " +
  "7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E " +
  "7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43").split(" ").map(function (h) {
  var a = []; for (var i = 0; i < 10; i += 2) a.push(parseInt(h.substr(i, 2), 16)); return a; });

var W = 256, H = 192;
var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], FACE = ["NORTH", "EAST", "SOUTH", "WEST"];
var START = 17 * 60 * 0 + 0;              // game clock starts at 5:30 PM (seconds since then)
var CLOSE = 3600;                         // the cafeteria closes at 6:30 PM

/* ---------------------------------------------------------------- the world */
var LEVELS = [
  { name: "4TH FLOOR STEVENSON", rows: [
    "##############",
    "#.#.#.#.#.#.##",
    "#D#N#D#N#D#N##",
    "V...........T#",
    "##############"] },
  { name: "1ST FLOOR LOBBY", rows: [
    "##############",
    "##############",
    "#####....#####",
    "#U...........C",
    "#####....#####",
    "##############"] }
];
function cellAt(l, x, y) { var r = LEVELS[l].rows[y]; return (r && x >= 0 && x < r.length) ? r.charAt(x) : "#"; }
function wallish(ch) { return "#NVTUC".indexOf(ch) >= 0; }

function newWorld() {
  return {
    items: { "0:1,1": ["MEAL CARD", "MIXTAPE"], "0:5,1": ["PEN", "QUARTERS"] },
    fixtures: [
      { l: 0, x: 1, y: 1, name: "DESK", d: "A DORM DESK. A HIGHLIGHTER, A STACK OF INTRO TEXTBOOKS, A FEW LOOSE QUARTERS-WORTH OF LINT." },
      { l: 0, x: 3, y: 3, name: "BULLETIN BOARD", d: "FLYERS: A KUOI 89.3 BENEFIT SHOW, A RIDE BOARD FOR BREAK, A FLOOR PIZZA FUNDRAISER, A LOST SWEATSHIRT." },
      { l: 0, x: 5, y: 1, name: "DRYER", d: "THE LAST DRYER IS STILL WARM. THERE IS A SOCK ON THE FLOOR WITH NO MATE." },
      { l: 0, x: 9, y: 1, name: "ROSTER", d: "A CLIPBOARD ON THE COFFEE TABLE: FLOOR ROSTER. NAMES, ROOMS, AND ONE DRAWING OF A SMILING PIZZA." },
      { l: 1, x: 5, y: 2, name: "FLYERS", d: "THE LOBBY BOARD: INTRAMURAL SIGN-UPS, A SUB FILMS SCHEDULE, AND A PLEA TO STOP PROPPING THE DOORS." },
      { l: 1, x: 6, y: 2, name: "VENDING MACHINE", d: "CHIPS, CRACKERS, A ROW OF SOMETHING ORANGE. QUARTERS ONLY. THE COIN SLOT IS HUNGRIER THAN YOU." },
      { l: 1, x: 8, y: 4, name: "PAYPHONE", d: "A BLACK PAYPHONE WITH A SCRATCHED STEEL CORD. THE CALLING-CARD STICKER IS PEELING." }
    ],
    creatures: [
      { id: "roommate", l: 0, x: 1, y: 1, name: "ROOMMATE", block: false,
        d: "YOUR ROOMMATE, ASLEEP IN A TANGLE OF HEADPHONE CORD. THE WALKMAN IS STILL SPINNING." },
      { id: "ra", l: 0, x: 11, y: 3, name: "RA", block: true,
        d: "THE RA. LANYARD, CLIPBOARD, A SMILE LIKE A FIRE DRILL." },
      { id: "gault", l: 1, x: 9, y: 3, name: "GAULT GUY", block: true,
        d: "A GAULT HALL GUY IN A FLANNEL SHIRT, GUARDING A BOOMBOX LIKE IT OWES HIM MONEY." },
      { id: "checker", l: 1, x: 12, y: 3, name: "CARD CHECKER", block: true,
        d: "A STUDENT WORKER AT A FOLDING TABLE WITH A STACK OF MEAL-CARD SLIPS AND A VERY LONG STARE." }
    ]
  };
}

/* ---------------------------------------------------------------- factory */
window.GoSwill = function (env) {
  var pick = null, padPrev = [], padNext = {}, padSeen = false;
  var bits = env.bits, beat = 0, lastBeat = 0, beatOff = 0;
  var S;                                   // game state
  var mode = "title", blink = 0, lastBlink = 0, buf = "", dirty = true;

  function reset() {
    S = { l: 0, x: 1, y: 1, f: 2, t: 0, hungerShown: 0, world: newWorld(), inv: [], log: [], out: [], page: null, flags: {}, seen: {}, over: null, warned: {} };
    say("FALL 1991. 5:30 PM. DINNER.");
    say("THE CAFETERIA IN THE WALLACE COMPLEX CLOSES AT 6:30.");
    say("YOU HAVE NOT EATEN SINCE A GRANOLA BAR. FIND YOUR MEAL CARD AND GET INSIDE. TYPE HELP.");
    arrive(true); flush();
  }

  /* ---- text: output of one command is collected, then shown either in the text area or as a page ---- */
  function wrap(s, n) {
    var out = [], line = "", words = s.split(" ");
    words.forEach(function (w) {
      if ((line + " " + w).trim().length > n) { out.push(line); line = w; } else line = (line + " " + w).trim();
    });
    if (line) out.push(line); return out;
  }
  function say(s) { wrap(s, 21).forEach(function (l) { S.out.push(l); }); dirty = true; }
  var paging = false;
  function flush() {
    if (!S.out.length) return;
    if (paging && S.out.length > 2) S.page = S.out.slice(0, 19);
    else {
      if (S.out.length > 3) S.out = S.out.slice(0, 2).concat(["(E FOR MORE)"]); S.out.forEach(function (l) { S.log.push(l); }); }
    S.out = []; if (S.log.length > 40) S.log.splice(0, S.log.length - 40); dirty = true;
  }

  /* ---- clock and hunger ---- */
  function clockStr() { var m = 330 + Math.floor(S.t / 60); var h = Math.floor(m / 60), mm = m % 60; return h + ":" + (mm < 10 ? "0" : "") + mm + " PM"; }
  function hunger() { var h = Math.floor(S.t / 330) - (S.flags.ate ? 3 : 0); return Math.max(0, Math.min(10, h)); }
  function advance(sec) {
    if (S.over) return;
    S.t += sec;
    var h = hunger();
    if (h > S.hungerShown) { S.hungerShown = h; if (h === 4) say("YOUR STOMACH GROWLS."); else if (h === 7) say("YOUR STOMACH GROWLS LOUDER. A PASSERBY LOOKS AT YOU."); else if (h === 9) say("YOU CAN SMELL THE CAFETERIA FROM HERE. OR YOU'RE IMAGINING IT."); }
    else if (h < S.hungerShown) S.hungerShown = h;
    var left = CLOSE - S.t;
    if (left <= 600 && !S.warned.a) { S.warned.a = 1; say("10 MINUTES TO CLOSING."); env.beep(880, 90); }
    if (left <= 180 && !S.warned.b) { S.warned.b = 1; say("3 MINUTES. YOU HEAR TRAYS BEING STACKED."); env.beep(880, 90); }
    if (left <= 0) lose();
  }
  function lose() {
    S.over = "lose"; S.t = CLOSE;
    say("6:30. THE CAFETERIA DOORS LOCK. YOUR STOMACH FILES A FORMAL COMPLAINT.");
    say("(PRESS ENTER TO TRY AGAIN)");
    env.beep(160, 400); setTimeout(function () { env.beep(110, 600); }, 420);
  }
  function win() {
    var left = CLOSE - S.t, score = 1000 + Math.floor(left / 4) + (S.flags.tape ? 150 : 0) + (S.flags.signed ? 100 : 0) + (S.flags.chips ? 50 : 0) + (S.flags.phone ? 50 : 0);
    var rank = score >= 1700 ? "CAFETERIA LEGEND" : score >= 1450 ? "HALL REGULAR" : score >= 1250 ? "FRESHMAN, FED" : "LAST CALL";
    S.over = "win"; S.score = score; S.rank = rank;
    say("THE DOORS SWING OPEN. TRAYS CLATTER. THE AIR SMELLS BROWN AND WARM. YOU'RE IN. SWILL!");
    say("SCORE " + score + "   RANK: " + rank);
    say("(PRESS ENTER TO PLAY AGAIN)");
    [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { env.beep(f, 140); }, i * 150); });
  }

  /* ---- lookups ---- */
  function key(l, x, y) { return l + ":" + x + "," + y; }
  function itemsHere() { return S.world.items[key(S.l, S.x, S.y)] || []; }
  function fixturesAt(l, x, y) { return S.world.fixtures.filter(function (f) { return f.l === l && f.x === x && f.y === y; }); }
  function creaturesAt(l, x, y) { return S.world.creatures.filter(function (c) { return c.l === l && c.x === x && c.y === y; }); }
  function ahead() { return { x: S.x + DX[S.f], y: S.y + DY[S.f] }; }
  function nearCreature(id) {
    var a = ahead(), list = creaturesAt(S.l, S.x, S.y).concat(creaturesAt(S.l, a.x, a.y));
    for (var i = 0; i < list.length; i++) if (!id || list[i].id === id) return list[i];
    return null;
  }
  function matchName(list, q) {
    q = q.trim(); if (!q) return -1;
    var toks = q.split(/\s+/);
    for (var i = 0; i < list.length; i++) {
      var words = (typeof list[i] === "string" ? list[i] : list[i].name).split(" ");
      var ok = toks.every(function (t) { return words.some(function (w) { return w.indexOf(t) === 0 || (t.length >= 3 && w.indexOf(t) > 0); }); });
      if (ok) return i;
    }
    return -1;
  }
  function has(n) { return S.inv.indexOf(n) >= 0; }
  function giveUp(n) { var i = S.inv.indexOf(n); if (i >= 0) S.inv.splice(i, 1); }

  function place() {
    var c = cellAt(S.l, S.x, S.y);
    if (S.l === 0) {
      if (S.x === 1 && S.y === 1) return "YOUR ROOM. TWO LOFTED BEDS, A MINI-FRIDGE, A SPEAKER STACK, A POSTER OF A MOUNTAIN BIKE.";
      if (S.x === 5 && S.y === 1) return "THE LAUNDRY ROOM. WARM, LINTY, SMELLING OF DRYER SHEETS.";
      if (S.x === 9 && S.y === 1) return "THE FLOOR LOUNGE. A BIG TV, A COUCH WITH A HISTORY, AND A CLIPBOARD.";
      if (c === "D") return "A DOORWAY OFF THE 4TH FLOOR HALL.";
      return "THE 4TH FLOOR HALL OF STEVENSON WING. CINDER BLOCK, LINOLEUM, DRY-ERASE BOARDS ON EVERY DOOR. MUSIC LEAKS THROUGH ONE OF THEM.";
    }
    if (S.x >= 5 && S.x <= 8) return "THE WALLACE LOBBY. A BIG ECHOING ROOM WITH A VENDING MACHINE, A PAYPHONE AND A LOT OF PEOPLE WHO ARE ALSO HUNGRY.";
    if (S.x >= 9) return "THE LONG HALL TO THE CAFETERIA. THE SMELL GETS STRONGER. THE LINE ISN'T LONG. YET.";
    return "THE GROUND-FLOOR HALL, BY THE STAIRWELL. A FIRE DOOR IS PROPPED WITH A TEXTBOOK.";
  }
  function arrive(first) {
    var k = key(S.l, S.x, S.y), here = [];
    var its = itemsHere(); if (its.length) here.push("ON THE FLOOR: " + its.join(", ") + ".");
    var fx = fixturesAt(S.l, S.x, S.y).map(function (f) { return f.name; }); if (fx.length) here.push("HERE: " + fx.join(", ") + ".");
    var cr = creaturesAt(S.l, S.x, S.y).map(function (c) { return c.name; }); if (cr.length) here.push("WITH YOU: " + cr.join(", ") + ".");
    var pl = place(); if (!S.seen[pl] || first) { S.seen[pl] = 1; say(pl); }
    if (here.length) say(here.join(" "));
  }

  /* ---- actions ---- */
  function turn(d) { S.f = (S.f + d + 4) % 4; advance(4); env.click(500, 25, .3); dirty = true; }
  function forward() {
    var a = ahead(), ch = cellAt(S.l, a.x, a.y), cr = creaturesAt(S.l, a.x, a.y).filter(function (c) { return c.block; })[0];
    if (cr) {
      var m = { ra: "THE RA STEPS INTO THE HALL. \"HOLD ON.\" TALK TO HIM?", gault: "THE GAULT GUY PLANTS HIS BOOMBOX IN YOUR WAY.", checker: "THE CARD CHECKER RAISES ONE HAND. \"CARD.\"" }[cr.id];
      say(m); advance(4); env.beep(150, 90); return;
    }
    if (ch === "#") { say("YOU WALK INTO A WALL. IT WINS."); advance(4); env.click(120, 80, .6); return; }
    if (ch === "N") { say("A CLOSED DOOR. SOMEBODY ELSE'S ROOM. YOU CAN KNOCK."); advance(4); return; }
    if (ch === "U") { say("UP? NO. THE CAFETERIA IS NOT UP."); return; }
    if (ch === "V") return elevator();
    if (ch === "T") return stairs();
    if (ch === "C") { advance(12); return win(); }
    S.x = a.x; S.y = a.y; advance(12); env.click(280, 30, .35); arrive();
  }
  function stairs() {
    say("YOU TAKE THE STAIRS TWO AT A TIME. FOUR FLIGHTS OF ECHO AND HANDRAIL.");
    advance(75); S.l = 1; S.x = 2; S.y = 3; S.f = 1; arrive(true);
  }
  function elevator() {
    say("THE ELEVATOR ARRIVES, LURCHES, AND STOPS BETWEEN FLOORS. SOMEONE HITS THE ALARM. THE DOORS OPEN TWELVE MINUTES LATER.");
    S.flags.elev = 1; env.beep(200, 200); advance(720);
    if (S.over) return;
    S.l = 1; S.x = 2; S.y = 3; S.f = 1; arrive(true);
  }
  function get(q) {
    var its = itemsHere();
    if (!its.length) { say("NOTHING HERE TO GET."); return; }
    var k = key(S.l, S.x, S.y), took = [];
    if (!q || q === "ALL") { took = its.slice(); }
    else { var i = matchName(its, q); if (i < 0) { say("YOU DON'T SEE THAT HERE."); return; } took = [its[i]]; }
    took.forEach(function (n) { S.inv.push(n); its.splice(its.indexOf(n), 1); });
    if (!its.length) delete S.world.items[k];
    say("GOT: " + took.join(", ") + "."); advance(15); env.click(700, 40, .4);
    if (took.indexOf("MEAL CARD") >= 0) say("THE MEAL CARD. YOUR ID PHOTO LOOKS LIKE A HOSTAGE.");
  }
  function drop(q) {
    var i = matchName(S.inv, q); if (i < 0) { say("YOU DON'T HAVE THAT."); return; }
    var n = S.inv.splice(i, 1)[0], k = key(S.l, S.x, S.y); (S.world.items[k] = S.world.items[k] || []).push(n);
    say("DROPPED " + n + "."); advance(8);
  }
  function inv() { say(S.inv.length ? "YOU CARRY: " + S.inv.join(", ") + "." : "YOU CARRY NOTHING BUT AN EMPTY STOMACH."); }
  function examine(q) {
    if (!q) {
      say(place());
      var its = itemsHere(); if (its.length) say("ON THE FLOOR: " + its.join(", ") + ".");
      var fx = fixturesAt(S.l, S.x, S.y); if (fx.length) say("HERE: " + fx.map(function (f) { return f.name; }).join(", ") + ".");
      var a = ahead(), cr = creaturesAt(S.l, S.x, S.y).concat(creaturesAt(S.l, a.x, a.y));
      if (cr.length) say("YOU SEE: " + cr.map(function (c) { return c.name; }).join(", ") + ".");
      var ch = cellAt(S.l, a.x, a.y);
      var ahd = { V: "AHEAD: THE ELEVATOR.", T: "AHEAD: THE STAIRWELL DOOR.", U: "BEHIND THE DOOR: STAIRS UP.", C: "AHEAD: THE CAFETERIA. YOU CAN SEE TRAYS THROUGH THE GLASS.", N: "AHEAD: A CLOSED ROOM DOOR.", D: "AHEAD: A DOORWAY." }[ch];
      if (ahd) say(ahd);
      advance(8); return;
    }
    var pool = S.inv.map(function (n) { return { name: n, d: itemDesc(n) }; })
      .concat(itemsHere().map(function (n) { return { name: n, d: itemDesc(n) }; }))
      .concat(fixturesAt(S.l, S.x, S.y))
      .concat(creaturesAt(S.l, S.x, S.y)).concat(creaturesAt(S.l, ahead().x, ahead().y));
    var i = matchName(pool, q);
    if (i < 0) { say("YOU DON'T SEE THAT."); return; }
    say(pool[i].d); advance(8);
  }
  function itemDesc(n) {
    return { "MEAL CARD": "YOUR MEAL CARD. A BEIGE RECTANGLE WITH YOUR NAME, YOUR NUMBER AND A TERRIBLE PHOTO.",
      "MIXTAPE": "A 90-MINUTE MIXTAPE. THE LABEL, IN YOUR HANDWRITING: 'DRIVING MUSIC VOL. 3'.",
      "PEN": "A BLUE BALLPOINT. 'PROPERTY OF THE FLOOR' IS WRITTEN ON IT.", "QUARTERS": "SEVERAL QUARTERS. THE UNIVERSAL CURRENCY OF THE DORM.",
      "CHIPS": "A BAG OF SALT-AND-VINEGAR CHIPS. IT IS A SNACK, NOT A MEAL." }[n] || "NOTHING SPECIAL.";
  }
  function talk() {
    var c = nearCreature(); if (!c) { say("NOBODY TO TALK TO."); return; }
    advance(20);
    if (c.id === "roommate") { say("YOU SHAKE YOUR ROOMMATE. HE MUMBLES, \"...FIVE MORE MINUTES... TELL THE CAFETERIA I SAID HI...\""); return; }
    if (c.id === "ra") {
      if (S.flags.signed) say("RA: \"THANKS FOR SIGNING. SEE YOU AT THE FLOOR MEETING. GO EAT.\"");
      else say("RA: \"EVERYBODY ON THE FLOOR SIGNS THE ROSTER BEFORE DINNER. IT'S IN THE LOUNGE. YOU'RE NOT GOING DOWNSTAIRS UNTIL YOU DO.\"");
      return;
    }
    if (c.id === "gault") {
      if (S.flags.tape) say("GAULT GUY: \"DUDE. THIS TAPE. YOU'RE ALRIGHT.\"");
      else say("GAULT GUY: \"CAN'T HEAR YOU! THE BOOMBOX ONLY HAS THE ONE TAPE AND I'M SICK OF IT! GOT ANYTHING BETTER?\"");
      return;
    }
    if (c.id === "checker") {
      if (S.flags.carded) say("CARD CHECKER: \"YOU'RE GOOD. GO.\"");
      else say("CARD CHECKER: \"NO CARD, NO SWILL.\"");
    }
  }
  function knock() {
    var a = ahead();
    if (cellAt(S.l, a.x, a.y) !== "N") { say("YOU KNOCK ON THE AIR."); advance(5); return; }
    var lines = ["SOMEBODY'S PLAYING THE SAME ALBUM FOR THE FOURTH TIME. NOBODY ANSWERS.", "A VOICE: \"WE'RE NOT HOME!\"", "SILENCE. THEN A SINGLE GUITAR CHORD.", "THE DOOR OPENS TWO INCHES. \"WRONG ROOM.\" IT CLOSES."];
    say(lines[(S.t + S.x) % lines.length]); advance(15);
  }
  function eat() {
    if (!has("CHIPS")) { say("YOU HAVE NOTHING TO EAT. THAT'S THE WHOLE PROBLEM."); return; }
    giveUp("CHIPS"); S.flags.ate = 1; say("YOU TEAR INTO THE CHIPS. IT HELPS FOR A MINUTE. IT IS STILL NOT DINNER."); advance(30); env.click(900, 60, .5);
  }
  function sign() {
    if (!has("PEN")) { say("YOU HAVE NOTHING TO WRITE WITH."); return; }
    if (!(S.l === 0 && S.x === 9 && S.y === 1)) { say("NOTHING HERE TO SIGN."); return; }
    if (S.flags.signed) { say("YOU ALREADY SIGNED. THE PIZZA DRAWING IS STILL THERE."); return; }
    S.flags.signed = 1; var ra = S.world.creatures.filter(function (c) { return c.id === "ra"; })[0]; ra.block = false;
    say("YOU SIGN THE ROSTER, ROOM NUMBER AND ALL. DOWN THE HALL, THE RA HEARS THE PEN AND STEPS ASIDE."); advance(20); env.click(1000, 50, .5);
  }
  function giveTo(item, who) {
    if (!has(item)) { say("YOU DON'T HAVE THAT."); return; }
    if (item === "MIXTAPE" && nearCreature("gault") && !S.flags.tape) {
      S.flags.tape = 1; giveUp("MIXTAPE"); nearCreature("gault").block = false;
      say("THE GAULT GUY POPS IN YOUR MIXTAPE. HE NODS ONCE. HE STEPS ASIDE, BOBBING HIS HEAD. \"DUDE.\""); advance(20); env.click(900, 60, .5); return;
    }
    if (item === "MEAL CARD" && nearCreature("checker") && !S.flags.carded) {
      S.flags.carded = 1; nearCreature("checker").block = false;
      say("THE CHECKER LOOKS AT YOUR CARD, THEN AT YOU, THEN AT YOUR CARD. HE NODS YOU THROUGH. YOU KEEP THE CARD."); advance(15); env.click(900, 60, .5); return;
    }
    say("NOBODY HERE WANTS THAT.");
  }
  function use(q) {
    var i = matchName(S.inv, q); if (i < 0) { say("YOU DON'T HAVE THAT."); return; }
    var n = S.inv[i];
    if (n === "PEN") return sign();
    if (n === "CHIPS") return eat();
    if (n === "MIXTAPE" || n === "MEAL CARD") {
      if (n === "MEAL CARD" && nearCreature("checker")) return giveTo(n);
      if (n === "MIXTAPE" && nearCreature("gault")) return giveTo(n);
      say(n === "MEAL CARD" ? "YOU WAVE THE CARD AROUND. NOBODY CARES." : "NO TAPE DECK HERE. YOUR WALKMAN IS IN THE ROOM, SOMEWHERE."); return;
    }
    if (n === "QUARTERS") {
      if (S.l === 1 && S.x === 6 && S.y === 2) {
        if (S.flags.chips) { say("THE MACHINE IS OUT OF EVERYTHING YOU WANT."); return; }
        S.flags.chips = 1; giveUp("QUARTERS"); S.inv.push("CHIPS"); say("CLUNK, CLUNK, CLUNK. A BAG OF CHIPS FALLS INTO THE TRAY. YOU TAKE IT."); advance(30); env.click(300, 80, .6); return;
      }
      if (S.l === 1 && S.x === 8 && S.y === 4) {
        S.flags.phone = 1; giveUp("QUARTERS"); say("YOU CALL HOME. MOM: \"ARE THEY FEEDING YOU?\" YOU SAY YES. THIS IS A LIE. THE LINE CLICKS. IT WAS WORTH IT."); advance(120); env.click(400, 100, .5); return;
      }
      say("NOTHING HERE TAKES QUARTERS. (NOT EVEN THE ELEVATOR.)"); return;
    }
  }
  function help() {
    say("MOVE (M), TURN LEFT (TL), TURN RIGHT (TR), TURN AROUND (TA).");
    say("GET, DROP, USE <ITEM>, GIVE <ITEM>, EXAMINE (E), TALK, KNOCK, EAT.");
    say("INV, WAIT, TIME. ARROW KEYS: UP = MOVE, LEFT/RIGHT = TURN.");
    say("GOAL: GET YOUR MEAL CARD AND GET INSIDE THE CAFETERIA BEFORE 6:30.");
  }

  /* ---- parser ---- */
  var V = {
    M: "move", MOVE: "move", GO: "move", WALK: "move", F: "move", FORWARD: "move", AHEAD: "move", ENTER: "move", OPEN: "move",
    TL: "tl", LEFT: "tl", TR: "tr", RIGHT: "tr", TA: "ta", AROUND: "ta", BACK: "ta", TURN: "turn",
    G: "get", GET: "get", TAKE: "get", GRAB: "get", PICK: "get", D: "drop", DROP: "drop",
    U: "use", USE: "use", SIGN: "sign", GIVE: "give", TRADE: "give", OFFER: "give", HAND: "give",
    E: "x", X: "x", EX: "x", EXAMINE: "x", LOOK: "x", L: "x", TALK: "talk", SAY: "talk", HELLO: "talk", HI: "talk",
    K: "knock", KNOCK: "knock", EAT: "eat", I: "inv", INV: "inv", INVENTORY: "inv", PACK: "inv",
    WAIT: "wait", Z: "wait", HELP: "help", H: "help", "?": "help", TIME: "time", CLOCK: "time", CALL: "call"
  };
  function submit(line) {
    line = line.trim().toUpperCase().replace(/\s+/g, " ");
    if (S.over) { if (line === "" || line === "RESTART" || line === "R" || S.over) { reset(); mode = "play"; } return; }
    if (!line) return;
    S.log.push("> " + line);
    var w = line.split(" "), v = V[w[0]], rest = w.slice(1).join(" ");
    if (!v) { say("I DON'T KNOW HOW TO \"" + w[0] + "\". TYPE HELP."); env.beep(140, 80); return; }
    paging = v === "x" || v === "help" || v === "inv" || v === "time";
    switch (v) {
      case "move": return forward();
      case "tl": return turn(-1); case "tr": return turn(1); case "ta": return turn(2);
      case "turn": return rest[0] === "L" ? turn(-1) : rest[0] === "R" ? turn(1) : rest[0] === "A" || rest[0] === "B" ? turn(2) : say("TURN LEFT, RIGHT OR AROUND?");
      case "get": return get(rest);
      case "drop": return rest ? drop(rest) : say("DROP WHAT?");
      case "use": return rest ? use(rest) : say("USE WHAT?");
      case "sign": return sign();
      case "give": var p = rest.split(/ TO | ON /)[0]; return p ? giveTo(S.inv[matchName(S.inv, p)] || p, "") : say("GIVE WHAT?");
      case "x": return examine(rest);
      case "talk": return talk();
      case "knock": return knock();
      case "eat": return eat();
      case "inv": return inv();
      case "wait": advance(30); return say("YOU WAIT. THE CLOCK DOES NOT.");
      case "time": return say("IT'S " + clockStr() + ". THE CAFETERIA CLOSES AT 6:30 PM.");
      case "help": return help();
      case "call": return S.inv.indexOf("QUARTERS") >= 0 ? use("QUARTERS") : say("YOU NEED QUARTERS.");
    }
  }

  /* ---------------------------------------------------------------- drawing
   * Same method as the 1982 dungeon viewer: vector lists in a 256x192 frame, scaled about the centroid (128,76)
   * by a distance table, drawn one pixel wide in the 1-bit screen (artifact colours come from pixel parity).
   * Wall and passage coordinates are the ones in the released source (VARC.ASM / VERT.ASM / VIEWER.ASM). */
  var VIEWH = 152, SCL = [200, 128, 80, 50, 31, 20, 12, 8, 4, 2].map(function (v) { return v / 128; });
  var SKIP = [1, 2, 2, 3, 4, 6, 8, 8, 8, 8];          // distance fade: draw every Nth pixel
  var LWALL = [[16, 27, 38, 64, 114, 64, 136, 27]], RWALL = [[16, 229, 38, 192, 114, 192, 136, 229]];
  var FWALL = [[38, 64, 38, 192], [114, 64, 114, 192]];
  var LPASS = [[38, 29, 38, 64, 114, 64, 114, 27], [16, 27, 38, 64]], RPASS = [[38, 229, 38, 192, 114, 192, 114, 229], [16, 229, 38, 192]];
  var LDOOR = [[128, 40, 65, 40, 68, 56, 119, 56], [92, 48, 93, 52]], RDOOR = [[128, 216, 65, 216, 68, 200, 119, 200], [92, 208, 93, 204]];
  var FDOOR = [[114, 108, 67, 108, 67, 148, 114, 148], [94, 126, 94, 130]], FOPEN = [[114, 108, 67, 108, 67, 148, 114, 148]];
  var CEIL = [[28, 47, 28, 210]];
  /* extras for our special doors, drawn in the same frame */
  var F_ELEV = [[114, 128, 67, 128], [57, 120, 57, 136, 63, 136, 63, 120, 57, 120]];
  var F_STAIR = [[114, 112, 104, 112, 104, 122, 94, 122, 94, 132, 84, 132, 84, 144, 74, 144]];
  var F_CAFE = [[114, 92, 60, 92, 60, 164, 114, 164], [60, 128, 114, 128], [94, 92, 94, 164], [50, 96, 50, 160, 56, 160, 56, 96, 50, 96]];

  /* the new "monsters": same coordinate frame and style as the Knight and the Spider */
  var BODY = [
    [24, 122, 24, 134, 30, 140, 42, 140, 48, 134, 48, 122, 42, 116, 30, 116, 24, 122],      // head
    [52, 116, 52, 140, 58, 146, 86, 142, 86, 114, 58, 110, 52, 116],                         // torso
    [86, 114, 132, 112, 132, 126, 88, 128], [88, 128, 132, 130, 132, 144, 86, 142],         // legs
    [56, 112, 72, 98, 84, 100], [56, 144, 72, 158, 84, 156],                                // arms
    [34, 124, 34, 126], [34, 132, 34, 134]                                                  // eyes
  ];
  var SPR = {
    ra: BODY.concat([
      [40, 122, 44, 126, 44, 130, 40, 134],                                                 // big, cheerful, fire-drill grin
      [24, 122, 20, 128, 24, 134],                                                          // neat hair
      [52, 122, 68, 128, 52, 134], [68, 124, 68, 132, 76, 132, 76, 124, 68, 124],           // lanyard and ID
      [70, 152, 70, 176, 106, 176, 106, 152, 70, 152], [66, 160, 66, 168],                  // clipboard
      [78, 156, 78, 172], [86, 156, 86, 172], [94, 156, 94, 172]]),
    gault: BODY.slice(0, 4).concat([
      [56, 112, 50, 102, 54, 100], [56, 144, 72, 158, 84, 156],
      [24, 114, 24, 144], [24, 122, 16, 122, 16, 136, 24, 136],                              // ball cap
      [44, 118, 52, 124, 52, 132, 44, 138],                                                  // beard
      [34, 124, 34, 126], [34, 132, 34, 134],
      [58, 122, 86, 122], [58, 128, 86, 128], [58, 134, 86, 134], [66, 112, 66, 144], [76, 112, 76, 144], // flannel
      [40, 84, 40, 114, 66, 114, 66, 84, 40, 84], [36, 92, 36, 106], [36, 92, 40, 92], [36, 106, 40, 106], // boombox
      [48, 90, 48, 94, 58, 94, 58, 90, 48, 90], [48, 104, 48, 108, 58, 108, 58, 104, 48, 104], [40, 112, 22, 100]]),
    checker: [
      [24, 122, 24, 134, 30, 140, 42, 140, 48, 134, 48, 122, 42, 116, 30, 116, 24, 122],
      [52, 116, 52, 140, 58, 146, 92, 150, 92, 108, 58, 110, 52, 116],
      [56, 112, 76, 100, 92, 112], [56, 144, 76, 156, 92, 144],
      [30, 119, 30, 125, 36, 125, 36, 119, 30, 119], [30, 131, 30, 137, 36, 137, 36, 131, 30, 131], // a very long stare
      [27, 118, 29, 126], [27, 138, 29, 130], [43, 124, 43, 132],
      [92, 76, 92, 180, 100, 184, 100, 72, 92, 76], [100, 80, 132, 80], [100, 176, 132, 176],       // folding table
      [84, 96, 84, 112, 92, 112], [80, 148, 80, 168, 92, 168]],                                      // slips and a clipboard
    roommate: [
      [104, 70, 104, 186, 132, 186, 132, 70, 104, 70],                                              // bed
      [104, 80, 92, 96, 88, 120, 92, 150, 104, 176],                                                // lump under the blanket
      [92, 86, 88, 92, 92, 98, 100, 98, 104, 92, 100, 86, 92, 86],                                  // head
      [84, 84, 80, 92, 84, 100], [86, 82, 94, 82], [86, 102, 94, 102],                              // headphones
      [60, 110, 60, 120, 70, 110, 70, 120], [48, 128, 48, 134, 54, 128, 54, 134], [38, 144, 38, 148, 42, 144, 42, 148]] // ZZZ
  };
  var FIXBOX = [[132, 106, 84, 106, 84, 150, 132, 150, 132, 106], [96, 106, 96, 150], [110, 112, 110, 144]];
  var ITEMS = {
    "MEAL CARD": [[122, 118, 122, 138, 130, 138, 130, 118, 122, 118], [125, 121, 125, 127]],
    "MIXTAPE": [[120, 116, 120, 140, 130, 140, 130, 116, 120, 116], [125, 122, 125, 123], [125, 133, 125, 134]],
    "PEN": [[118, 114, 130, 142]], "QUARTERS": [[124, 120, 120, 124, 124, 128, 128, 124, 124, 120]],
    "CHIPS": [[128, 118, 118, 122, 118, 136, 128, 140, 128, 118]]
  };

  function vline1(x0, y0, x1, y1, skip) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    if (Math.abs(x0) > 3000 || Math.abs(x1) > 3000 || Math.abs(y0) > 3000 || Math.abs(y1) > 3000) return;
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy, e2, i = 0;
    for (;;) {
      if (i % skip === 0 && x0 >= 0 && x0 < W && y0 >= 0 && y0 < VIEWH) bits[y0 * W + x0] = 1;
      if (x0 === x1 && y0 === y1) break; i++;
      e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function drawList(list, sc, skip) {            // list: polylines of y,x pairs
    list.forEach(function (pl) {
      var px = null, py = null;
      for (var i = 0; i < pl.length; i += 2) {
        var Y = 76 + (pl[i] - 76) * sc, X = 128 + (pl[i + 1] - 128) * sc;
        if (px !== null) vline1(px, py, X, Y, skip);
        px = X; py = Y;
      }
    });
  }
  function open(ch) { return ch === "." || ch === "D"; }
  function sideList(ch, wall, pass, door) {
    if (ch === ".") return pass;
    if (ch === "#") return wall;
    return door.concat(wall);                      // D, N and the special doors all show as a door in the wall
  }
  function drawScene() {
    var dx = DX[S.f], dy = DY[S.f], lx = dy, ly = -dx, rx = -dy, ry = dx;
    for (var r = 0; r <= 7; r++) {
      var cx = S.x + dx * r, cy = S.y + dy * r, sc = SCL[r], sk = SKIP[r];
      var L = cellAt(S.l, cx + lx, cy + ly), R = cellAt(S.l, cx + rx, cy + ry), F = cellAt(S.l, cx + dx, cy + dy);
      drawList(sideList(L, LWALL, LPASS, LDOOR), sc, sk);
      drawList(sideList(R, RWALL, RPASS, RDOOR), sc, sk);
      if (!open(F)) {
        drawList(F === "#" ? FWALL : FDOOR.concat(FWALL), sc, sk);
        if (F === "V") drawList(F_ELEV, sc, sk); else if (F === "T" || F === "U") drawList(F_STAIR, sc, sk);
        else if (F === "C") drawList(F_CAFE, sc, sk);
      } else if (F === "D") drawList(FOPEN, sc, sk);
      var sp = r === 0 ? 1 : sc;                   // things in your own cell are drawn at arm's length
      var its = S.world.items[key(S.l, cx, cy)];
      if (its) its.forEach(function (n, i) { var pl = ITEMS[n]; if (pl) drawList(pl.map(function (p) { return p.map(function (v, k) { return k % 2 ? v + (i - (its.length - 1) / 2) * 24 : v; }); }), sp, sk); });
      if (r > 0) fixturesAt(S.l, cx, cy).forEach(function () { drawList(FIXBOX, sc, sk); });
      creaturesAt(S.l, cx, cy).forEach(function (c) { drawList(SPR[c.id], sp, r === 0 ? 1 : sk); });
      drawList(CEIL, sc, sk);
      if (!open(F)) break;
    }
  }

  /* ---- 1-bit text (5x7 face on an 8-pixel pitch, like the text area of the original screen) ---- */
  function glyph(ch, x, y, on, thin) {
    var code = ch.charCodeAt(0); if (code < 32 || code > 90) code = 63; var gl = FONT[code - 32], k = thin ? 1 : 2;
    for (var col = 0; col < 5; col++) for (var r = 0; r < 8; r++) if ((gl[col] >> r) & 1)
      for (var a = 0; a < k; a++) { var px = x + col * k + a, py = y + r; if (px >= 0 && px < W && py >= 0 && py < H) bits[py * W + px] = on; }
  }
  /* text is drawn two pixels wide so each dot is a whole artifact pair: clean white letters, no colour fringes */
  function text(str, x, y, on, thin) { if (!thin) x &= ~1; for (var i = 0; i < str.length; i++) glyph(str[i], x + i * (thin ? 8 : 12), y, on === undefined ? 1 : on, thin); }
  function ctext(str, y, on) { var thin = str.length * 12 > W; text(str, Math.round((W - str.length * (thin ? 8 : 12)) / 2), y, on, thin); }
  function big(str, x, y, sc, tint) {             // tint: 0 white, 1 orange (even columns), 2 blue (odd columns)
    var art = env.opts().color === "artifact";
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i); if (code < 32 || code > 90) code = 63; var gl = FONT[code - 32];
      for (var col = 0; col < 5; col++) for (var r = 0; r < 8; r++) if ((gl[col] >> r) & 1)
        for (var a = 0; a < sc; a++) for (var b = 0; b < sc; b++) {
          var px = x + i * 6 * sc + col * sc + a, py = y + r * sc + b;
          if (art && tint && ((px & 1) !== (tint === 1 ? 0 : 1))) continue;
          if (px >= 0 && px < W && py >= 0 && py < H) bits[py * W + px] = 1;
        }
    }
  }
  var HEART = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"], HEARTS = ["0000000", "0110110", "0111110", "0011100", "0001000", "0000000"];
  function drawHud() {
    for (var yy = VIEWH; yy < VIEWH + 8; yy++) for (var xx = 0; xx < W; xx++) bits[yy * W + xx] = 1;   // the white status band
    text(clockStr().replace(" PM", "P") + " " + FACE[S.f][0], 2, VIEWH, 0);
    var left = Math.max(0, Math.floor((CLOSE - S.t) / 60)), rs = left + " MIN"; text(rs, W - 2 - rs.length * 12, VIEWH, 0);
    var h = beat ? HEARTS : HEART;                                                                      // the heart, beating with your hunger
    for (var r = 0; r < 6; r++) for (var c = 0; c < 7; c++) if (h[r][c] === "1") bits[(VIEWH + 1 + r) * W + 121 + c] = 0;
    if (pick) {
      text(pick.verb + " WHAT?", 0, 160, 1);
      var nm = pick.items[pick.i], lab = (pick.items.length > 1 ? "< " : "  ") + nm.slice(0, 15) + (pick.items.length > 1 ? " >" : "");
      text(lab, 0, 172, 1); text("A:OK  B:CANCEL", 0, 184, 1, true); return;
    }
    var rows = S.log.slice(-3).map(function (r) { return r.slice(0, 21); });
    for (var i = 0; i < rows.length; i++) text(rows[i], 0, 160 + (3 - rows.length + i) * 8, 1);
    if (!S.over) text("?" + buf.slice(-20) + (blink ? "_" : " "), 0, 184, 1);
    else if (blink) text("PRESS ENTER", 0, 184, 1);
  }
  function drawPage() {
    for (var i = 0; i < S.page.length; i++) ctext(S.page[i], 6 + i * 8, 1);
  }
  function drawTitle() {
    var t = "GO SWILL?"; big(t, Math.round((W - t.length * 24) / 2), 16, 4, 1);
    ctext("A DORM-LIFE ADVENTURE", 66, 1);
    ctext("WALLACE COMPLEX", 84, 1); ctext("UNIVERSITY OF IDAHO", 96, 1); big("FALL 1991", Math.round((W - 9 * 12) / 2), 108, 2, 2);
    ctext("THE CAFETERIA CLOSES AT 6:30", 140, 1); ctext("TYPE COMMANDS. PRESS ENTER.", 152, 1);
    if (blink) ctext("PRESS ENTER TO START", 172, 1);
  }
  function draw() {
    bits.fill(0);
    if (mode === "title") drawTitle();
    else { if (S.page) drawPage(); else drawScene(); drawHud(); }
    dirty = false; env.present();
  }

  /* ---------------------------------------------------------------- input */
  function handleKey(e) {
    var k = e.key;
    if (mode === "title") { if (k === "Enter" || k === " ") { mode = "play"; reset(); dirty = true; env.beep(660, 100); return true; } return k.length === 1 || k.indexOf("Arrow") === 0; }
    if (S.over) { if (k === "Enter") { reset(); dirty = true; return true; } return false; }
    if (S.page) { S.page = null; dirty = true; if (k === "Enter" && !buf) return true; }
    if (k === "Enter") { var l = buf; buf = ""; submit(l); flush(); dirty = true; return true; }
    if (k === "Backspace") { buf = buf.slice(0, -1); dirty = true; return true; }
    if (k === "Escape") { buf = ""; dirty = true; return true; }
    if (!buf) {
      var m = { ArrowUp: "M", ArrowLeft: "TL", ArrowRight: "TR", ArrowDown: "TA" }[k];
      if (m) { submit(m); flush(); return true; }
    }
    if (k.length === 1 && /[A-Za-z0-9 ?'.,!\-]/.test(k) && buf.length < 20) { buf += k.toUpperCase(); dirty = true; env.click(1200, 12, .15); return true; }
    return k.length === 1 || k.indexOf("Arrow") === 0;
  }

  /* ---------------------------------------------------------------- gamepad */
  function runCmd(line) { if (S.page) S.page = null; submit(line); flush(); dirty = true; }
  function floorItems() { return (S.world.items[key(S.l, S.x, S.y)] || []).slice(); }
  function openPick(verb, items) {
    if (!items.length) { runCmd(verb === "GET" ? "GET" : verb); return; }
    if (items.length === 1 && verb !== "USE" && verb !== "GIVE") { runCmd(verb + " " + items[0]); return; }
    pick = { verb: verb, items: items, i: 0 }; dirty = true; env.click(900, 15, .15);
  }
  function pad(b) {                         // b: up down left right a b x y lb rb lt rt back start stick
    if (mode === "title") { if (b === "a" || b === "start") { mode = "play"; reset(); dirty = true; env.beep(660, 100); } return; }
    if (S.over) { if (b === "a" || b === "start") { reset(); dirty = true; } return; }
    if (pick) {
      if (b === "left" || b === "up") pick.i = (pick.i + pick.items.length - 1) % pick.items.length;
      else if (b === "right" || b === "down") pick.i = (pick.i + 1) % pick.items.length;
      else if (b === "a") { var cmd = pick.verb + " " + pick.items[pick.i]; pick = null; runCmd(cmd); return; }
      else if (b === "b") pick = null;
      dirty = true; env.click(1200, 10, .12); return;
    }
    if (S.page) { S.page = null; dirty = true; return; }
    switch (b) {
      case "up": return runCmd("M");
      case "left": return runCmd("TL");
      case "right": return runCmd("TR");
      case "down": return runCmd("TA");
      case "a": return openPick("GET", floorItems());
      case "b": return openPick("USE", S.inv.slice());
      case "x": return runCmd("E");
      case "y": return runCmd("TALK");
      case "lb": return openPick("GIVE", S.inv.slice());
      case "rb": return runCmd("KNOCK");
      case "lt": return runCmd("EAT");
      case "rt": return runCmd("INV");
      case "back": return runCmd("HELP");
      case "stick": return runCmd("WAIT");
    }
  }
  var BTN = { 12: "up", 13: "down", 14: "left", 15: "right", 0: "a", 1: "b", 2: "x", 3: "y", 4: "lb", 5: "rb", 6: "lt", 7: "rt", 8: "back", 9: "start", 10: "stick", 11: "stick" };
  function pollPad(ts) {
    if (!navigator.getGamepads) return;
    var gps = navigator.getGamepads(), gp = null;
    for (var i = 0; i < gps.length; i++) if (gps[i] && gps[i].connected) { gp = gps[i]; break; }
    if (!gp) return;
    var down = {};
    for (var n in BTN) if (gp.buttons[n] && gp.buttons[n].pressed) down[BTN[n]] = 1;
    var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    if (ay < -.6) down.up = 1; if (ay > .6) down.down = 1; if (ax < -.6) down.left = 1; if (ax > .6) down.right = 1;
    for (var b in down) {
      var held = padPrev[b], rep = /^(up|down|left|right)$/.test(b);
      if (!held) { padNext[b] = ts + 380; pad(b); }
      else if (rep && ts > padNext[b]) { padNext[b] = ts + 170; pad(b); }
    }
    for (var k in padPrev) if (!down[k]) delete padPrev[k];
    for (var d in down) padPrev[d] = 1;
  }

  reset();
  return {
    start: function () { mode = "title"; reset(); buf = ""; dirty = true; draw(); },
    key: handleKey,
    pad: pad,
    tick: function (ts) {
      pollPad(ts);
      if (ts - lastBlink > 500) { lastBlink = ts; blink ^= 1; dirty = true; }
      if (mode === "play" && !S.over) {
        var iv = 1100 - hunger() * 70;
        if (!beat && ts - lastBeat > iv) { beat = 1; lastBeat = ts; beatOff = ts + 130; dirty = true; env.click(70, 45, .3); }
        else if (beat && ts > beatOff) { beat = 0; dirty = true; }
      }
      if (dirty) draw();
    },
    render: function () { draw(); },
    debug: function () { return { l: S.l, x: S.x, y: S.y, f: S.f, t: S.t, inv: S.inv.slice(), over: S.over, flags: Object.assign({}, S.flags), log: S.log.slice(-8), mode: mode }; }
  };
};
})();
