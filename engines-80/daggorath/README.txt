DUNGEONS OF DAGGORATH - CASSETTE DECK
Stoney Bros Studios edition (a surprise for Jon)
=====================================================

PLAY IT ON YOUR OWN COMPUTER
  Windows: double-click  Play (Windows).bat
  Mac:     double-click  Play (Mac).command   (first time: right-click > Open)
  A browser tab opens with the cassette deck. Leave the black window open while you play.

PUT IT ON stoneybrosstudios.com
  Upload this whole folder to the site (for example as /daggorath/) and link to
  /daggorath/index.html. Nothing needs to be built or installed on the server.
  - Use https. The included serviceworker.js supplies the two headers Side A needs;
    the page reloads itself once the first time someone visits.
  - If the host can send headers itself, send
      Cross-Origin-Opener-Policy: same-origin
      Cross-Origin-Embedder-Policy: require-corp
    and the service worker is not needed.
  - Without those headers Side A falls back to the single-threaded build
    (port/single.html). Side B (the original ROM) never needs them.

THE STAMP
  The "APPROVED / STONEY BROS STUDIOS" stamp in the corner is a stand-in.
  Drop your real stamp image in as  assets/stoney-stamp.png  (PNG with transparency,
  roughly 184 x 212 px or larger) and it replaces the stand-in automatically.

TWO SIDES
  Side A  daggorath.online web port (graphics modes, volume, optional mods).
  Side B  the original 8K Program Pak ROM in an emulated Color Computer.
          ZSAVE / ZLOAD write to a virtual cassette stored in the browser.
          Tape Library exports and imports your saves as a small .json file.

WHAT IS IN THE FOLDER
  index.html, js/        the deck page and the emulator (own code, plain JavaScript)
  port/                  the daggorath.online build (MIT licence, see credits-docs)
  rom/                   the Side B ROM image, SHA-256 bf748e9c...c943d
  tools/asm6809.py       the assembler used to build that ROM from the released source
  credits-docs/          Douglas Morgan's licence grant and the website licence

HONEST NOTES FOR ARCHIVISTS
  - The Side B ROM was assembled from the released source listing, not dumped from a
    Tandy cartridge, so it is not verified byte-for-byte against the original.
  - The emulator stands in for only two BASIC ROM services (keyboard polling and
    tape block I/O). Tape saves are stored as the game's own blocks, not audio.
  - The Windows PowerShell launcher is untested; the Python launcher is tested.
  - The player's manual is (c) Tandy and is linked, not bundled.

Full credits are on the deck: press J-CARD.


SIDE C - GO SWILL?
------------------
An original game written for this deck: fall 1991, Wallace Complex, University of Idaho.
Get your meal card and get inside the cafeteria before it closes at 6:30 PM.
The story and floor plan are fictional; wing names (Ballard, Stevenson, Willey, Gooding) and the 1963
cafeteria are real. Source: js/goswill.js.
