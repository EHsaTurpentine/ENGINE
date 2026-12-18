# HOLELING! for Playdate — Design Doc / Kickoff Brief
(Paste this whole document into a new chat. Course data: https://ehsaturpentine.github.io/ENGINE/games/holeling/playdate/holeling_courses.json (fetch it; also embedded as COURSES in https://ehsaturpentine.github.io/ENGINE/games/holeling/ ).)

## 0. Who/what
EH (ENGINE²) builds Odyssey²-style homage games. HOLELING! is the homage of Odyssey² COMPUTER GOLF! (1978). Tagline: "You get what you get, but you get to throw a fit!" The HTML5 version is published at https://ehsaturpentine.github.io/ENGINE/games/holeling/ (repo EHsaTurpentine/ENGINE). Goal now: a Playdate (Lua SDK, 400x240, 1-bit) port that uses the CRANK for the swing. EH's earlier Playdate games (THE FATHOMING!, CLAIMJUMPER!, TAILINGS!, 14 Hours, ALTURAS PETE!, VORTEX RIM port) were built the same way: design in one chat, build in a second. Remind EH to switch models before the build phase. Do not ask EH to run terminal commands; give a double-click path or do the work.

## 1. The game as it works today (HTML5)
- 1-4 players, nine holes per round, strokes scored against par. Console-sprite look: black screen, green fairway tiles, white green blob, pine trees as green scanline sprites, a blocky golfer and a ball.
- You WALK the golfer to the ball (stick), the golfer turns to face it, and the club rests toward the ball at one of 24 angles (the aim comes from where you stand relative to the ball). Hold fire to wind the backswing (the club circles round, 16 frames per step), release to strike. Hold time = distance (curve: ~0.2 to 3.85 units, max shot about 85 px). Hold a full circle (336 frames) and the club lets go by itself with a random distance.
- Ball flies about 1 px/frame in a straight line (no curve). Hit a tree => TANTRUM (golfer breaks his club animation + sound), ball stays put, stroke counts. Landing on the green => switches to a putting close-up (ball lands on the side it came from; walk and putt into the cup). Ball in rough is fine (no OOB penalty).
- Score words: ACE, EAGLE, BIRDIE, PAR, BOGEY. FINAL screen with totals vs course par and a best-score table with 6-letter name entry, saved per course.
- Sounds: square-wave only (hit, tick, cup, tantrum, splash, sheep baa). Boot/"SELECT GAME" bleep must be included (house rule for all ENGINE² homages).

## 2. NEW: real southern Idaho courses
Course select screen (after player count): CLASSIC (original nine) plus Front/Back nine of Twin Falls Muni, Jerome CC, Clear Lake CC (the Buhl-area course), Canyon Springs, Blue Lakes CC; Elk Valley (9 holes). 12 entries total. Each shows name, nine, par, yards and a one-line note.
Real data used: par and yardage per hole (see `holeling_courses.json`, fields par[], yds[], parTot, ydsTot). Layouts are INSPIRED (generated procedurally from par/yardage and known features), not the true routings. Elk Valley's per-hole values are ESTIMATED to its published totals (par 34, 2,420 yds).
Hazards: water (Jerome front-nine canal, Jerome small lake, Clear Lake lake/stream, Canyon Springs and Elk Valley river/creek, Blue Lakes Snake River crossings) = ball at rest in water => +1 stroke, ball returns to previous spot, "SPLASH +1". Lava rock (Blue Lakes, Canyon Springs, Jerome) collides like trees => tantrum. SHEEP at Jerome (the club's fairways were famously mowed by sheep in 1926): wandering sprites; a ball striking one => tantrum + baa. Front nine has the most sheep.
JSON per course: `holes[i] = {cells:[[x,y]..] (32x12 fairway tiles), green:[[x,y,w]..] (lit scanline runs), trees:[[runs]..], rocks:[[runs]..], water:[[x,y,w,h]..], tee:[x_units,y]}`, plus `sheep[i] = [[x,y,xmin,xmax]..]`. Coordinates are in the HTML5 console space (340x250 canvas; console x unit = 2 px, golfer px = 2*x+4; ball starts at tee.x+16 units). Playdate needs a conversion step (below).

## 3. Playdate adaptation
### Screen
400x240 1-bit. Console space is 224 px wide x 144 tall play area (VIEW x 52..276, y 48..192 on 340x250 canvas). Simplest: render the course at 1.5x-1.75x integer-ish (use 1.75 => 392x... check) or crop-scroll. Recommendation: scale course space by 1.6 and offset to center; draw fairway as a dither fill (e.g. 50% gray) with black outline, green as white with dither edge, trees as small pine bitmaps, water as animated dither lines, rocks as black blobs, sheep as an 12x8 bitmap with a 2-frame walk. HUD at the bottom: `PAR 4  342Y`, strokes, hole number. A tiny scorecard overlay on the menu button (System Menu: "Scorecard", "Quit course").
### Controls (crank-centered)
- D-pad: walk the golfer to the ball (as original). Crank is NOT used for walking.
- CRANK SWING (the core idea): 
  1. Address: when the golfer is in reach of the ball, the club rests at the 24-step aim angle (same aimAt() table as the original).
  2. BACKSWING: turn the crank COUNTER-CLOCKWISE (back). The on-screen club circles back in step with the crank (1:1 degrees). Accumulated backswing angle = power, clamped at 330 degrees (matches original max hold of ~330 frames, so 1 degree ~ 1 frame of the original curve; use the same CURVE table: hold -> distance). A tick sound every 22.5 degrees (original ticks every 16 frames).
  3. DOWNSWING: turn the crank CLOCKWISE (forward) back to the starting angle. Contact happens when the crank passes the zero line. SPEED through contact adds a small accuracy/power modifier (design option below).
  4. Overwind: past 330 degrees the club "lets go by itself" and the shot is a random distance, exactly like the original's full circle.
  5. A button: alternative/accessibility swing (hold A = backswing, release = strike) = the original HTML5 timing. Auto-detect: if the crank is docked, the game uses A-hold automatically (isCrankDocked()).
- Options for the downswing feel (pick one in the design phase and tell EH the trade): (a) pure power from backswing, downswing only triggers contact (closest to original); (b) "tempo" mode: a too-fast or too-slow downswing nudges the aim angle one step left/right (hook/slice) = skill, but stays optional; (c) "fit" mode: if you crank wildly past contact the golfer throws the club (comic tantrum).
- PUTTING close-up: crank = putter, same logic with shorter distances (CUP at x 96, y 137 console units), D-pad walks. 
### Menus
Boot bleep + SELECT GAME screen like the other ENGINE² Playdate games (gold-on-black cartridge look, "MULTI-MODE GAME CARTRIDGES BY ENGINE²", title with exclamation mark). Players 1-4 (hot-seat), then course select list (crank scrolls the list!). Box art: the neon-abstract style used on the shelf (cover "13": the golfer breaking his club over his knee). Playdate needs a 1-bit/dithered card image (launcher card 350x155) and an icon (32x32).
### Sound
Playdate synth (playdate.sound.synth, square waveform) reproduces the sqSeq sounds. Required: boot bleep from the Odyssey² (EH supplied a capture; ask for it again if needed), club tick, hit, cup, tantrum, splash, sheep baa.
### Save data
playdate.datastore: best score per course id (keys: classic, tfmf, tfmb, jerf, jerb, clkf, clkb, canf, canb, bluf, blub, elk) + 6-letter name entry (crank scrolls letters).
### Multiplayer
Hot-seat 1-4 (pass the Playdate).

## 4. Data conversion plan
1. Read `holeling_courses.json` (array of 11 courses; CLASSIC must be exported from the HTML `D.holes` too — it has no rocks/water/sheep).
2. A Python script (run by Claude, not EH) converts to a Lua file `courses.lua` with tile lists and runs, applying the screen scale + offset, and pre-renders each hole's static layer (fairway + trees + rocks + green) into a 1-bit image table to avoid per-frame cost. Water and sheep stay dynamic.
3. Ball physics and aim tables (D.aim, D.vec, D.club in the HTML source) are copied verbatim; CURVE table and REACH constants are in the HTML source (search `CURVE`, `REACH`, `shotDir`).
4. Collision uses runs (scanline rects) just like HTML5 `near(runs,x,y,m)`.

## 5. Project setup (EH's house pattern)
- Project folder on the Desktop: `HOLELING_PLAYDATE` (use device bridge; do the file work for EH). Lua SDK project, `pdxinfo` with bundleID `com.engine2.holeling`, name HOLELING!.
- Build/test with the Playdate Simulator if installed; produce a `.pdx`. If a simulator is not available, make a browser preview shim and say so.
- Publish like the others: add to the Playdate games page (ENGINE repo `/playdate/`) and, optionally, the SOUTH FORK SATURDAYS-style compilation is NOT for this game.
- Credits: Playdate port of ENGINE² HOLELING!, an homage to Odyssey² COMPUTER GOLF!.

## 6. Open questions for EH (answer in the new chat, then build)
1. Crank direction: backswing counter-clockwise (recommended; matches a real swing) or clockwise?
2. Skill modifier for downswing speed: none (pure homage), hook/slice, or fit-mode?
3. Show a tiny hole map overview before each hole (Playdate has more screen than the console)?
4. Include all 12 course entries, or start with the six real courses plus CLASSIC?
5. Keep the honest note on the menu: "Layouts inspired by real courses; Elk Valley holes estimated"?

## 7. Design-to-build handoff
Design in Opus (this doc + decisions), then switch models for the build phase (per EH's working method) — remind EH before the build begins.
