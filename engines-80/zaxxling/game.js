
(function () {
"use strict";
var FONT = ("0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 " +
  "2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 " +
  "1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 " +
  "0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 " +
  "7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E " +
  "7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43").split(" ").map(function (h) {
  var a = []; for (var i = 0; i < 10; i += 2) a.push(parseInt(h.substr(i, 2), 16)); return a; });
var W = 256, H = 192, cv = document.getElementById("c"), ctx = cv.getContext("2d", { willReadFrequently: true });
var BLK = "#000000", WHT = "#faf8f0", ORG = "#ee7024", BLU = "#3494ff";
var PALQ = [[0, 0, 0], [250, 248, 240], [238, 112, 36], [52, 148, 255]], PALC = [BLK, WHT, ORG, BLU];
var ZS = 24, XMAX = 64, YMAX = 30, SPZ = 150;

function P(x, y, z) { return [22 + (x + z), 118 + (x - z) * 0.5 - y * 1.1]; }

/* ---------------- state ---------------- */
var mode = "title", paused = false, muted = false;
var score = 0, hi = 0, lives = 3, level = 0, fuel = 100, speed = 40, dist = 0, coreOn = false, nextSpawn = 30, sinceFuel = 0;
var ship = { x: 32, y: 12, vx: 0, vy: 0 }, dead = 0, inv = 0, fireT = 0, time = 0, msg = "", msgT = 0;
var E = [], PB = [], EB = [], FX = [];
try { hi = +localStorage.getItem("zaxxling.hi") || 0; } catch (e) {}

function rnd(a, b) { return a + Math.random() * (b - a); }

/* ---------------- sound ---------------- */
var ac = null, master = null;
function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .18; master.connect(ac.destination); } catch (e) {} } if (ac && ac.state === "suspended") ac.resume(); }
function tone(f0, f1, dur, type, vol) {
  if (!ac || muted) return; var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = type || "square"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol || .5, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
}
function boom(dur, vol) {
  if (!ac || muted) return; var n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
  var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = vol || .8; s.connect(g); g.connect(master); s.start();
}

/* ---------------- input ---------------- */
var keys = {}, padFire = false, padStartPrev = false;
window.addEventListener("keydown", function (e) {
  var k = e.key; if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].indexOf(k) >= 0) e.preventDefault();
  audio(); if (e.repeat) { keys[k] = true; return; } keys[k] = true;
  if (k === "p" || k === "P" || k === "Escape") { if (mode === "play") paused = !paused; }
  else if (k === "m" || k === "M") muted = !muted;
  else if (k === "Enter" || k === " " || k === "f" || k === "F") fireEdge();
});
window.addEventListener("keyup", function (e) { keys[e.key] = false; });
function fireEdge() { if (mode === "title") start(); else if (mode === "over") start(); }
function inp() {
  var gx = 0, gy = 0, fire = !!(keys[" "] || keys["f"] || keys["F"] || keys["Enter"] || keys["z"] || keys["Z"]);
  if (keys.ArrowLeft || keys.a || keys.A) gx -= 1; if (keys.ArrowRight || keys.d || keys.D) gx += 1;
  if (keys.ArrowUp || keys.w || keys.W) gy += 1; if (keys.ArrowDown || keys.s || keys.S) gy -= 1;
  var gps = navigator.getGamepads ? navigator.getGamepads() : [];
  for (var i = 0; i < gps.length; i++) { var g = gps[i]; if (!g || !g.connected) continue;
    var ax = g.axes[0] || 0, ay = g.axes[1] || 0; if (Math.abs(ax) > .3) gx += ax; if (Math.abs(ay) > .3) gy -= ay;
    if (g.buttons[14] && g.buttons[14].pressed) gx -= 1; if (g.buttons[15] && g.buttons[15].pressed) gx += 1;
    if (g.buttons[12] && g.buttons[12].pressed) gy += 1; if (g.buttons[13] && g.buttons[13].pressed) gy -= 1;
    var f = [0, 1, 2, 5, 7].some(function (b) { return g.buttons[b] && g.buttons[b].pressed; });
    if (f && !padFire) { audio(); fireEdge(); } padFire = f; if (f) fire = true;
    var st = !!(g.buttons[9] && g.buttons[9].pressed); if (st && !padStartPrev) { if (mode === "play") paused = !paused; else fireEdge(); } padStartPrev = st;
  }
  return { x: Math.max(-1, Math.min(1, gx)), y: Math.max(-1, Math.min(1, gy)), fire: fire };
}

/* ---------------- spawning ---------------- */
function ent(k, x0, x1, y0, y1, z, d, hp) { var e = { k: k, x0: x0, x1: x1, y0: y0, y1: y1, z: z, d: d, hp: hp || 0, t: rnd(0, 3), ph: rnd(0, 6.28) }; E.push(e); return e; }
function spawnWall() {
  var gw = Math.max(12, 19 - level * 1.5), gh = 15, gx = rnd(3, XMAX - gw - 3), gy = rnd(3, YMAX - gh - 1), z = SPZ, H = 34;
  ent("wall", 0, gx, 0, H, z, 4); ent("wall", gx + gw, XMAX, 0, H, z, 4);
  if (gy > 0.5) ent("wall", gx, gx + gw, 0, gy, z, 4); ent("wall", gx, gx + gw, gy + gh, H, z, 4);
}
function spawnTurrets() { var n = 2 + (Math.random() < .5 ? 1 : 0); for (var i = 0; i < n; i++) { var x = rnd(6, XMAX - 6); ent("turret", x - 2, x + 2, 0, 3.2, SPZ + i * 14, 4, 1); } }
function spawnFuel() { var x = rnd(8, XMAX - 8); ent("fuel", x - 2.2, x + 2.2, 0, 6.5, SPZ, 4, 1); sinceFuel = 0; }
function spawnPlanes() { var n = 3, x = rnd(10, XMAX - 10), y = rnd(8, YMAX - 4); for (var i = 0; i < n; i++) { var e = ent("plane", x - 3.5, x + 3.5, y - 1.5, y + 1.5, SPZ + i * 12, 5, 1); e.bx = x + (i - 1) * 9; e.by = y; e.x0 = e.bx - 3.5; e.x1 = e.bx + 3.5; } }
function spawnCore() { ent("core", 20, 44, 0, 18, SPZ, 9, 10 + level * 2).fire = 1.2; coreOn = true; }
function spawnPattern() {
  sinceFuel++; var r = Math.random();
  if (sinceFuel >= 3 || fuel < 40 && sinceFuel >= 1 && r < .6) spawnFuel();
  else if (r < .34) spawnWall(); else if (r < .56) spawnTurrets(); else if (r < .84) spawnPlanes(); else spawnWall();
}

/* ---------------- game flow ---------------- */
function resetShip() { ship.x = 32; ship.y = 12; ship.vx = ship.vy = 0; inv = 2.6; }
function start() {
  audio(); score = 0; lives = 3; level = 0; fuel = 100; dist = 0; coreOn = false; nextSpawn = 40; sinceFuel = 0; speed = 40;
  E = []; PB = []; EB = []; FX = []; dead = 0; resetShip(); mode = "play"; paused = false; flash("LEVEL 1");
}
function flash(m) { msg = m; msgT = 2.2; }
function die(why) {
  if (dead > 0 || inv > 0) return; dead = 1.5; boom(.9, .9); tone(300, 40, .8, "sawtooth", .5);
  FX.push({ x: ship.x, y: ship.y, z: ZS, t: 0, big: 1 }); msg = why; msgT = 1.6; lives--;
}
function gameOver() { mode = "over"; if (score > hi) { hi = score; try { localStorage.setItem("zaxxling.hi", hi); } catch (e) {} } }
function boxHit(a, x0, x1, y0, y1, z0, z1) { return a.x0 < x1 && a.x1 > x0 && a.y0 < y1 && a.y1 > y0 && a.z < z1 && a.z + a.d > z0; }
function blow(e, pts) { score += pts; FX.push({ x: (e.x0 + e.x1) / 2, y: (e.y0 + e.y1) / 2, z: e.z + e.d / 2, t: 0 }); boom(.45, .6); tone(500, 90, .25, "square", .35); }

function update(dt) {
  time += dt; var playing = mode === "play";
  speed = 40 + level * 6;
  var inpt = inp();
  if (playing && dead <= 0) {
    var tx = inpt.x * 46, ty = inpt.y * 36;
    ship.vx += (tx - ship.vx) * Math.min(1, dt * 9); ship.vy += (ty - ship.vy) * Math.min(1, dt * 9);
    ship.x = Math.max(4.5, Math.min(XMAX - 4.5, ship.x + ship.vx * dt)); ship.y = Math.max(1.8, Math.min(YMAX, ship.y + ship.vy * dt));
    fireT -= dt; if (inpt.fire && fireT <= 0) { PB.push({ x: ship.x, y: ship.y, z: ZS + 6 }); fireT = .17; tone(900, 380, .1, "square", .22); }
    fuel -= (3 + level * .5) * dt; if (fuel <= 0) { fuel = 0; die("OUT OF FUEL"); }
    inv = Math.max(0, inv - dt);
  } else if (mode === "title") { // attract-mode autopilot: drift about, but line up with the gap of the next wall and fly through it, never into solid wall
    var tx2 = 32 + Math.sin(time * .8) * 18, ty2 = 12 + Math.sin(time * 1.3) * 7, nz = 1e9, k2, q, w2 = null;
    for (k2 = 0; k2 < E.length; k2++) { q = E[k2]; if (q.k === "wall" && q.z + q.d > ZS - 4 && q.z < nz) nz = q.z; }
    if (nz < 100) {
      var gxl = 0, gxr = XMAX, gyl = 0, gyh = 34;
      for (k2 = 0; k2 < E.length; k2++) { q = E[k2]; if (q.k !== "wall" || Math.abs(q.z - nz) > .01) continue;
        if (q.y0 <= 0.01 && q.y1 >= 34) { if (q.x0 <= 0.01) gxl = q.x1; else if (q.x1 >= XMAX - .01) gxr = q.x0; }
        else if (q.y0 <= 0.01) gyl = q.y1; else gyh = q.y0; }
      tx2 = (gxl + gxr) / 2; ty2 = Math.min(YMAX, (gyl + gyh) / 2);
    }
    ship.vx = (tx2 - ship.x) * 4; ship.vy = (ty2 - ship.y) * 4;
    ship.x = Math.max(4.5, Math.min(XMAX - 4.5, ship.x + ship.vx * dt)); ship.y = Math.max(1.8, Math.min(YMAX, ship.y + ship.vy * dt)); }
  if (dead > 0) { dead -= dt; if (dead <= 0) { dead = 0; if (lives <= 0) gameOver(); else { fuel = Math.max(fuel, 70); E = E.filter(function (e) { return e.z > 75 || e.k === "core"; }); EB = []; resetShip(); } } }

  if (coreOn && !E.some(function (q) { return q.k === "core"; })) { coreOn = false; level++; dist = 0; nextSpawn = 60; }
  dist += speed * dt;
  if (mode !== "over") { nextSpawn -= speed * dt;
    if (!coreOn && dist > 1500 + level * 250) spawnCore();
    else if (!coreOn && nextSpawn <= 0) { spawnPattern(); nextSpawn = rnd(44, 74) - level * 3; } }
  var i, j, e, b;
  for (i = E.length - 1; i >= 0; i--) { e = E[i]; e.z -= speed * dt; e.t += dt;
    if (e.k === "plane") { e.z -= 22 * dt; e.by += Math.sin(e.t * 2 + e.ph) * 4 * dt; var xx = e.bx + Math.sin(e.t * 1.6 + e.ph) * 10; e.x0 = xx - 3.5; e.x1 = xx + 3.5; e.y0 = e.by - 1.5; e.y1 = e.by + 1.5; }
    if (e.k === "turret" && e.z < 125 && e.z > 20 && mode === "play") { e.fire = (e.fire === undefined ? rnd(.3, 1.6) : e.fire) - dt; if (e.fire <= 0) { e.fire = rnd(1.5, 2.6) - level * .1; shootAt(e); } }
    if (e.k === "core" && e.z < 120 && e.z > 10 && mode === "play") { e.fire -= dt; if (e.fire <= 0) { e.fire = 1.3; shootAt(e, -.25); shootAt(e); shootAt(e, .25); } }
    if (e.z + e.d < -14) { if (e.k === "core") { coreDone(false); } E.splice(i, 1); }
  }
  for (i = PB.length - 1; i >= 0; i--) { b = PB[i]; b.z += 150 * dt; var gone = b.z > 168;
    for (j = 0; j < E.length && !gone; j++) { e = E[j]; if (boxHit(e, b.x - .8, b.x + .8, b.y - .8, b.y + .8, b.z - 3, b.z + 1)) {
      gone = true; if (e.k === "wall") { FX.push({ x: b.x, y: b.y, z: e.z, t: 0, small: 1 }); break; }
      e.hp--; if (e.hp <= 0) { E.splice(j, 1);
        if (e.k === "fuel") { fuel = Math.min(100, fuel + 30); blow(e, 500); flash("FUEL +"); tone(300, 900, .3, "square", .35); }
        else if (e.k === "turret") blow(e, 300); else if (e.k === "plane") blow(e, 100); else if (e.k === "core") { blow(e, 5000); coreDone(true); }
      } else tone(200, 120, .08, "square", .3); } }
    if (gone) PB.splice(i, 1); else b.z = b.z; }
  for (i = EB.length - 1; i >= 0; i--) { b = EB[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (b.z < -12 || b.z > 180 || b.x < -10 || b.x > XMAX + 10 || b.y < -2 || b.y > 50) { EB.splice(i, 1); continue; }
    if (playing && dead <= 0 && Math.abs(b.x - ship.x) < 3.2 && Math.abs(b.y - ship.y) < 3 && Math.abs(b.z - ZS) < 3.5) { EB.splice(i, 1); die("SHOT DOWN"); } }
  if (playing && dead <= 0) for (i = 0; i < E.length; i++) { e = E[i]; if (boxHit(e, ship.x - 4, ship.x + 4, ship.y - 1.8, ship.y + 1.8, ZS - 3, ZS + 3)) { die(e.k === "wall" ? "CRASHED INTO WALL" : "COLLISION"); break; } }
  for (i = FX.length - 1; i >= 0; i--) { FX[i].t += dt; FX[i].z -= speed * dt; if (FX[i].t > (FX[i].big ? 1 : .6)) FX.splice(i, 1); }
  if (msgT > 0) msgT -= dt;
}
function coreDone(killed) { level++; dist = 0; coreOn = false; nextSpawn = 60; flash(killed ? "FORTRESS DESTROYED! LEVEL " + (level + 1) : "LEVEL " + (level + 1)); if (!killed) return; }
function shootAt(e, spread) {
  var sx = (e.x0 + e.x1) / 2, sy = e.y1, sz = e.z, dx = ship.x - sx + (spread || 0) * 40, dy = ship.y - sy, dz = ZS - sz, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, v = 52 + level * 4;
  EB.push({ x: sx, y: sy, z: sz, vx: dx / d * v, vy: dy / d * v, vz: dz / d * v }); tone(300, 160, .12, "sawtooth", .2);
}

/* ---------------- drawing ---------------- */
function poly(pts, fill, stroke) {
  ctx.beginPath(); for (var i = 0; i < pts.length; i++) { var s = P(pts[i][0], pts[i][1], pts[i][2]); if (i) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); } ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}
function box(x0, x1, y0, y1, z0, z1, ct, cz, cx) {
  poly([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], cz, BLK);
  poly([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], cx, BLK);
  poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], ct, BLK);
}
function line3(a, b, c) { var p = P(a[0], a[1], a[2]), q = P(b[0], b[1], b[2]); ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
function floor() {
  var off = dist % 16, z;
  for (z = -16 - off; z < 170; z += 16) { var zz = z + 16; if (zz < -8) continue; line3([0, 0, zz], [XMAX, 0, zz], ORG); }
  line3([0, 0, -8], [0, 0, 170], WHT); line3([XMAX, 0, -8], [XMAX, 0, 170], WHT);
  line3([XMAX / 2, 0, -8], [XMAX / 2, 0, 170], "#3a1c08");
  for (var s = 0; s < 24; s++) { var sx = (s * 97 + Math.floor(time * 18 * (1 + s % 3))) % 256, sy = (s * 53) % 70 + 4; ctx.fillStyle = WHT; ctx.fillRect(sx, sy, 1, 1); }
}
function shipPoly(x, y, z0, c, s) {
  poly([[x, y, z0 + 9], [x - 8, y, z0 - 4], [x, y, z0 - 1.5], [x + 8, y, z0 - 4]], c, s);
}
function drawShip() {
  if (dead > 0) return; if (inv > 0 && Math.floor(time * 12) % 2) return;
  var x = ship.x, y = ship.y;
  if (y > 1.5) { line3([x, 0, ZS], [x, y, ZS], BLU); shipPoly(x, 0, ZS, BLU); }
  shipPoly(x, y, ZS, WHT, BLK); poly([[x, y, ZS - 3], [x, y + 6, ZS - 4.5], [x, y, ZS + 3]], ORG, BLK);
}
function drawEnt(e) {
  var c = (e.x0 + e.x1) / 2;
  if (e.k === "wall") box(e.x0, e.x1, e.y0, e.y1, e.z, e.z + e.d, WHT, ORG, BLU);
  else if (e.k === "turret") { box(e.x0, e.x1, e.y0, e.y1, e.z, e.z + e.d, WHT, BLU, ORG); box(c - .8, c + .8, e.y1, e.y1 + 1.6, e.z + 1.2, e.z + 2.8, ORG, WHT, BLU); }
  else if (e.k === "fuel") box(e.x0, e.x1, e.y0, e.y1, e.z, e.z + e.d, ORG, WHT, BLU);
  else if (e.k === "core") { box(e.x0, e.x1, e.y0, e.y1, e.z, e.z + e.d, BLU, WHT, ORG); box(c - 5, c + 5, e.y1, e.y1 + 7, e.z + 2, e.z + 7, ORG, BLU, WHT); }
  else if (e.k === "plane") { var y = (e.y0 + e.y1) / 2, z = e.z + 2;
    shipPoly(c, 0, z, BLU); line3([c, 0, z], [c, y, z], BLU);
    poly([[c, y, z - 5], [c - 5.5, y, z + 3], [c, y, z + 1], [c + 5.5, y, z + 3]], ORG, WHT); }
}
function drawFX(f) {
  var s = P(f.x, f.y, f.z), r = (f.small ? 2 : 3) + f.t * (f.big ? 30 : 16), k = Math.floor(f.t * 14) % 2;
  ctx.fillStyle = k ? WHT : ORG; ctx.beginPath(); ctx.arc(s[0], s[1], r, 0, 6.3); ctx.fill();
  ctx.fillStyle = k ? ORG : WHT; ctx.beginPath(); ctx.arc(s[0], s[1], r * .55, 0, 6.3); ctx.fill();
}
function quantize() {
  var im = ctx.getImageData(0, 0, W, H), d = im.data, n = d.length, i, bi, bd, k, dr, dg, db, dd;
  for (i = 0; i < n; i += 4) { bd = 1e9; bi = 0;
    for (k = 0; k < 4; k++) { dr = d[i] - PALQ[k][0]; dg = d[i + 1] - PALQ[k][1]; db = d[i + 2] - PALQ[k][2]; dd = dr * dr + dg * dg + db * db; if (dd < bd) { bd = dd; bi = k; } }
    d[i] = PALQ[bi][0]; d[i + 1] = PALQ[bi][1]; d[i + 2] = PALQ[bi][2]; d[i + 3] = 255; }
  ctx.putImageData(im, 0, 0);
}
function glyph(ch, x, y, c, s) {
  var code = ch.charCodeAt(0); if (code < 32 || code > 90) code = 63; var gl = FONT[code - 32]; ctx.fillStyle = c;
  for (var col = 0; col < 5; col++) for (var r = 0; r < 7; r++) if ((gl[col] >> r) & 1) ctx.fillRect(x + col * s, y + r * s, s, s);
}
function text(str, x, y, c, s) { s = s || 1; for (var i = 0; i < str.length; i++) glyph(str[i], x + i * 6 * s, y, c, s); }
function ctext(str, y, c, s) { s = s || 1; text(str, Math.round((W - str.length * 6 * s) / 2), y, c, s); }
function pad(n, w) { n = String(n); while (n.length < w) n = "0" + n; return n; }
function hud() {
  text("SCORE " + pad(score, 6), 4, 3, WHT); var h = "HI " + pad(Math.max(hi, score), 6); text(h, W - 4 - h.length * 6, 3, ORG);
  text("FUEL", 4, 182, WHT); ctx.fillStyle = WHT; ctx.fillRect(30, 181, 62, 9); ctx.fillStyle = BLK; ctx.fillRect(31, 182, 60, 7);
  ctx.fillStyle = fuel < 25 && Math.floor(time * 6) % 2 ? BLU : ORG; ctx.fillRect(31, 182, Math.round(60 * fuel / 100), 7);
  text("SHIPS " + Math.max(0, lives), 104, 182, WHT); var lv = "LEVEL " + (level + 1); text(lv, W - 4 - lv.length * 6, 182, WHT);
  text("ALT", 4, 24, WHT); ctx.fillStyle = WHT; ctx.fillRect(10, 34, 3, 92); ctx.fillStyle = BLK; ctx.fillRect(11, 35, 1, 90);
  var my = 124 - Math.round(ship.y / YMAX * 88); ctx.fillStyle = ORG; ctx.fillRect(5, my - 1, 13, 3);
}
function draw() {
  ctx.fillStyle = BLK; ctx.fillRect(0, 0, W, H);
  floor();
  var list = [], i;
  for (i = 0; i < E.length; i++) { var e = E[i]; if (e.z < SPZ + 40) list.push({ k: (e.z + e.d / 2) - (e.x0 + e.x1) / 2, f: drawEnt, a: e }); }
  if (dead <= 0) list.push({ k: ZS - ship.x, f: drawShip });
  for (i = 0; i < PB.length; i++) list.push({ k: PB[i].z - PB[i].x, f: drawPB, a: PB[i] });
  for (i = 0; i < EB.length; i++) list.push({ k: EB[i].z - EB[i].x, f: drawEB, a: EB[i] });
  list.sort(function (a, b) { return b.k - a.k; });
  for (i = 0; i < list.length; i++) list[i].f(list[i].a);
  for (i = 0; i < FX.length; i++) drawFX(FX[i]);
  quantize();
  hud();
  if (msgT > 0 && mode === "play") ctext(msg, 60, Math.floor(time * 8) % 2 ? WHT : ORG, 1);
  if (mode === "title") { ctext("ZAXXLING!", 36, ORG, 4); ctext("ZAXXLING!", 34, WHT, 4); ctext("ENGINES-80 TAPE 002", 76, BLU, 1);
    if (Math.floor(time * 2) % 2) ctext("PRESS FIRE", 120, WHT, 2); ctext("ARROWS: FLY   SPACE: FIRE", 150, ORG, 1); }
  if (mode === "over") { ctext("GAME OVER", 70, WHT, 3); if (Math.floor(time * 2) % 2) ctext("PRESS FIRE", 112, ORG, 2); }
  if (paused) { ctext("PAUSED", 80, WHT, 3); }
}
function drawPB(b) { var a = P(b.x, b.y, b.z), c = P(b.x, b.y, b.z - 4); ctx.strokeStyle = WHT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
  var g = P(b.x, 0, b.z); ctx.fillStyle = BLU; ctx.fillRect(Math.round(g[0]), Math.round(g[1]), 1, 1); }
function drawEB(b) { var s = P(b.x, b.y, b.z); ctx.fillStyle = Math.floor(time * 14) % 2 ? ORG : WHT; ctx.fillRect(Math.round(s[0]) - 1, Math.round(s[1]) - 1, 3, 3); }

var last = 0;
function frame(ts) { var dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; if (!paused) update(dt); draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__z = { get: function () { return { mode: mode, score: score, lives: lives, fuel: fuel, level: level, ents: E.length, ship: ship, dead: dead, coreOn: coreOn, dist: dist, nextSpawn: nextSpawn, paused: paused, msg: msg }; }, start: start, E: function () { return E; } };
})();
