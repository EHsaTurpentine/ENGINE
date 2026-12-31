-- CHOPPERINGLING! for Playdate. ENGINE2 1978-style helicopter convoy game (the Odyssey2 never had one).
-- Port of the browser build: same rules, same one-voice sound patterns (rendered to wavs). Nothing taken from any ROM.
-- D-pad LEFT/RIGHT (or turn the CRANK): fly and face that way.  UP/DOWN: climb and dive.  A or B: fire.  Menu button: SELECT GAME.
-- Plain Lua only: no setPattern, no polygons, no <const>. Sprites are built from fillRect.

import "CoreLibs/graphics"
import "engine2"
import "sprites"

local pd = playdate
local gfx = playdate.graphics
local floor, abs, sqrt, sin, cos, min, max = math.floor, math.abs, math.sqrt, math.sin, math.cos, math.min, math.max

pd.display.setRefreshRate(50)
local OX = 30                       -- the console picture is 340 wide; centred on the 400 wide screen
local FW, FH = 340, 240             -- playfield (the console's 250 rows are trimmed to the Playdate's 240)
local WW, ROAD, SKYTOP = 1020, 226, 48
local function clamp(v, a, b) if v < a then return a elseif v > b then return b end return v end
local function rnd(n) return math.random(0, n - 1) end
local function rf() return math.random() end
local function md(x) return x % WW end
local function wd(d) return (d + WW / 2) % WW - WW / 2 end
local function pad5(n) return string.format("%05d", min(99999, n)) end
local function px(x) return floor(x + .5) end

-- ---------------------------------------------------------------- sound: one voice, the console's patterns (rendered to wavs)
local VO = {}
for _, n in ipairs({ "fire", "hit", "boomS", "boomM", "boomL", "heliBoom", "drop", "chop1", "chop2", "ext", "clear", "over", "start" }) do
  local ok, p = pcall(pd.sound.sampleplayer.new, "sounds/" .. n)
  if ok and p then VO[n] = p end
end
local voice = nil
local function stopVoice() if voice then voice:stop() end voice = nil end
local function voiceBusy() return voice ~= nil and voice:isPlaying() end
local function fx(name)               -- a new effect takes the voice
  local p = VO[name]
  if not p then return end
  if voice then voice:stop() end
  p:play(); voice = p
end
local function soft(name)             -- rotor chop: only when the voice is free
  local p = VO[name]
  if not p or voiceBusy() then return end
  p:play(); voice = p
end

-- ---------------------------------------------------------------- bitmaps (white pixels on clear, built from fillRect)
local function strImage(rows, s)
  local h, w = #rows, #rows[1]
  local img = gfx.image.new(w * s, h * s, gfx.kColorClear)
  gfx.pushContext(img)
  gfx.setColor(gfx.kColorWhite)
  for r = 1, h do
    local row = rows[r]
    for c = 1, w do
      if row:sub(c, c) == "#" then gfx.fillRect((c - 1) * s, (r - 1) * s, s, s) end
    end
  end
  gfx.popContext()
  return img
end
local function flip(row) return row:reverse() end
local function flipRows(rows) local o = {}; for i, r in ipairs(rows) do o[i] = flip(r) end return o end
local function withRotor(rows, rot)       -- row 1 is the rotor; swap in the animated one
  local o = { rot }
  for i = 2, #rows do o[i] = rows[i] end
  return o
end
-- index [dir][rot]  dir: 1 right, 2 left   rot: 1 A, 2 B
local HELI, GUN = { {}, {} }, { {}, {} }
for rot = 1, 2 do
  local ra = (rot == 1) and SPR.rotA or SPR.rotB
  HELI[1][rot] = strImage(withRotor(SPR.heli, ra), 2)
  HELI[2][rot] = strImage(flipRows(withRotor(SPR.heli, ra)), 2)
  GUN[1][rot] = strImage(withRotor(SPR.gun, ra), 2)
  GUN[2][rot] = strImage(flipRows(withRotor(SPR.gun, ra)), 2)
end
local JET = { strImage(SPR.jet, 2), strImage(flipRows(SPR.jet), 2) }
local TRK = strImage(SPR.trk, 2)
local BOMB = strImage(SPR.bomb, 2)
local LIFE = strImage(SPR.life, 2)

-- ---------------------------------------------------------------- the ridge line (same seeded generator as the browser build)
local RIDGE = { {}, {} }
do
  local s = 1978
  local function r() s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 end
  for L = 0, 1 do
    local h = 14 + r() * 10
    for i = 1, 170 do
      h = h + (r() - .5) * (L == 1 and 16 or 12)
      h = clamp(h, 6, (L == 1) and 22 or 34)
      RIDGE[L + 1][i] = floor(h / 4 + .5) * 4
    end
  end
  for L = 1, 2 do
    local a = RIDGE[L]
    for k = 0, 11 do a[170 - k] = floor((a[170 - k] * (k / 12) + a[1] * (1 - k / 12)) / 4 + .5) * 4 end
  end
end

-- ---------------------------------------------------------------- save
local HI, HIN = 0, 0
do
  local ok, d = pcall(pd.datastore.read)
  if ok and d then HI = d.hi or 0; HIN = d.hin or 0 end
end
local function saveHi() pcall(pd.datastore.write, { hi = HI, hin = HIN }) end

-- ---------------------------------------------------------------- state
local S = { mode = "boot", t = 0, sel = 1, intro = 0, f = 0, n = 1 }
local W = nil
local IN = { l = false, r = false, u = false, d = false, f = false, fe = false }
local AUTOBOT = false
local botT, botIn = 0, nil

local function mkPlayer() return { score = 0, lives = 3, wave = 0, nxt = 5000, tn = 3 } end
local function curP() return W.pl[W.cur + 1] end
local function alive(p) return p.lives > 0 and p.tn > 0 end
local function mult() return (W.n == 3) and 2 or 1 end

local function setupWave(p)
  local v = p.wave
  W.queue = { b = min(8, 2 + v), g = (v >= 2) and min(5, floor(v / 2) + ((v > 2) and 1 or 0)) or 0 }
  W.spawnT = 90; W.ebul = {}; W.bombs = {}
end
local function loadPlayer(i)
  W.cur = i
  local p = W.pl[i + 1]
  W.bul = {}; W.ebul = {}; W.en = {}; W.bombs = {}; W.part = {}; W.craters = {}; W.trucks = {}; W.waveT = 0
  for k = 0, p.tn - 1 do W.trucks[#W.trucks + 1] = { x = md(300 - k * 30), f = 0 } end
  if p.wave == 0 then p.wave = 1 end
  setupWave(p)
  W.heli = { x = md(310), y = 110, vx = 0, vy = 0, dir = 1, inv = 120 }
  W.respT = 0; W.after = nil; W.cam = md(W.heli.x - 170)
  W.msg = { text = ((W.n == 2) and ("PLAYER " .. (i + 1) .. "  ") or "") .. "WAVE " .. p.wave, t = 110 }
end
local function newGame(n)
  stopVoice()
  S.mode = "play"; S.n = n; S.f = 0
  W = { n = n, cur = 0, f = 0, pl = { mkPlayer(), mkPlayer() }, heli = nil, bul = {}, ebul = {}, en = {}, bombs = {}, trucks = {},
        part = {}, craters = {}, cam = 0, msg = nil, over = false, overT = 0, respT = 0, waveT = 0, spawnT = 0,
        queue = { b = 0, g = 0 }, fireCd = 0, chop = 0, chopN = 0, after = nil }
  if n ~= 2 then W.pl[2] = nil end
  loadPlayer(0)
  fx("start")
end

local function addScore(p, n)
  p.score = p.score + n * mult()
  if p.score >= p.nxt then p.nxt = p.nxt + 5000; p.lives = p.lives + 1; fx("ext"); W.msg = { text = "EXTRA HELICOPTER", t = 80 } end
end
local function burst(x, y, n, sp)
  for i = 1, n do
    local a = rf() * 6.283
    local s = rf() * (sp or 2.2)
    W.part[#W.part + 1] = { x = x, y = y, vx = cos(a) * s, vy = sin(a) * s, t = 22 + rnd(24) }
  end
end
local function indexOf(t, v) for i = 1, #t do if t[i] == v then return i end end return nil end
local function hitBox(a, b, rx, ry) return abs(wd(a.x - b.x)) < rx and abs(a.y - b.y) < ry end

local function gameOverNow()
  W.over = true; W.overT = 0; W.heli = nil
  local best = W.pl[1].score
  if W.pl[2] and W.pl[2].score > best then best = W.pl[2].score end
  if W.n == 3 then if best > HIN then HIN = best end else if best > HI then HI = best end end
  saveHi(); fx("over")
end
local function endTurn()
  local p = curP()
  if W.n == 2 and alive(W.pl[2 - W.cur]) then W.respT = max(W.respT, 100); W.after = "switch"
  elseif not alive(p) then W.respT = max(W.respT, 90); W.after = "over" end
end
local function killEnemy(e, byBullet)
  local p = curP()
  local i = indexOf(W.en, e)
  if not i then return end
  table.remove(W.en, i)
  if byBullet then addScore(p, (e.k == "b") and 100 or 200) end
  burst(e.x, e.y, (e.k == "b") and 12 or 16, 2.8)
  fx((e.k == "b") and "boomM" or "boomL")
end
local function killTruck(t)
  local p = curP()
  local i = indexOf(W.trucks, t)
  if not i then return end
  table.remove(W.trucks, i); p.tn = #W.trucks
  burst(t.x, ROAD - 6, 22, 3); burst(t.x, ROAD - 6, 10, 2.4); fx("boomL")
  W.msg = { text = (p.tn > 0) and "TRUCK LOST" or "CONVOY LOST", t = 90 }
  if p.tn == 0 then endTurn() end
end
local function killHeli()
  local p, h = curP(), W.heli
  if not h then return end
  burst(h.x, h.y, 30, 3.2); fx("heliBoom")
  W.heli = nil; p.lives = p.lives - 1; W.respT = 120; W.after = "lost"
end
local function toSelect() stopVoice(); S.mode = "menu" end

local function spawnEnemy()
  local h = W.heli
  local cx = h and h.x or (W.trucks[1] and W.trucks[1].x or 300)
  local side = (rf() < .5) and -1 or 1
  local x = md(cx + side * (215 + rnd(50)))
  local q = W.queue
  local bomber = q.b > 0 and (q.g == 0 or rf() < .6)
  if bomber then
    q.b = q.b - 1
    local lane = 62 + rnd(90)
    W.en[#W.en + 1] = { k = "b", x = x, y = 62 + rnd(90), lane = lane, dir = -side, cool = 40 + rnd(40), tg = nil, f = 0 }
  else
    q.g = q.g - 1
    W.en[#W.en + 1] = { k = "g", x = x, y = 70 + rnd(90), dir = -side, cd = 80 + rnd(60), f = 0 }
  end
end

-- ---------------------------------------------------------------- input
local function readInput()
  if AUTOBOT and S.mode == "play" then
    botT = botT - 1
    if botT <= 0 or not botIn then
      botT = rnd(30) + 8
      botIn = { l = rf() < .35, r = rf() < .35, u = rf() < .3, d = rf() < .3, f = rf() < .7 }
    end
    IN.l, IN.r, IN.u, IN.d, IN.f = botIn.l, botIn.r, botIn.u, botIn.d, botIn.f
    IN.fe = rf() < .25
    return
  end
  IN.l = pd.buttonIsPressed(pd.kButtonLeft); IN.r = pd.buttonIsPressed(pd.kButtonRight)
  IN.u = pd.buttonIsPressed(pd.kButtonUp); IN.d = pd.buttonIsPressed(pd.kButtonDown)
  IN.f = pd.buttonIsPressed(pd.kButtonA) or pd.buttonIsPressed(pd.kButtonB)
  IN.fe = pd.buttonJustPressed(pd.kButtonA) or pd.buttonJustPressed(pd.kButtonB)
  -- the crank flies the helicopter: wind it forward to fly right, back to fly left
  local ch = pd.getCrankChange()
  if ch ~= ch then ch = 0 end
  if ch > 1.5 then IN.r = true elseif ch < -1.5 then IN.l = true end
end

-- ---------------------------------------------------------------- one console step (60 a second)
local function update()
  local p = curP()
  S.f = S.f + 1; W.f = W.f + 1
  if W.msg then W.msg.t = W.msg.t - 1; if W.msg.t <= 0 then W.msg = nil end end
  for i = #W.part, 1, -1 do
    local q = W.part[i]
    q.x = q.x + q.vx; q.y = q.y + q.vy; q.vx = q.vx * .985; q.vy = q.vy * .985; q.t = q.t - 1
    if q.t <= 0 then table.remove(W.part, i) end
  end
  if W.over then
    W.overT = W.overT + 1
    if W.overT > 90 and IN.fe then toSelect() end
    return
  end
  local spd = min(2.2, 1.05 + .07 * p.wave)
  -- convoy rolls along the road
  for _, t in ipairs(W.trucks) do t.x = md(t.x + .3); t.f = t.f + 1 end
  -- helicopter
  local h = W.heli
  if h then
    local L, R, U, D = IN.l, IN.r, IN.u, IN.d
    if L and not R then h.dir = -1; h.vx = max(-3.3, h.vx - .1)
    elseif R and not L then h.dir = 1; h.vx = min(3.3, h.vx + .1)
    else h.vx = h.vx * .985 end
    if U and not D then h.vy = -1.5 elseif D and not U then h.vy = 1.5 else h.vy = 0 end
    h.x = md(h.x + h.vx); h.y = clamp(h.y + h.vy, SKYTOP + 6, ROAD - 18)
    if h.inv > 0 then h.inv = h.inv - 1 end
    if W.fireCd > 0 then W.fireCd = W.fireCd - 1 end
    if IN.f and W.fireCd <= 0 and #W.bul < 4 then
      W.bul[#W.bul + 1] = { x = md(h.x + h.dir * 13), y = h.y + 4, vx = h.dir * 6 + h.vx * .4, t = 38 }
      W.fireCd = 8; fx("fire")
    end
    W.chop = W.chop + 1
    if W.chop >= 7 then W.chop = 0; W.chopN = 1 - W.chopN; soft((W.chopN == 1) and "chop1" or "chop2") end
    local tgt = h.x + h.dir * 42 - 170
    W.cam = md(W.cam + wd(tgt - W.cam) * .1)
  else
    if W.respT > 0 then W.respT = W.respT - 1
    elseif W.after == "switch" then loadPlayer(1 - W.cur)
    elseif W.after == "over" then gameOverNow()
    elseif W.after == "lost" then
      if W.n == 2 and alive(W.pl[2 - W.cur]) then loadPlayer(1 - W.cur)
      elseif p.lives <= 0 or p.tn == 0 then gameOverNow()
      else
        local lead = W.trucks[1] and W.trucks[1].x or 300
        W.heli = { x = md(lead + 10), y = 110, vx = 0, vy = 0, dir = 1, inv = 120 }; W.after = nil
      end
    end
    if W.trucks[1] and not W.heli then W.cam = md(W.cam + wd(W.trucks[1].x - 170 - W.cam) * .05) end
  end
  if W.over then return end
  -- player bullets
  for i = #W.bul, 1, -1 do
    local b = W.bul[i]
    b.x = md(b.x + b.vx); b.t = b.t - 1
    if b.t <= 0 then table.remove(W.bul, i)
    else
      local hit = false
      for _, e in ipairs(W.en) do
        if hitBox(b, e, (e.k == "b") and 10 or 9, (e.k == "b") and 5 or 6) then killEnemy(e, true); hit = true; break end
      end
      if not hit then
        for j = #W.bombs, 1, -1 do
          local bm = W.bombs[j]
          if hitBox(b, bm, 5, 6) then table.remove(W.bombs, j); addScore(p, 25); burst(bm.x, bm.y, 6, 1.8); fx("hit"); hit = true; break end
        end
      end
      if not hit then
        for j = #W.ebul, 1, -1 do
          local eb = W.ebul[j]
          if hitBox(b, eb, 4, 4) then table.remove(W.ebul, j); burst(eb.x, eb.y, 4, 1.4); hit = true; break end
        end
      end
      if hit then table.remove(W.bul, i) end
    end
  end
  -- enemies
  for _, e in ipairs(W.en) do
    e.f = e.f + 1
    if e.k == "b" then
      if not e.tg or not indexOf(W.trucks, e.tg) then e.tg = (#W.trucks > 0) and W.trucks[rnd(#W.trucks) + 1] or nil end
      if e.tg then
        local dx = wd(e.tg.x - e.x)
        e.dir = (dx >= 0) and 1 or -1
        local t = sqrt(2 * (ROAD - 10 - e.y) / .05)
        local lead = e.dir * spd * .9 * t
        if e.cool > 0 then e.cool = e.cool - 1 end
        if e.cool <= 0 and abs(dx - lead) < spd + 2 and abs(wd(e.x - (W.heli and W.heli.x or e.x))) < 330 then
          W.bombs[#W.bombs + 1] = { x = e.x, y = e.y + 6, vy = 0, vx = e.dir * spd * .9 }
          e.cool = 170 + rnd(80); e.tg = nil; fx("drop")
        end
      end
      e.x = md(e.x + e.dir * spd); e.y = e.y + (e.lane - e.y) * .02
      if e.f % 140 == 0 then e.lane = SKYTOP + 14 + rnd(110) end
    else
      local hh = W.heli
      if hh then
        local dx = wd(hh.x - e.x)
        e.dir = (dx >= 0) and 1 or -1
        local gs = min(1.7, .8 + .06 * p.wave)
        if abs(dx) > 78 then e.x = md(e.x + e.dir * gs) elseif abs(dx) < 56 then e.x = md(e.x - e.dir * gs * .6) end
        e.y = e.y + clamp(hh.y - e.y, -.7, .7)
        e.cd = e.cd - 1
        if e.cd <= 0 and abs(dx) < 200 then
          e.cd = max(42, 86 - p.wave * 4) + rnd(50)
          local a = math.atan(hh.y - e.y, dx) + (rf() - .5) * .35
          W.ebul[#W.ebul + 1] = { x = e.x, y = e.y + 3, vx = cos(a) * 2.1, vy = sin(a) * 2.1, t = 130 }
        end
      else e.x = md(e.x + e.dir * .5) end
    end
    if W.heli and W.heli.inv <= 0 and hitBox(e, W.heli, 12, 8) then killEnemy(e, true); killHeli(); break end
  end
  -- bombs and enemy bullets
  for i = #W.bombs, 1, -1 do
    local b = W.bombs[i]
    b.vy = b.vy + .05; b.y = b.y + b.vy; b.x = md(b.x + b.vx)
    if b.y >= ROAD - 6 then
      table.remove(W.bombs, i)
      local hit = nil
      for _, t in ipairs(W.trucks) do if abs(wd(t.x - b.x)) < 11 then hit = t; break end end
      if hit then killTruck(hit)
      else burst(b.x, ROAD - 2, 8, 2); W.craters[#W.craters + 1] = { x = b.x, t = 300 }; fx("boomS") end
    end
  end
  for i = #W.craters, 1, -1 do W.craters[i].t = W.craters[i].t - 1; if W.craters[i].t <= 0 then table.remove(W.craters, i) end end
  for i = #W.ebul, 1, -1 do
    local b = W.ebul[i]
    b.x = md(b.x + b.vx); b.y = b.y + b.vy; b.t = b.t - 1
    if b.t <= 0 or b.y < SKYTOP or b.y > ROAD then table.remove(W.ebul, i)
    elseif W.heli and W.heli.inv <= 0 and hitBox(b, W.heli, 8, 6) then table.remove(W.ebul, i); killHeli() end
  end
  -- spawning and waves
  if W.heli or W.respT > 0 then
    local q = W.queue
    local maxC = min(6, 3 + floor(p.wave / 2))
    if (q.b + q.g) > 0 and #W.en < maxC then
      W.spawnT = W.spawnT - 1
      if W.spawnT <= 0 then spawnEnemy(); W.spawnT = 70 + rnd(60) end
    end
  end
  if W.queue.b + W.queue.g == 0 and #W.en == 0 and W.heli and not W.over and #W.trucks > 0 then
    if W.waveT == 0 then
      W.waveT = 140
      local bonus = 50 * #W.trucks
      addScore(p, bonus); fx("clear"); W.msg = { text = "WAVE CLEAR  +" .. (bonus * mult()), t = 120 }
    else
      W.waveT = W.waveT - 1
      if W.waveT == 0 then
        if #W.trucks < 4 then
          local last = W.trucks[#W.trucks]
          W.trucks[#W.trucks + 1] = { x = md(last.x - 30), f = 0 }; p.tn = #W.trucks
        end
        p.wave = p.wave + 1; setupWave(p); W.msg = { text = "WAVE " .. p.wave, t = 90 }
      end
    end
  end
end

-- ---------------------------------------------------------------- drawing
local function drawPlay()
  local p = curP()
  local night = (W.n == 3)
  local cam, h = W.cam, W.heli
  gfx.clear(gfx.kColorBlack)
  gfx.setClipRect(OX, 0, FW, FH)
  gfx.setColor(gfx.kColorWhite)
  local hx = h and wd(h.x - cam) or 170
  local hy = h and h.y or 110
  local function vis(e) if not night then return true end local dx, dy = wd(e.x - cam) - hx, e.y - hy; return sqrt(dx * dx + dy * dy) < 100 end
  if not night then
    for L = 0, 1 do
      local f = (L == 1) and .55 or .3
      local o = floor(cam * f / 6)
      local sh = (cam * f) % 6
      local prev = nil
      for i = 0, 57 do
        local hh = RIDGE[L + 1][(o + i) % 170 + 1]
        local top = ROAD + 1 - hh - ((L == 0) and 12 or 0)
        local x = OX + i * 6 - floor(sh)
        gfx.fillRect(x, top, 6, 1)
        if prev and prev ~= top then gfx.fillRect(x, min(prev, top), 1, abs(prev - top)) end
        if L == 1 and i % 2 == 0 then gfx.fillRect(x + 2, top + 5, 1, 1) end
        prev = top
      end
    end
  end
  gfx.fillRect(OX, ROAD + 2, FW, 1)
  for x = -floor(cam % 40), 339, 40 do gfx.fillRect(OX + x, ROAD + 9, 16, 2) end
  for _, c in ipairs(W.craters) do local x = wd(c.x - cam); gfx.fillRect(OX + px(x) - 6, ROAD + 2, 12, 2) end
  -- trucks (always lit)
  for _, t in ipairs(W.trucks) do
    local x = wd(t.x - cam)
    if x > -20 and x < 360 then
      TRK:draw(OX + px(x) - 14, ROAD - 12)
      gfx.setColor(gfx.kColorBlack)
      gfx.fillRect(OX + px(x) - 12, ROAD - 2, 4, 4); gfx.fillRect(OX + px(x) - 3, ROAD - 2, 4, 4); gfx.fillRect(OX + px(x) + 6, ROAD - 2, 4, 4)
      gfx.setColor(gfx.kColorWhite)
    end
  end
  for _, e in ipairs(W.en) do
    local x = wd(e.x - cam)
    if x > -24 and x < 364 and vis(e) then
      local d = (e.dir > 0) and 1 or 2
      if e.k == "b" then JET[d]:draw(OX + px(x) - 12, px(e.y) - 6)
      else GUN[d][((e.f >> 1) & 1) + 1]:draw(OX + px(x) - 14, px(e.y) - 7) end
    end
  end
  for _, b in ipairs(W.bombs) do
    local x = wd(b.x - cam)
    if x > -10 and x < 350 and vis(b) then BOMB:draw(OX + px(x) - 2, px(b.y) - 4) end
  end
  for _, b in ipairs(W.ebul) do
    local x = wd(b.x - cam)
    if x > -10 and x < 350 and vis(b) then gfx.fillRect(OX + px(x) - 1, px(b.y) - 1, 3, 3) end
  end
  for _, b in ipairs(W.bul) do local x = wd(b.x - cam); gfx.fillRect(OX + px(x) - 2, px(b.y) - 1, 5, 2) end
  if h and not (h.inv > 0 and ((W.f >> 2) & 1) == 1) then
    local d = (h.dir > 0) and 1 or 2
    HELI[d][((W.f >> 1) & 1) + 1]:draw(OX + px(hx) - 14, px(h.y) - 7)
  end
  for _, q in ipairs(W.part) do
    local x = wd(q.x - cam)
    if x > -4 and x < 344 then gfx.fillRect(OX + px(x), px(q.y), 2, 2) end
  end
  gfx.clearClipRect()
  -- HUD and radar
  gfx.setColor(gfx.kColorBlack); gfx.fillRect(OX, 0, FW, SKYTOP - 6); gfx.setColor(gfx.kColorWhite)
  E2.text(pad5(p.score), OX + 8, 4, 2, true)
  local spare = max(0, p.lives - (h and 1 or 0))
  for i = 0, min(spare, 6) - 1 do LIFE:draw(OX + 10 + i * 20, 24) end
  E2.text("HI", OX + 176, 4, 2, true)
  E2.text(pad5(night and HIN or HI), OX + 208, 4, 2, true)
  if W.n == 2 then E2.text("P" .. (W.cur + 1), OX + 136, 24, 2, true) end
  local rx, ry, rw, rh = OX + 120, 24, 214, 12
  gfx.drawRect(rx - 1, ry - 1, rw + 2, rh + 2)
  local function rpos(x) return rx + floor(((wd(x - (h and h.x or (cam + 170))) + WW / 2) / WW) * rw) end
  for _, t in ipairs(W.trucks) do gfx.fillRect(rpos(t.x), ry + 8, 2, 3) end
  for _, e in ipairs(W.en) do gfx.fillRect(rpos(e.x), ry + 2 + floor((e.y - SKYTOP) / (ROAD - SKYTOP) * 6 + .5), 2, 2) end
  for _, b in ipairs(W.bombs) do gfx.fillRect(rpos(b.x), ry + 5, 1, 2) end
  gfx.fillRect(rx + rw // 2 - 1, ry, 1, rh)
  if W.msg then E2.ctext(W.msg.text, 200, 96, 2, true) end
  if W.over then
    E2.ctext((#W.trucks == 0 and curP().lives > 0) and "CONVOY LOST" or "GAME OVER", 200, 92, 2, true)
    if W.overT > 90 and ((W.overT >> 4) & 1) == 1 then E2.ctext("PRESS A", 200, 126, 2, true) end
  end
  if S.f < 420 and not W.over then E2.ctext("L/R FLY  U/D CLIMB  A FIRE", 200, 228, 1, true) end
end

-- ---------------------------------------------------------------- screens
local art
local function loadArt() if not art then art = E2.loadImage("images/cart_chopperingling") end end
local MENU = { "1 ONE PLAYER", "2 TWO PLAYERS", "3 NIGHT RUN" }
local booted = false
local acc = 0

local sysMenu = pd.getSystemMenu()
sysMenu:addMenuItem("SELECT GAME", function() stopVoice(); S.mode = "menu" end)

function pd.update()
  S.t = S.t + 1
  readInput()
  local up, down = pd.buttonJustPressed(pd.kButtonUp), pd.buttonJustPressed(pd.kButtonDown)
  local fe = IN.fe
  if S.mode == "boot" then
    if not booted then booted = true; E2.bootStart("images/cart") end
    local done = E2.bootStep(IN.fe)
    E2.bootDraw()
    if done then S.mode = "title"; S.t = 0; S.intro = 0 end
  elseif S.mode == "title" then
    loadArt()
    S.intro = S.intro + 1
    E2.drawCover({ art = art, title = "CHOPPERINGLING!", t = S.t, intro = S.intro,
      lines = { "ONE HELICOPTER. ONE CONVOY.", "DEFEND IT, BLAST BOMBERS!" },
      best = (HI > 0) and ("BEST " .. HI) or nil })
    if fe and S.intro > 14 then E2.sfx("bleep"); S.mode = "menu" end
  elseif S.mode == "menu" then
    loadArt()
    if down then S.sel = S.sel % #MENU + 1; E2.sfx("click") end
    if up then S.sel = (S.sel - 2) % #MENU + 1; E2.sfx("click") end
    if fe then E2.sfx("bleep"); newGame(S.sel); acc = 0 end
    if S.mode == "menu" then
      E2.drawMenu({ art = art, header = "SELECT GAME", items = MENU, sel = S.sel,
        hint = "UP/DOWN + A", note = { "D-PAD OR CRANK FLIES", "UP/DOWN CLIMB  A FIRES", "PROTECT THE TRUCKS" } })
    end
  elseif S.mode == "play" then
    acc = acc + 1.2                                    -- the console runs 60 steps a second, the Playdate shows 50
    while acc >= 1 and S.mode == "play" do
      update(); acc = acc - 1
      IN.fe = false                                    -- an edge counts once per Playdate frame
    end
    if S.mode == "play" then drawPlay() end
  end
end

-- test hook for the desktop mock
CH_TEST = { newGame = newGame, world = function() return W end, state = function() return S end, bot = function(v) AUTOBOT = v end }
function REPORT() local w = W; if not w then return "" end return string.format("score=%d lives=%d wave=%d trucks=%d en=%d cur=%d", w.pl[1].score, w.pl[1].lives, w.pl[1].wave, #w.trucks, #w.en, w.cur) end
