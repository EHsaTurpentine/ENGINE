/* Minimal TRS-80 Color Computer (CoCo 1/2) emulator, written for running the
 * Dungeons of Daggorath Program Pak ROM.  MC6809 CPU + MC6821 PIAs + MC6883 SAM
 * + MC6847 VDG (graphics modes) + 6-bit DAC audio + keyboard matrix + cassette
 * line (motor, DAC write, comparator read).  The machine boots the cartridge
 * directly at $C000 (the Pak does its own initialisation) and supplies the
 * BASIC-ROM style hardware interrupt vectors that jump through $0100-$010F.
 */
(function (root) {
"use strict";

var CC_C = 1, CC_V = 2, CC_Z = 4, CC_N = 8, CC_I = 16, CC_H = 32, CC_F = 64, CC_E = 128;

function CoCo(romBytes) {
  var m = this;
  m.ram = new Uint8Array(0x10000);          // 64K address space backing (RAM used < $8000)
  m.rom = new Uint8Array(0x4000);           // cartridge $C000-$FEFF
  m.rom.set(romBytes.subarray(0, 0x4000));
  // registers
  m.a = 0; m.b = 0; m.x = 0; m.y = 0; m.u = 0; m.s = 0; m.pc = 0; m.dp = 0; m.cc = CC_I | CC_F;
  m.cycles = 0;               // running cycle counter
  m.halted = false;           // SYNC / CWAI wait
  m.cwai = false;
  // PIA state
  m.pia0 = { pra: 0, ddra: 0, cra: 0, prb: 0, ddrb: 0, crb: 0 };
  m.pia1 = { pra: 0, ddra: 0, cra: 0, prb: 0, ddrb: 0, crb: 0 };
  // SAM
  m.samV = 0; m.samF = 0; m.samBits = 0;
  // keyboard matrix: keys[row] = 8-bit mask of pressed columns
  m.keys = new Uint8Array(8);
  // audio
  m.dac = 0; m.sound1 = 0;
  m.audioEvents = [];         // [cycleInFrame, level]
  m.frameStart = 0;
  // cassette
  m.tapeMode = "stop";        // "stop" | "record" | "play"
  m.tapeRecord = [];          // durations (cycles) between toggles
  m.tapeLastToggle = 0; m.tapeLevel = 0;
  m.tapePlay = null; m.tapeIdx = 0; m.tapeNext = 0; m.tapeBit = 0;
  m.motor = false;
  m.onmotor = null;
  m.lineCycles = 57;
  // BASIC ROM services used by the Pak (called through the table at $A000)
  m.keyQueue = [];
  m.tape = { blocks: [], pos: 0 };
  m.ontape = null;            // callback(event, info)
  m.traps = {};
  m.initBasicStubs();
  m.reset();
}
CoCo.CYCLES_PER_FRAME = 262 * 57;       // 14934, ~59.92 Hz at 0.8949 MHz
CoCo.CPU_HZ = 894886;

CoCo.prototype.reset = function () {
  this.pc = 0xC000; this.dp = 0; this.cc = CC_I | CC_F;
  this.s = 0x0400; this.u = 0;
  // BASIC leaves JMP opcodes at the RAM vectors; the Pak installs its own.
  for (var i = 0x100; i < 0x110; i += 3) this.ram[i] = 0x7E;
  this.halted = false; this.cwai = false;
  this.frameCycle = 0; this.line = 0;
  this.pia0.ddra = 0x00; this.pia0.ddrb = 0xFF; this.pia0.cra = 0x34; this.pia0.crb = 0x34;
  this.pia1.ddra = 0xFE; this.pia1.ddrb = 0xFE; this.pia1.cra = 0x34; this.pia1.crb = 0x34;
};

// ------------------------------------------------------------------ memory
CoCo.prototype.rd = function (addr) {
  addr &= 0xFFFF;
  if (addr < 0x8000) return this.ram[addr];
  if (addr >= 0xA000 && addr < 0xA010) {       // BASIC ROM jump table -> HLE stubs at $A100+
    var t = 0xA100 + ((addr - 0xA000) >> 1) * 4;
    return (addr & 1) ? (t & 0xFF) : (t >> 8);
  }
  if (addr >= 0xC000 && addr < 0xFF00) return this.rom[addr - 0xC000];
  if (addr >= 0xFF00 && addr < 0xFF20) return this.piaRead(this.pia0, 0, addr & 3);
  if (addr >= 0xFF20 && addr < 0xFF40) return this.piaRead(this.pia1, 1, addr & 3);
  if (addr >= 0xFFF0) {
    // BASIC-style vectors: all hardware vectors jump via RAM $0100-$010F
    switch (addr) {
      case 0xFFF2: return 0x01; case 0xFFF3: return 0x00;   // SWI3
      case 0xFFF4: return 0x01; case 0xFFF5: return 0x03;   // SWI2
      case 0xFFF6: return 0x01; case 0xFFF7: return 0x0F;   // FIRQ
      case 0xFFF8: return 0x01; case 0xFFF9: return 0x0C;   // IRQ
      case 0xFFFA: return 0x01; case 0xFFFB: return 0x06;   // SWI
      case 0xFFFC: return 0x01; case 0xFFFD: return 0x09;   // NMI
      case 0xFFFE: return 0xC0; case 0xFFFF: return 0x00;   // RESET
    }
  }
  return 0xFF;
};
CoCo.prototype.wr = function (addr, v) {
  addr &= 0xFFFF; v &= 0xFF;
  if (addr < 0x8000) { this.ram[addr] = v; return; }
  if (addr >= 0xFF00 && addr < 0xFF20) { this.piaWrite(this.pia0, 0, addr & 3, v); return; }
  if (addr >= 0xFF20 && addr < 0xFF40) { this.piaWrite(this.pia1, 1, addr & 3, v); return; }
  if (addr >= 0xFFC0 && addr < 0xFFE0) { this.samWrite(addr); return; }
};
CoCo.prototype.rd16 = function (a) { return (this.rd(a) << 8) | this.rd(a + 1); };

// ------------------------------------------------------------------ SAM
CoCo.prototype.samWrite = function (addr) {
  var n = (addr - 0xFFC0) >> 1, set = addr & 1;
  var bit = function (v, i) { return set ? (v | (1 << i)) : (v & ~(1 << i)); };
  if (n < 3) this.samV = bit(this.samV, n);
  else if (n < 10) this.samF = bit(this.samF, n - 3);
};

// ------------------------------------------------------------------ PIAs
CoCo.prototype.piaRead = function (p, which, reg) {
  switch (reg) {
    case 0:
      if (p.cra & 4) {
        p.cra &= 0x3F;                  // clear IRQ flags
        return this.portA(which);
      }
      return p.ddra;
    case 1: return p.cra;
    case 2:
      if (p.crb & 4) {
        p.crb &= 0x3F;
        return this.portB(which);
      }
      return p.ddrb;
    default: return p.crb;
  }
};
CoCo.prototype.portA = function (which) {
  var p = which ? this.pia1 : this.pia0;
  if (which === 0) {
    // keyboard rows: low when a key in a strobed column is pressed
    var strobe = (~p_out(this.pia0.prb, this.pia0.ddrb)) & 0xFF;   // columns driven low
    var v = 0x7F;
    for (var r = 0; r < 7; r++) {
      if (this.keys[r] & strobe) v &= ~(1 << r);
    }
    v |= 0x80;                          // joystick comparator high
    return v;
  }
  // PIA1 A: bit0 cassette comparator, bits 2-7 DAC (outputs)
  var ins = 0xFE | (this.tapeBit & 1);
  return ((p.pra & p.ddra) | (ins & ~p.ddra)) & 0xFF;
};
function p_out(val, ddr) { return (val & ddr) | (~ddr & 0xFF); }
CoCo.prototype.portB = function (which) {
  var p = which ? this.pia1 : this.pia0;
  return (p.prb & p.ddrb) | (0xFF & ~p.ddrb);
};
CoCo.prototype.piaWrite = function (p, which, reg, v) {
  switch (reg) {
    case 0:
      if (p.cra & 4) {
        p.pra = v;
        if (which === 1) this.dacWrite();
      } else p.ddra = v;
      break;
    case 1:
      p.cra = (p.cra & 0xC0) | (v & 0x3F);
      if (which === 1) this.motorUpdate();
      break;
    case 2:
      if (p.crb & 4) {
        p.prb = v;
        if (which === 1) this.sound1 = (v >> 1) & 1, this.dacWrite();
      } else p.ddrb = v;
      break;
    default:
      p.crb = (p.crb & 0xC0) | (v & 0x3F);
      break;
  }
};
CoCo.prototype.dacWrite = function () {
  var p = this.pia1;
  var out = (p.pra & p.ddra) >> 2;                 // 6-bit DAC
  this.dac = out;
  var lvl = (out / 63) * 0.8 + (this.sound1 ? 0.2 : 0);
  var t = this.cycles - this.frameStart;
  this.audioEvents.push(t, lvl);
  if (this.tapeMode === "record" && this.motor) {
    var level = out >= 32 ? 1 : 0;
    if (level !== this.tapeLevel) {
      this.tapeRecord.push(this.cycles - this.tapeLastToggle);
      this.tapeLastToggle = this.cycles; this.tapeLevel = level;
    }
  }
};
CoCo.prototype.motorUpdate = function () {
  var on = ((this.pia1.cra >> 3) & 7) === 6 ? false : (this.pia1.cra & 0x38) === 0x38;
  // CA2 output high = motor on (CRA bits 5-3 = 111)
  if (on !== this.motor) {
    this.motor = on;
    if (on && this.tapeMode === "play") { this.tapeIdx = 0; this.tapeNext = this.cycles + 5000; this.tapeBit = 0; }
    if (on && this.tapeMode === "record") { this.tapeLastToggle = this.cycles; this.tapeLevel = 0; this.tapeRecord = []; }
    if (this.onmotor) this.onmotor(on);
  }
};
CoCo.prototype.tapeAdvance = function () {
  // drive the comparator bit from a recorded stream while the motor runs in play mode
  if (this.tapeMode !== "play" || !this.motor || !this.tapePlay) return;
  while (this.tapeIdx < this.tapePlay.length && this.cycles >= this.tapeNext) {
    this.tapeBit ^= 1;
    this.tapeNext += this.tapePlay[this.tapeIdx++];
  }
};

// ------------------------------------------------------------------ keyboard
// CoCo matrix [row][col]
CoCo.KEYMAP = (function () {
  var rows = [
    "@ABCDEFG", "HIJKLMNO", "PQRSTUVW", "XYZ\u2191\u2193\u2190\u2192 ", "01234567", "89:;,-./", "\r\u0001\u0002\u0000\u0000\u0000\u0000\u0003"
  ];
  var map = {};
  rows.forEach(function (r, ri) {
    for (var c = 0; c < 8; c++) map[r[c]] = [ri, c];
  });
  return map;   // \r ENTER, \u0001 CLEAR, \u0002 BREAK, \u0003 SHIFT
})();
CoCo.prototype.key = function (ch, down) {
  var rc = CoCo.KEYMAP[ch];
  if (!rc) return;
  if (down) this.keys[rc[0]] |= (1 << rc[1]);
  else this.keys[rc[0]] &= ~(1 << rc[1]);
};

// ------------------------------------------------------------------ video
CoCo.prototype.displayBase = function () { return (this.samF & 0x7F) << 9; };
// returns Uint8Array of 256*192 bits-as-bytes (0/1) plus whether graphics mode is on
CoCo.prototype.frameBits = function (out) {
  var base = this.displayBase(), i = 0;
  for (var y = 0; y < 192; y++) {
    for (var xb = 0; xb < 32; xb++) {
      var byte = this.ram[(base + y * 32 + xb) & 0x7FFF];
      for (var k = 7; k >= 0; k--) out[i++] = (byte >> k) & 1;
    }
  }
  return out;
};
CoCo.prototype.graphicsOn = function () { return (this.pia1.prb & 0x80) !== 0; };

// ------------------------------------------------------------------ interrupts
CoCo.prototype.irqLine = function () {
  var p = this.pia0;
  return ((p.cra & 0x81) === 0x81) || ((p.crb & 0x81) === 0x81);
};
CoCo.prototype.firqLine = function () {
  var p = this.pia1;
  return ((p.cra & 0x81) === 0x81) || ((p.crb & 0x81) === 0x81);
};

// ------------------------------------------------------------------ CPU helpers
CoCo.prototype.fetch = function () { var v = this.rd(this.pc); this.pc = (this.pc + 1) & 0xFFFF; return v; };
CoCo.prototype.fetch16 = function () { var h = this.fetch(); return (h << 8) | this.fetch(); };
CoCo.prototype.push8s = function (v) { this.s = (this.s - 1) & 0xFFFF; this.wr(this.s, v); };
CoCo.prototype.push16s = function (v) { this.push8s(v & 0xFF); this.push8s(v >> 8); };
CoCo.prototype.push8u = function (v) { this.u = (this.u - 1) & 0xFFFF; this.wr(this.u, v); };
CoCo.prototype.push16u = function (v) { this.push8u(v & 0xFF); this.push8u(v >> 8); };
CoCo.prototype.pull8s = function () { var v = this.rd(this.s); this.s = (this.s + 1) & 0xFFFF; return v; };
CoCo.prototype.pull16s = function () { var h = this.pull8s(); return (h << 8) | this.pull8s(); };
CoCo.prototype.pull8u = function () { var v = this.rd(this.u); this.u = (this.u + 1) & 0xFFFF; return v; };
CoCo.prototype.pull16u = function () { var h = this.pull8u(); return (h << 8) | this.pull8u(); };
CoCo.prototype.getD = function () { return (this.a << 8) | this.b; };
CoCo.prototype.setD = function (v) { this.a = (v >> 8) & 0xFF; this.b = v & 0xFF; };

CoCo.prototype.pushAll = function (stackS) {
  var push16 = stackS ? this.push16s : this.push16u, push8 = stackS ? this.push8s : this.push8u;
  var sp = stackS ? "u" : "s";
  push16.call(this, this.pc);
  push16.call(this, this[sp]);
  push16.call(this, this.y); push16.call(this, this.x);
  push8.call(this, this.dp); push8.call(this, this.b); push8.call(this, this.a); push8.call(this, this.cc);
};

CoCo.prototype.interrupt = function (kind) {
  // kind: 'irq' 'firq' 'nmi' 'swi' 'swi2' 'swi3'
  var vec;
  if (kind === "firq") {
    this.push16s(this.pc); this.push8s(this.cc & ~CC_E);
    this.cc |= CC_I | CC_F; vec = 0xFFF6; this.cycles += 10;
  } else {
    this.cc |= CC_E;
    this.pushAll(true);
    if (kind === "irq") { this.cc |= CC_I; vec = 0xFFF8; }
    else if (kind === "nmi") { this.cc |= CC_I | CC_F; vec = 0xFFFC; }
    else if (kind === "swi") { this.cc |= CC_I | CC_F; vec = 0xFFFA; }
    else if (kind === "swi2") vec = 0xFFF4; else vec = 0xFFF2;
    this.cycles += 19;
  }
  this.pc = this.rd16(vec);
};

// Effective address decoding. Returns address; adds extra cycles to this.cycles.
CoCo.prototype.indexed = function () {
  var pb = this.fetch(), r, ea;
  var regs = ["x", "y", "u", "s"];
  if (!(pb & 0x80)) {
    var off = pb & 0x1F; if (off & 0x10) off -= 0x20;
    r = regs[(pb >> 5) & 3];
    this.cycles += 1;
    return (this[r] + off) & 0xFFFF;
  }
  r = regs[(pb >> 5) & 3];
  var ind = pb & 0x10;
  switch (pb & 0x0F) {
    case 0: ea = this[r]; this[r] = (this[r] + 1) & 0xFFFF; this.cycles += 2; break;
    case 1: ea = this[r]; this[r] = (this[r] + 2) & 0xFFFF; this.cycles += 3; break;
    case 2: this[r] = (this[r] - 1) & 0xFFFF; ea = this[r]; this.cycles += 2; break;
    case 3: this[r] = (this[r] - 2) & 0xFFFF; ea = this[r]; this.cycles += 3; break;
    case 4: ea = this[r]; break;
    case 5: ea = (this[r] + ((this.b << 24) >> 24)) & 0xFFFF; this.cycles += 1; break;
    case 6: ea = (this[r] + ((this.a << 24) >> 24)) & 0xFFFF; this.cycles += 1; break;
    case 8: var o8 = (this.fetch() << 24) >> 24; ea = (this[r] + o8) & 0xFFFF; this.cycles += 1; break;
    case 9: var o16 = (this.fetch16() << 16) >> 16; ea = (this[r] + o16) & 0xFFFF; this.cycles += 4; break;
    case 0xB: ea = (this[r] + this.getD()) & 0xFFFF; this.cycles += 4; break;
    case 0xC: var p8 = (this.fetch() << 24) >> 24; ea = (this.pc + p8) & 0xFFFF; this.cycles += 1; break;
    case 0xD: var p16 = (this.fetch16() << 16) >> 16; ea = (this.pc + p16) & 0xFFFF; this.cycles += 5; break;
    case 0xF: ea = this.fetch16(); this.cycles += 2; break;
    default: ea = 0;
  }
  if (ind) { ea = this.rd16(ea); this.cycles += 3; }
  return ea;
};

// ------------------------------------------------------------------ ALU
CoCo.prototype.setNZ8 = function (v) {
  this.cc = (this.cc & ~(CC_N | CC_Z)) | ((v & 0x80) ? CC_N : 0) | ((v & 0xFF) === 0 ? CC_Z : 0);
};
CoCo.prototype.setNZ16 = function (v) {
  this.cc = (this.cc & ~(CC_N | CC_Z)) | ((v & 0x8000) ? CC_N : 0) | ((v & 0xFFFF) === 0 ? CC_Z : 0);
};
CoCo.prototype.add8 = function (a, b, c) {
  var r = a + b + c, cc = this.cc & ~(CC_H | CC_N | CC_Z | CC_V | CC_C);
  if (((a & 15) + (b & 15) + c) > 15) cc |= CC_H;
  if (r & 0x100) cc |= CC_C;
  r &= 0xFF;
  if (r & 0x80) cc |= CC_N;
  if (r === 0) cc |= CC_Z;
  if ((~(a ^ b) & (a ^ r)) & 0x80) cc |= CC_V;
  this.cc = cc; return r;
};
CoCo.prototype.sub8 = function (a, b, c) {
  var r = a - b - c, cc = this.cc & ~(CC_N | CC_Z | CC_V | CC_C);
  if (r < 0) cc |= CC_C;
  r &= 0xFF;
  if (r & 0x80) cc |= CC_N;
  if (r === 0) cc |= CC_Z;
  if (((a ^ b) & (a ^ r)) & 0x80) cc |= CC_V;
  this.cc = cc; return r;
};
CoCo.prototype.add16 = function (a, b) {
  var r = a + b, cc = this.cc & ~(CC_N | CC_Z | CC_V | CC_C);
  if (r & 0x10000) cc |= CC_C;
  r &= 0xFFFF;
  if (r & 0x8000) cc |= CC_N;
  if (r === 0) cc |= CC_Z;
  if ((~(a ^ b) & (a ^ r)) & 0x8000) cc |= CC_V;
  this.cc = cc; return r;
};
CoCo.prototype.sub16 = function (a, b) {
  var r = a - b, cc = this.cc & ~(CC_N | CC_Z | CC_V | CC_C);
  if (r < 0) cc |= CC_C;
  r &= 0xFFFF;
  if (r & 0x8000) cc |= CC_N;
  if (r === 0) cc |= CC_Z;
  if (((a ^ b) & (a ^ r)) & 0x8000) cc |= CC_V;
  this.cc = cc; return r;
};
CoCo.prototype.logic8 = function (v) {
  this.cc &= ~CC_V; this.setNZ8(v); return v & 0xFF;
};
CoCo.prototype.ld8 = function (v) { this.cc &= ~CC_V; this.setNZ8(v); return v & 0xFF; };
CoCo.prototype.ld16 = function (v) { this.cc &= ~CC_V; this.setNZ16(v); return v & 0xFFFF; };

// unary read-modify-write on a byte value, op selects the function
CoCo.prototype.unary = function (op, v) {
  var cc = this.cc, r;
  switch (op) {
    case 0x0: // NEG
      r = (0 - v) & 0xFF; this.cc = cc & ~(CC_N | CC_Z | CC_V | CC_C);
      if (r & 0x80) this.cc |= CC_N; if (r === 0) this.cc |= CC_Z;
      if (v === 0x80) this.cc |= CC_V; if (v !== 0) this.cc |= CC_C; return r;
    case 0x3: // COM
      r = (~v) & 0xFF; this.cc = (cc & ~(CC_N | CC_Z | CC_V)) | CC_C; this.setNZ8(r); return r;
    case 0x4: // LSR
      r = v >> 1; this.cc = (cc & ~(CC_N | CC_Z | CC_C)) | (v & 1 ? CC_C : 0); if (r === 0) this.cc |= CC_Z; return r;
    case 0x6: // ROR
      r = ((cc & CC_C) ? 0x80 : 0) | (v >> 1); this.cc = (cc & ~(CC_N | CC_Z | CC_C)) | (v & 1 ? CC_C : 0); this.setNZ8(r); return r;
    case 0x7: // ASR
      r = (v & 0x80) | (v >> 1); this.cc = (cc & ~(CC_N | CC_Z | CC_C)) | (v & 1 ? CC_C : 0); this.setNZ8(r); return r;
    case 0x8: // LSL/ASL
      r = (v << 1) & 0xFF; this.cc = cc & ~(CC_N | CC_Z | CC_V | CC_C);
      if (v & 0x80) this.cc |= CC_C; if (r & 0x80) this.cc |= CC_N; if (r === 0) this.cc |= CC_Z;
      if (((v >> 7) ^ (v >> 6)) & 1) this.cc |= CC_V; return r;
    case 0x9: // ROL
      r = ((v << 1) | ((cc & CC_C) ? 1 : 0)) & 0xFF; this.cc = cc & ~(CC_N | CC_Z | CC_V | CC_C);
      if (v & 0x80) this.cc |= CC_C; if (r & 0x80) this.cc |= CC_N; if (r === 0) this.cc |= CC_Z;
      if (((v >> 7) ^ (v >> 6)) & 1) this.cc |= CC_V; return r;
    case 0xA: // DEC
      r = (v - 1) & 0xFF; this.cc = cc & ~(CC_N | CC_Z | CC_V); this.setNZ8(r); if (v === 0x80) this.cc |= CC_V; return r;
    case 0xC: // INC
      r = (v + 1) & 0xFF; this.cc = cc & ~(CC_N | CC_Z | CC_V); this.setNZ8(r); if (v === 0x7F) this.cc |= CC_V; return r;
    case 0xD: // TST
      this.cc = cc & ~CC_V; this.setNZ8(v); return v;
    case 0xF: // CLR
      this.cc = (cc & ~(CC_N | CC_V | CC_C)) | CC_Z; return 0;
  }
  throw new Error("bad unary " + op);
};

CoCo.prototype.rmw = function (ea, lo) {
  if (lo === 0xD) { this.unary(0xD, this.rd(ea)); return; }
  this.wr(ea, this.unary(lo, (lo === 0xF) ? 0 : this.rd(ea)));
};

CoCo.prototype.cond = function (c) {
  var cc = this.cc, C = cc & CC_C, Z = cc & CC_Z, N = (cc & CC_N) ? 1 : 0, V = (cc & CC_V) ? 1 : 0;
  switch (c) {
    case 0: return true;
    case 1: return false;
    case 2: return !C && !Z;
    case 3: return !!(C || Z);
    case 4: return !C;
    case 5: return !!C;
    case 6: return !Z;
    case 7: return !!Z;
    case 8: return !V;
    case 9: return !!V;
    case 10: return !N;
    case 11: return !!N;
    case 12: return N === V;
    case 13: return N !== V;
    case 14: return !Z && N === V;
    default: return !!Z || N !== V;
  }
};

// register access for TFR/EXG: 0 D 1 X 2 Y 3 U 4 S 5 PC 8 A 9 B 10 CC 11 DP
CoCo.prototype.getReg = function (n) {
  switch (n) {
    case 0: return this.getD(); case 1: return this.x; case 2: return this.y; case 3: return this.u;
    case 4: return this.s; case 5: return this.pc;
    case 8: return this.a; case 9: return this.b; case 10: return this.cc; case 11: return this.dp;
  }
  return 0xFFFF;
};
CoCo.prototype.setReg = function (n, v) {
  switch (n) {
    case 0: this.setD(v); break; case 1: this.x = v & 0xFFFF; break; case 2: this.y = v & 0xFFFF; break;
    case 3: this.u = v & 0xFFFF; break; case 4: this.s = v & 0xFFFF; break; case 5: this.pc = v & 0xFFFF; break;
    case 8: this.a = v & 0xFF; break; case 9: this.b = v & 0xFF; break; case 10: this.cc = v & 0xFF; break;
    case 11: this.dp = v & 0xFF; break;
  }
};

CoCo.prototype.pshs = function (mask, useS) {
  var p8 = useS ? this.push8s : this.push8u, p16 = useS ? this.push16s : this.push16u;
  var other = useS ? this.u : this.s;
  if (mask & 0x80) p16.call(this, this.pc);
  if (mask & 0x40) p16.call(this, other);
  if (mask & 0x20) p16.call(this, this.y);
  if (mask & 0x10) p16.call(this, this.x);
  if (mask & 0x08) p8.call(this, this.dp);
  if (mask & 0x04) p8.call(this, this.b);
  if (mask & 0x02) p8.call(this, this.a);
  if (mask & 0x01) p8.call(this, this.cc);
};
CoCo.prototype.puls = function (mask, useS) {
  var g8 = useS ? this.pull8s : this.pull8u, g16 = useS ? this.pull16s : this.pull16u;
  if (mask & 0x01) this.cc = g8.call(this);
  if (mask & 0x02) this.a = g8.call(this);
  if (mask & 0x04) this.b = g8.call(this);
  if (mask & 0x08) this.dp = g8.call(this);
  if (mask & 0x10) this.x = g16.call(this);
  if (mask & 0x20) this.y = g16.call(this);
  if (mask & 0x40) { if (useS) this.u = g16.call(this); else this.s = g16.call(this); }
  if (mask & 0x80) this.pc = g16.call(this);
};

// ------------------------------------------------------------------ execute one instruction
CoCo.prototype.step = function () {
  if (this.pc >= 0xA000 && this.pc < 0xA200) {
    var h = this.traps[this.pc];
    if (h) { if (!h.call(this)) this.pc = this.pull16s(); this.cycles += 30; return; }
  }
  var op = this.fetch();
  var t, ea, v, r;
  this.cycles += 2;
  if (op === 0x10) return this.page2(this.fetch());
  if (op === 0x11) return this.page3(this.fetch());
  var hi = op >> 4, lo = op & 15;
  switch (hi) {
    case 0x0: // direct unary
      if (lo === 0xE) { this.pc = (this.dp << 8) | this.fetch(); this.cycles += 1; return; }
      if (lo === 1 || lo === 2 || lo === 5 || lo === 0xB) return this.illegal(op);
      ea = (this.dp << 8) | this.fetch();
      this.cycles += 4;
      this.rmw(ea, lo);
      return;
    case 0x1:
      switch (lo) {
        case 2: return;
        case 3: // SYNC
          this.halted = true; this.syncing = true; this.cycles += 2; return;
        case 6: r = this.fetch16(); this.pc = (this.pc + r) & 0xFFFF; this.cycles += 3; return;
        case 7: r = this.fetch16(); this.push16s(this.pc); this.pc = (this.pc + r) & 0xFFFF; this.cycles += 7; return;
        case 9: this.daa(); return;
        case 0xA: this.cc |= this.fetch(); this.cycles += 1; return;
        case 0xC: this.cc &= this.fetch(); this.cycles += 1; return;
        case 0xD: this.a = this.b & 0x80 ? 0xFF : 0; this.cc &= ~(CC_N | CC_Z); this.setNZ16(this.getD()); return;
        case 0xE: t = this.fetch(); r = this.getReg(t >> 4); v = this.getReg(t & 15);
          this.setReg(t >> 4, v); this.setReg(t & 15, r); this.cycles += 6; return;
        case 0xF: t = this.fetch(); this.setReg(t & 15, this.getReg(t >> 4)); this.cycles += 4; return;
      }
      return this.illegal(op);
    case 0x2: // short branch
      r = (this.fetch() << 24) >> 24;
      if (this.cond(lo)) this.pc = (this.pc + r) & 0xFFFF;
      this.cycles += 1; return;
    case 0x3:
      switch (lo) {
        case 0: case 1: case 2: case 3:
          ea = this.indexed();
          if (lo === 0) { this.x = ea; this.cc = (this.cc & ~CC_Z) | (ea === 0 ? CC_Z : 0); }
          else if (lo === 1) { this.y = ea; this.cc = (this.cc & ~CC_Z) | (ea === 0 ? CC_Z : 0); }
          else if (lo === 2) this.s = ea; else this.u = ea;
          this.cycles += 2; return;
        case 4: t = this.fetch(); this.pshs(t, true); this.cycles += 3 + bitsCount(t); return;
        case 5: t = this.fetch(); this.puls(t, true); this.cycles += 3 + bitsCount(t); return;
        case 6: t = this.fetch(); this.pshs(t, false); this.cycles += 3 + bitsCount(t); return;
        case 7: t = this.fetch(); this.puls(t, false); this.cycles += 3 + bitsCount(t); return;
        case 9: this.pc = this.pull16s(); this.cycles += 3; return;
        case 0xA: this.x = (this.x + this.b) & 0xFFFF; this.cycles += 1; return;
        case 0xB:
          this.cc = this.pull8s();
          if (this.cc & CC_E) { this.a = this.pull8s(); this.b = this.pull8s(); this.dp = this.pull8s();
            this.x = this.pull16s(); this.y = this.pull16s(); this.u = this.pull16s(); this.cycles += 9; }
          this.pc = this.pull16s(); this.cycles += 3; return;
        case 0xC: // CWAI
          t = this.fetch(); this.cc &= t; this.cc |= CC_E; this.pushAll(true);
          this.halted = true; this.cwai = true; this.syncing = false; this.cycles += 18; return;
        case 0xD: // MUL
          r = this.a * this.b; this.setD(r);
          this.cc = (this.cc & ~(CC_Z | CC_C)) | (r === 0 ? CC_Z : 0) | ((r & 0x80) ? CC_C : 0);
          this.cycles += 9; return;
        case 0xF: this.interrupt("swi"); return;
      }
      return this.illegal(op);
    case 0x4: case 0x5: // inherent A / B
      t = (hi === 4) ? "a" : "b";
      if (lo === 1 || lo === 2 || lo === 5 || lo === 0xB || lo === 0xE) return this.illegal(op);
      this[t] = this.unary(lo, this[t]); return;
    case 0x6: // indexed unary
      ea = this.indexed();
      if (lo === 0xE) { this.pc = ea; return; }
      if (lo === 1 || lo === 2 || lo === 5 || lo === 0xB) return this.illegal(op);
      this.cycles += 4;
      this.rmw(ea, lo); return;
    case 0x7: // extended unary
      ea = this.fetch16();
      if (lo === 0xE) { this.pc = ea; this.cycles += 1; return; }
      if (lo === 1 || lo === 2 || lo === 5 || lo === 0xB) return this.illegal(op);
      this.cycles += 5;
      this.rmw(ea, lo); return;
    default: break;
  }
  // 0x80-0xFF: accumulator/16-bit loads, stores, arithmetic
  var mode = (op >> 4) & 3;          // 0 imm (0x80,0xC0), 1 direct, 2 indexed, 3 extended
  var isB = op >= 0xC0;
  var low = op & 15;
  if (op === 0x8D) { // BSR
    r = (this.fetch() << 24) >> 24; this.push16s(this.pc); this.pc = (this.pc + r) & 0xFFFF; this.cycles += 5; return;
  }
  // determine operand size/kind
  var sixteen = false, store = false, kind = low;
  if (!isB) {
    if (low === 3 || low === 0xC || low === 0xE || low === 0xF || low === 0xD) sixteen = true;
  } else {
    if (low === 3 || low === 0xC || low === 0xE || low === 0xD || low === 0xF) sixteen = true;
  }
  if (!isB && low === 7) store = true;
  if (isB && low === 7) store = true;
  if (low === 0xD && mode !== 0) store = (isB); // 0x9D/AD/BD = JSR; 0xDD/ED/FD = STD
  if (low === 0xF) store = true;               // STX/STU
  if (!isB && low === 0xD) store = false;
  // operand fetch
  var addr = 0;
  if (mode === 0) {
    if (store || (low === 0xD && !isB)) return this.illegal(op);
    if (sixteen) { v = this.fetch16(); this.cycles += 1; } else { v = this.fetch(); }
  } else {
    if (mode === 1) addr = (this.dp << 8) | this.fetch();
    else if (mode === 2) addr = this.indexed();
    else { addr = this.fetch16(); this.cycles += 1; }
    this.cycles += 1;
    if (!store && !(low === 0xD && !isB)) v = sixteen ? this.rd16(addr) : this.rd(addr);
  }
  var cc, d;
  if (!isB) {
    switch (low) {
      case 0x0: this.a = this.sub8(this.a, v, 0); return;
      case 0x1: this.sub8(this.a, v, 0); return;
      case 0x2: this.a = this.sub8(this.a, v, (this.cc & CC_C) ? 1 : 0); return;
      case 0x3: this.setD(this.sub16(this.getD(), v)); this.cycles += 2; return;
      case 0x4: this.a = this.logic8(this.a & v); return;
      case 0x5: this.logic8(this.a & v); return;
      case 0x6: this.a = this.ld8(v); return;
      case 0x7: this.cc &= ~CC_V; this.setNZ8(this.a); this.wr(addr, this.a); return;
      case 0x8: this.a = this.logic8(this.a ^ v); return;
      case 0x9: this.a = this.add8(this.a, v, (this.cc & CC_C) ? 1 : 0); return;
      case 0xA: this.a = this.logic8(this.a | v); return;
      case 0xB: this.a = this.add8(this.a, v, 0); return;
      case 0xC: this.sub16(this.x, v); this.cycles += 2; return;
      case 0xD: // JSR (not immediate)
        this.push16s(this.pc); this.pc = addr; this.cycles += 4; return;
      case 0xE: this.x = this.ld16(v); return;
      case 0xF: this.cc &= ~CC_V; this.setNZ16(this.x); this.wr(addr, this.x >> 8); this.wr(addr + 1, this.x & 0xFF); return;
    }
  } else {
    switch (low) {
      case 0x0: this.b = this.sub8(this.b, v, 0); return;
      case 0x1: this.sub8(this.b, v, 0); return;
      case 0x2: this.b = this.sub8(this.b, v, (this.cc & CC_C) ? 1 : 0); return;
      case 0x3: this.setD(this.add16(this.getD(), v)); this.cycles += 2; return;
      case 0x4: this.b = this.logic8(this.b & v); return;
      case 0x5: this.logic8(this.b & v); return;
      case 0x6: this.b = this.ld8(v); return;
      case 0x7: this.cc &= ~CC_V; this.setNZ8(this.b); this.wr(addr, this.b); return;
      case 0x8: this.b = this.logic8(this.b ^ v); return;
      case 0x9: this.b = this.add8(this.b, v, (this.cc & CC_C) ? 1 : 0); return;
      case 0xA: this.b = this.logic8(this.b | v); return;
      case 0xB: this.b = this.add8(this.b, v, 0); return;
      case 0xC: this.setD(this.ld16(v)); return;
      case 0xD: d = this.getD(); this.cc &= ~CC_V; this.setNZ16(d); this.wr(addr, d >> 8); this.wr(addr + 1, d & 0xFF); return;
      case 0xE: this.u = this.ld16(v); return;
      case 0xF: this.cc &= ~CC_V; this.setNZ16(this.u); this.wr(addr, this.u >> 8); this.wr(addr + 1, this.u & 0xFF); return;
    }
  }
  return this.illegal(op);
};

function bitsCount(m) {
  var n = 0;
  if (m & 0x01) n += 1; if (m & 0x02) n += 1; if (m & 0x04) n += 1; if (m & 0x08) n += 1;
  if (m & 0x10) n += 2; if (m & 0x20) n += 2; if (m & 0x40) n += 2; if (m & 0x80) n += 2;
  return n;
}

CoCo.prototype.daa = function () {
  var a = this.a, cf = 0, cc = this.cc;
  var lsn = a & 15, msn = a >> 4;
  if ((cc & CC_H) || lsn > 9) cf |= 0x06;
  if ((cc & CC_C) || msn > 9 || (msn > 8 && lsn > 9)) cf |= 0x60;
  var r = a + cf;
  this.cc = (cc & ~(CC_N | CC_Z | CC_V)) | ((r > 0xFF) ? CC_C : 0) | ((cc & CC_C) ? CC_C : 0);
  this.a = r & 0xFF; this.setNZ8(this.a);
  this.cycles += 0;
};

CoCo.prototype.illegal = function (op) {
  this.badOp = (this.badOp || 0) + 1;
  this.lastBad = op;
};

CoCo.prototype.page2 = function (op) {
  var addr, v, r;
  this.cycles += 1;
  if (op >= 0x21 && op <= 0x2F) {            // long branches
    r = this.fetch16();
    if (this.cond(op & 15)) { this.pc = (this.pc + r) & 0xFFFF; this.cycles += 1; }
    this.cycles += 2; return;
  }
  if (op === 0x3F) { this.interrupt("swi2"); return; }
  var hi = op >> 4, mode = (op >> 4) & 3, low = op & 15;
  var read = function (m) {
    if (mode === 0) { return m.fetch16(); }
    if (mode === 1) addr = (m.dp << 8) | m.fetch(); else if (mode === 2) addr = m.indexed(); else addr = m.fetch16();
    return m.rd16(addr);
  };
  switch (op) {
    case 0x83: v = this.fetch16(); this.sub16(this.getD(), v); this.cycles += 3; return;
    case 0x93: case 0xA3: case 0xB3: v = read(this); this.sub16(this.getD(), v); this.cycles += 4; return;
    case 0x8C: v = this.fetch16(); this.sub16(this.y, v); this.cycles += 3; return;
    case 0x9C: case 0xAC: case 0xBC: v = read(this); this.sub16(this.y, v); this.cycles += 4; return;
    case 0x8E: this.y = this.ld16(this.fetch16()); this.cycles += 2; return;
    case 0x9E: case 0xAE: case 0xBE: this.y = this.ld16(read(this)); this.cycles += 4; return;
    case 0xCE: this.s = this.ld16(this.fetch16()); this.cycles += 2; return;
    case 0xDE: case 0xEE: case 0xFE: this.s = this.ld16(read(this)); this.cycles += 4; return;
    case 0x9F: case 0xAF: case 0xBF:
      if (mode === 1) addr = (this.dp << 8) | this.fetch(); else if (mode === 2) addr = this.indexed(); else addr = this.fetch16();
      this.cc &= ~CC_V; this.setNZ16(this.y); this.wr(addr, this.y >> 8); this.wr(addr + 1, this.y & 0xFF); this.cycles += 4; return;
    case 0xDF: case 0xEF: case 0xFF:
      if (mode === 1) addr = (this.dp << 8) | this.fetch(); else if (mode === 2) addr = this.indexed(); else addr = this.fetch16();
      this.cc &= ~CC_V; this.setNZ16(this.s); this.wr(addr, this.s >> 8); this.wr(addr + 1, this.s & 0xFF); this.cycles += 4; return;
  }
  return this.illegal(0x1000 | op);
};

CoCo.prototype.page3 = function (op) {
  var addr, v, mode = (op >> 4) & 3;
  this.cycles += 1;
  if (op === 0x3F) { this.interrupt("swi3"); return; }
  var read = function (m) {
    if (mode === 1) addr = (m.dp << 8) | m.fetch(); else if (mode === 2) addr = m.indexed(); else addr = m.fetch16();
    return m.rd16(addr);
  };
  switch (op) {
    case 0x83: v = this.fetch16(); this.sub16(this.u, v); this.cycles += 3; return;
    case 0x93: case 0xA3: case 0xB3: v = read(this); this.sub16(this.u, v); this.cycles += 4; return;
    case 0x8C: v = this.fetch16(); this.sub16(this.s, v); this.cycles += 3; return;
    case 0x9C: case 0xAC: case 0xBC: v = read(this); this.sub16(this.s, v); this.cycles += 4; return;
  }
  return this.illegal(0x1100 | op);
};


// ------------------------------------------------------------------ BASIC ROM services (HLE)
CoCo.prototype.pushKey = function (code) { if (this.keyQueue.length < 32) this.keyQueue.push(code & 0x7F); };
CoCo.prototype.tapeEvent = function (ev) { if (this.ontape) this.ontape(ev, this.tape); };
CoCo.prototype.initBasicStubs = function () {
  var T = this.traps, m = this;
  T[0xA100] = function () {                       // POLCAT: A = ASCII of key or 0, Z set if none
    var k = this.keyQueue.shift();
    if (k === undefined) { this.a = 0; this.cc |= CC_Z; }
    else { this.a = k; this.cc &= ~CC_Z; }
    this.cc &= ~(CC_N | CC_V | CC_C);
  };
  T[0xA104] = function () { };                     // CHROUT (unused)
  T[0xA108] = function () {                        // CSRDON: motor on + find leader (tape is block based)
    this.tapeEvent("sync");
  };
  T[0xA10C] = function () {                        // BLKIN
    var buf = (this.ram[0x7E] << 8) | this.ram[0x7F];
    var blk = this.tape.blocks[this.tape.pos];
    if (!blk) { this.a = 2; this.tapeEvent("eot"); return; }
    this.ram[0x7C] = blk.type; this.ram[0x7D] = blk.len;
    for (var i = 0; i < blk.len; i++) this.ram[(buf + i) & 0x7FFF] = blk.data[i];
    this.tape.pos++;
    this.x = (buf + blk.len) & 0xFFFF; this.a = 0;
    this.tapeEvent("read");
  };
  T[0xA110] = function () {                        // BLKOUT
    var buf = (this.ram[0x7E] << 8) | this.ram[0x7F];
    var type = this.ram[0x7C], len = this.ram[0x7D], data = [];
    for (var i = 0; i < len; i++) data.push(this.ram[(buf + i) & 0x7FFF]);
    this.tape.blocks.length = this.tape.pos;       // recording over the old tape erases what follows
    this.tape.blocks.push({ type: type, len: len, data: data });
    this.tape.pos++;
    this.x = (buf + len) & 0xFFFF; this.a = 0;
    this.tapeEvent(type === 0xFF ? "write-end" : "write");
  };
  T[0xA114] = function () { };                     // JOYIN (unused)
  T[0xA118] = function () { this.tapeEvent("leader"); };   // WRTLDR
  T[0xA027] = function () {                        // BASIC warm start after a tape error: restart the Pak
    this.tapeEvent("error");
    this.pc = 0xC000; this.s = 0x0400; this.halted = false; this.cwai = false; this.cc = CC_I | CC_F;
    return true;
  };
};

// ------------------------------------------------------------------ run a frame
CoCo.prototype.runFrame = function () {
  var target = this.cycles + CoCo.CYCLES_PER_FRAME;
  this.frameStart = this.cycles;
  this.audioEvents.length = 0;
  var nextLine = this.cycles + 57, line = 0;
  while (this.cycles < target) {
    // interrupts
    if (this.halted) {
      // waiting for an interrupt (SYNC resumes even if masked; CWAI services)
      var irq = this.irqLine(), firq = this.firqLine();
      if (this.cwai) {
        if (firq && !(this.cc & CC_F)) { this.halted = false; this.cwai = false; this.serviceWaited("firq"); }
        else if (irq && !(this.cc & CC_I)) { this.halted = false; this.cwai = false; this.serviceWaited("irq"); }
      } else if (irq || firq) {
        this.halted = false;
        if (firq && !(this.cc & CC_F)) this.interrupt("firq");
        else if (irq && !(this.cc & CC_I)) this.interrupt("irq");
      }
      if (this.halted) {
        // fast-forward idle time to the next line boundary or event
        this.cycles = Math.min(target, nextLine > this.cycles ? nextLine : this.cycles + 1);
      }
    } else {
      if (this.firqLine() && !(this.cc & CC_F)) this.interrupt("firq");
      else if (this.irqLine() && !(this.cc & CC_I)) this.interrupt("irq");
      else this.step();
    }
    this.tapeAdvance();
    while (this.cycles >= nextLine && line < 262) {
      nextLine += 57; line++;
      // CA1 (HS) every line: set flag if configured for the matching edge (ignored by the Pak)
      if (line === 192 && !(this.pia0.crb & 2)) this.pia0.crb |= 0x80;     // FS falling edge
      if (line === 262 && (this.pia0.crb & 2)) this.pia0.crb |= 0x80;      // FS rising edge
    }
  }
  return this.audioEvents;
};
CoCo.prototype.serviceWaited = function (kind) {
  // CWAI already pushed the full state; just take the vector.
  this.cc |= (kind === "firq") ? (CC_I | CC_F) : CC_I;
  this.pc = this.rd16(kind === "firq" ? 0xFFF6 : 0xFFF8);
  this.cycles += 4;
};

root.CoCo = CoCo;
if (typeof module !== "undefined") module.exports = CoCo;
})(typeof window !== "undefined" ? window : globalThis);
