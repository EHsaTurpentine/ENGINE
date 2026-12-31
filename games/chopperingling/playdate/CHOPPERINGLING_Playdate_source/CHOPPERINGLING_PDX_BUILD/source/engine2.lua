-- ENGINE² Playdate kit v1.0 -- the shared look for every ENGINE² homage on Playdate.
--   cart-label title card (ENGINE² wordmark + game art), SELECT GAME menus, scrolling lists,
--   the cartridge-insert boot, and the Odyssey² 8x8 pixel font (uppercase only).
-- Draw-only: each game keeps its own input handling and calls these to draw. Global table E2.
-- Rules this file follows (earlier ports hit hardware problems with them): no gfx.setPattern, no polygons,
-- no <const>, no text-alignment constants; images are built from fillRect only.
-- Needs: import "CoreLibs/graphics", import "font" (O2GLYPH), and files images/cons, images/btn,
-- sounds/{bleep,beep,locked,click,powerup,clunk}.wav. Game art: images/cart_<name> (190x240) and images/cart (84x127).

import "font"

E2 = E2 or {}
local pd = playdate
local gfx = playdate.graphics
local floor, sin, min, max = math.floor, math.sin, math.min, math.max
local W, H = 400, 240
E2.W, E2.H = W, H

-- ---------------------------------------------------------------- sound
local players = {}
for _, n in ipairs({ "bleep", "beep", "locked", "click", "powerup", "clunk" }) do
  local ok, p = pcall(pd.sound.sampleplayer.new, "sounds/" .. n)
  if ok and p then players[n] = p end
end
function E2.sfx(name) local p = players[name]; if p then p:play() end end

-- ---------------------------------------------------------------- primitives
function E2.rect(x, y, w, h, white)
  gfx.setColor(white and gfx.kColorWhite or gfx.kColorBlack)
  gfx.fillRect(floor(x + 0.5), floor(y + 0.5), w, h)
end
function E2.plate(x, y, w, h)
  E2.rect(x - 1, y - 1, w + 2, h + 2, false)
  E2.rect(x, y, w, h, true)
end
O2GLYPH["/"] = { 2, 6, 12, 24, 48, 96, 64, 0 }
local cache = {}
local function glyph(ch, s)
  local c = cache[s]; if not c then c = {}; cache[s] = c end
  local g = c[ch]
  if g == nil then
    local rows = O2GLYPH[ch]
    if not rows then g = false else
      g = gfx.image.new(8 * s, 8 * s, gfx.kColorClear)
      gfx.pushContext(g)
      gfx.setColor(gfx.kColorBlack)
      for r = 0, 7 do
        local bits = rows[r + 1]
        for cx = 0, 7 do
          if (bits >> (7 - cx)) & 1 == 1 then gfx.fillRect(cx * s, r * s, s, s) end
        end
      end
      gfx.popContext()
    end
    c[ch] = g
  end
  return g
end
function E2.text(s, x, y, scale, white)
  scale = scale or 1
  s = tostring(s):upper()
  gfx.setImageDrawMode(white and gfx.kDrawModeFillWhite or gfx.kDrawModeFillBlack)
  x = floor(x + 0.5); y = floor(y + 0.5)
  for i = 1, #s do
    local ch = s:sub(i, i)
    if ch ~= " " then local g = glyph(ch, scale); if g then g:draw(x + (i - 1) * 8 * scale, y) end end
  end
  gfx.setImageDrawMode(gfx.kDrawModeCopy)
end
function E2.ctext(s, cx, y, scale, white)
  scale = scale or 1
  E2.text(s, cx - (#tostring(s) * 8 * scale) / 2, y, scale, white)
end
function E2.width(s, scale) return #tostring(s) * 8 * (scale or 1) end

-- four 50% background textures (player 1..4), drawn once into full-screen images
local bg = {}
function E2.bg(kind)
  kind = ((kind - 1) % 4) + 1
  if bg[kind] then return bg[kind] end
  local tile = gfx.image.new(8, 8, gfx.kColorWhite)
  gfx.pushContext(tile)
  gfx.setColor(gfx.kColorBlack)
  for y = 0, 7 do for x = 0, 7 do
    local on
    if kind == 1 then on = (y % 2 == 0) elseif kind == 2 then on = (x % 2 == 0)
    elseif kind == 3 then on = ((x + y) % 2 == 0) else on = ((x + y) % 4 < 2) end
    if on then gfx.fillRect(x, y, 1, 1) end
  end end
  gfx.popContext()
  local img = gfx.image.new(W, H, gfx.kColorWhite)
  gfx.pushContext(img)
  for y = 0, H - 1, 8 do for x = 0, W - 1, 8 do tile:draw(x, y) end end
  gfx.popContext()
  bg[kind] = img
  return img
end

function E2.loadImage(path)
  local ok, im = pcall(gfx.image.new, path)
  if ok and im then return im end
  return nil
end

-- ---------------------------------------------------------------- title card (cover)
-- cfg: art (190x240 cart-label image), title, lines {tagline...}, t (frame counter, for the blink), best (text or nil),
--      footer (text), prompt (default "PRESS A"), intro (0..14 frames since the cover appeared; draws the opening iris)
-- rounded "plate" like the boxes on the ENGINE2 site: outer ring, thin dark ring, fill (built from fillRoundRect only)
-- fill=true: white plate with black inside (title); fill=false: black box with a white outline (tagline)
function E2.roundPlate(x, y, w, h, fill, thin)
  local function rr(ix, iy, iw, ih, r, white)
    gfx.setColor(white and gfx.kColorWhite or gfx.kColorBlack)
    gfx.fillRoundRect(floor(ix), floor(iy), iw, ih, r)
  end
  local a, b = 3, 5
  if thin then a, b = 2, 3 end
  rr(x, y, w, h, thin and 7 or 10, true)
  rr(x + a, y + a, w - 2 * a, h - 2 * a, thin and 5 or 8, false)
  if fill then rr(x + b, y + b, w - 2 * b, h - 2 * b, thin and 4 or 6, true) end
end

local function splitWords(t)
  local out = {}
  for wd in tostring(t):gmatch("%S+") do out[#out + 1] = wd end
  return out
end

-- title layout for the cover plate (usable width 190): biggest type that fits, always larger than the 1x tagline when it can be.
--   scale 3 on one line, or two words on two lines; else scale 2 (one line, or packed into rows of at most 176 px); else scale 1
function E2.coverRows(title)
  local INNER = 190
  local function fits(t, sc, lim) return 8 * sc * #t - 2 <= (lim or INNER) end
  if fits(title, 3) then return { title }, 3 end
  local wds = splitWords(title)
  if #wds > 1 and #wds <= 2 then
    local ok = true
    for _, w in ipairs(wds) do if not fits(w, 3) then ok = false end end
    if ok then return wds, 3 end
  end
  if #wds == 1 and not fits(title, 2) then -- one long word (PHONEHOMELING!): split before LING at scale 2 so it still beats the tagline
    local k = nil
    local from = 1
    while true do local a = string.find(title, 'LING', from, true); if not a then break end; k = a; from = a + 1 end
    if k and k > 1 and fits(string.sub(title, 1, k - 1), 2) and fits(string.sub(title, k), 2) then return { string.sub(title, 1, k - 1), string.sub(title, k) }, 2 end
  end
  for sc = 2, 1, -1 do
    if fits(title, sc) then return { title }, sc end
    local rows, cur, ok = {}, "", true
    for _, w in ipairs(wds) do
      if not fits(w, sc) then ok = false; break end
      local t = (cur == "") and w or (cur .. " " .. w)
      if fits(t, sc, 176) then cur = t else rows[#rows + 1] = cur; cur = w end
    end
    if ok then rows[#rows + 1] = cur; if #rows <= 3 then return rows, sc end end
  end
  return { title }, 1
end

function E2.drawCover(cfg)
  gfx.clear(gfx.kColorBlack)
  if cfg.art then cfg.art:draw(4, 0) end
  local title = cfg.title
  local rowsT, sc = E2.coverRows(title)
  local th = #rowsT * 8 * sc + (#rowsT - 1) * 2
  local ph = th + 16
  local px, py, pw = 199, 8, 200
  E2.roundPlate(px, py, pw, ph, true)
  for i, r in ipairs(rowsT) do
    E2.ctext(r, 298, py + 8 + (i - 1) * (8 * sc + 2), sc, false)
  end
  local lines = cfg.lines or {}
  local by = py + ph + 6
  if #lines > 0 then
    local bh = #lines * 13 + 7
    E2.roundPlate(px + 4, by, pw - 8, bh, false)
    for i, l in ipairs(lines) do E2.ctext(l, 298, by + 7 + (i - 1) * 13, 1, true) end
  end
  if floor((cfg.t or 0) / 30) % 2 == 0 then E2.ctext(cfg.prompt or "PRESS A", 298, 150, 2, true) end
  if cfg.best then E2.ctext(cfg.best, 298, 196, 1, true) end
  E2.ctext(cfg.footer or "PLAYDATE EDITION", 298, 216, 1, true)
  if cfg.intro and cfg.intro < 14 then
    local half = floor(120 * (1 - cfg.intro / 14))
    E2.rect(0, 0, W, half, false); E2.rect(0, H - half, W, half, false)
  end
end

-- ---------------------------------------------------------------- SELECT GAME style menu
-- cfg: art, header (scale 2), items {text,...}, sel (1-based), hint (bottom line), note {lines...} (optional, mid-panel),
--      footer (default "MENU BUTTON: SELECT GAME")
function E2.drawMenu(cfg)
  gfx.clear(gfx.kColorBlack)
  if cfg.art then cfg.art:draw(4, 0) end
  local hs = (#cfg.header * 16 <= 188) and 2 or 1
  E2.roundPlate(199, 8, 200, 8 * hs + 16, true)
  E2.ctext(cfg.header, 298, 16, hs, false)
  for i, t in ipairs(cfg.items) do
    local y = 58 + (i - 1) * 26
    local on = (i == cfg.sel)
    if on then gfx.setColor(gfx.kColorWhite); gfx.fillRoundRect(208, y - 5, 182, 18, 6) end
    E2.ctext(t, 304, y, 1, not on)
    if on then E2.rect(212, y - 1, 3, 9, false) end
  end
  if cfg.note then for i, l in ipairs(cfg.note) do E2.ctext(l, 298, 150 + (i - 1) * 14, 1, true) end end
  if cfg.hint then E2.ctext(cfg.hint, 298, 208, 1, true) end
  if cfg.footer ~= false then E2.ctext(cfg.footer or "MENU BUTTON: SELECT GAME", 298, 222, 1, true) end
end

-- ---------------------------------------------------------------- full-width scrolling list (courses, courts, ...)
-- cfg: header, rows { {l="LEFT", r="RIGHT"}, ... }, sel (1-based), info {lines} (under the list), hint
function E2.drawList(cfg)
  gfx.clear(gfx.kColorBlack)
  local hw = math.min(392, #cfg.header * 16 + 24)
  E2.roundPlate(floor((W - hw) / 2), 1, hw, 25, true, true)
  E2.ctext(cfg.header, 200, 6, 2, false)
  local rowH = 18
  local visible = cfg.visible or 7
  local n = #cfg.rows
  local top = max(1, min(cfg.sel - floor(visible / 2), n - visible + 1))
  for i = 0, visible - 1 do
    local ri = top + i
    local r = cfg.rows[ri]
    if r then
      local y = 32 + i * rowH
      local on = (ri == cfg.sel)
      if on then gfx.setColor(gfx.kColorWhite); gfx.fillRoundRect(2, y - 3, 396, rowH - 1, 6) end
      E2.text(r.l or "", 10, y, 1, not on)
      if r.r then E2.text(r.r, 390 - E2.width(r.r), y, 1, not on) end
    end
  end
  if n > visible then local c = cfg.sel .. "/" .. n; E2.text(c, 392 - E2.width(c), 10, 1, true) end
  E2.rect(0, 32 + visible * rowH - 2, W, 1, true)
  local y = 32 + visible * rowH + 4
  for i, l in ipairs(cfg.info or {}) do E2.ctext(l, 200, y + (i - 1) * 12, 1, true) end
  if cfg.hint then E2.ctext(cfg.hint, 200, 226, 1, true) end
end

-- ---------------------------------------------------------------- boot: the cartridge goes into the console
local BT = { SLAM = 100, PRESS = 172, POWER = 205, SWITCH = 228 }
local BX, BY = 120, 6
local function ease(t) return t * t * (3 - 2 * t) end
local boot = nil
function E2.bootStart(cartPath)
  boot = { t = 0, dust = {}, cons = E2.loadImage("images/cons"), btn = E2.loadImage("images/btn"),
           cart = E2.loadImage(cartPath or "images/cart") }
end
-- returns true when the intro is finished; `skip` (any button) jumps to the power-on
function E2.bootStep(skip)
  local b = boot
  b.t = b.t + 1
  if b.t < BT.POWER and skip then b.t = BT.POWER end
  local t = b.t
  if t == 108 then
    E2.sfx("clunk")
    for i = 1, 26 do b.dust[#b.dust + 1] = { x = 28 + math.random() * 104, y = 146, vx = (math.random() - .5) * 3, vy = -math.random() * 2.2, l = 20 + math.random() * 14 } end
  end
  if t == BT.PRESS then E2.sfx("click") end
  if t == BT.POWER then E2.sfx("powerup") end
  for i = #b.dust, 1, -1 do
    local d = b.dust[i]
    d.x = d.x + d.vx; d.y = d.y + d.vy; d.vy = d.vy + .08; d.l = d.l - 1
    if d.l <= 0 then table.remove(b.dust, i) end
  end
  return t >= BT.SWITCH
end
local function finger(bx, by, ft)
  local function r(x, y, w, h, white) E2.rect(bx + x, by + y, w, h, white) end
  local fx = 27
  r(fx - 14, ft - 160, 28, 90, false); r(fx - 13, ft - 160, 3, 90, true)
  r(fx - 14, ft - 72, 28, 4, false); r(fx - 13, ft - 72, 26, 3, true)
  r(fx - 13, ft - 70, 26, 30, false); r(fx - 12, ft - 70, 24, 29, true)
  r(fx - 20, ft - 62, 9, 12, false); r(fx - 19, ft - 61, 8, 10, true)
  r(fx - 7, ft - 44, 14, 44, false); r(fx - 6, ft - 44, 12, 43, true)
  r(fx - 6, ft - 26, 12, 1, false); r(fx - 6, ft - 32, 12, 1, false)
end
function E2.bootDraw()
  local b = boot
  gfx.clear(gfx.kColorWhite)
  local t = b.t
  local ox, oy = 0, 0
  if t >= 108 and t < 124 then
    local sh = (124 - t) / 8
    ox = floor((math.random() - .5) * 2 * sh + 0.5); oy = floor((math.random() - .5) * sh + 0.5)
  end
  local bx, by = BX + ox, BY + oy
  local pressed = t >= BT.PRESS and t < BT.PRESS + 26
  if b.cons then b.cons:draw(bx + 4, by + 140) end
  if b.btn then b.btn:draw(bx + 18, by + 145 + (pressed and 2 or 0)) end
  local cy
  if t < 20 then cy = -130
  elseif t < 80 then cy = -130 + 140 * ease((t - 20) / 60)
  elseif t < BT.SLAM then cy = 10 + sin(t * .5) * 2
  elseif t < 108 then local k = (t - BT.SLAM) / 8; cy = 10 + 58 * k * k
  else cy = 68 end
  gfx.setClipRect(bx, by, 160, 145)
  if b.cart then b.cart:draw(bx + 38, by + floor(cy + 0.5)) end
  gfx.clearClipRect()
  if t >= 128 and t < 224 then
    local ft
    if t < BT.PRESS - 6 then ft = -40 + (147 + 40) * ease((t - 128) / 38)
    elseif t < BT.PRESS then ft = 147
    elseif t < BT.PRESS + 26 then ft = 149
    else ft = 149 - (t - (BT.PRESS + 26)) * 5 end
    finger(bx, by, floor(ft + 0.5))
  end
  for _, d in ipairs(b.dust) do E2.rect(bx + d.x, by + d.y, 2, 2, false) end
  if t >= BT.POWER then
    local k = min(1, (t - BT.POWER) / 20)
    local half = floor(120 * (1 - ease(k)) + 0.5)
    E2.rect(0, 0, W, 120 - half, false); E2.rect(0, 120 + half, W, 120 - half, false)
    if k > .85 and k < 1 then E2.rect(0, 119, W, 2, true) end
  end
end
