#!/usr/bin/env python3
"""Small two-pass (iterated) 6809 assembler, written for the released
Dungeons of Daggorath source (lwasm/EDTASM-style syntax with MACR macros).
Usage: asm6809.py MAIN.ASM out.bin [--listing out.lst]
"""
import os, re, sys

# ---------------------------------------------------------------- opcode tables
def build_tables():
    inh = {}      # mnem -> bytes
    ops = {}      # mnem -> dict(mode -> opcode bytes)
    def I(m, *b): inh[m] = bytes(b)
    # inherent, page 0
    for m, o in [("NOP",0x12),("SYNC",0x13),("DAA",0x19),("SEX",0x1D),("RTS",0x39),("ABX",0x3A),
                 ("RTI",0x3B),("MUL",0x3D),("SWI",0x3F)]:
        I(m, o)
    I("SWI2", 0x10, 0x3F); I("SWI3", 0x11, 0x3F)
    un = {"NEG":0,"COM":3,"LSR":4,"ROR":6,"ASR":7,"LSL":8,"ASL":8,"ROL":9,"DEC":0xA,"INC":0xC,"TST":0xD,"CLR":0xF}
    for m, o in un.items():
        I(m+"A", 0x40+o); I(m+"B", 0x50+o)
        ops[m] = {"dir": bytes([0x00+o]), "idx": bytes([0x60+o]), "ext": bytes([0x70+o])}
    ops["JMP"] = {"dir": b"\x0E", "idx": b"\x6E", "ext": b"\x7E"}
    # 8-bit/16-bit arithmetic: base (imm/dir/idx/ext = base, +0x10, +0x20, +0x30)
    def grp(m, base, sizes=("imm","dir","idx","ext"), prefix=b""):
        d = {}
        off = {"imm":0x00,"dir":0x10,"idx":0x20,"ext":0x30}
        for s in sizes:
            d[s] = prefix + bytes([base+off[s]])
        ops.setdefault(m, {}).update(d)
    A = {"SUB":0x80,"CMP":0x81,"SBC":0x82,"AND":0x84,"BIT":0x85,"LD":0x86,"EOR":0x88,"ADC":0x89,"OR":0x8A,"ADD":0x8B}
    for m, b in A.items():
        grp(m+"A", b)
        grp(m+"B", b+0x40)
    grp("STA", 0x87, ("dir","idx","ext")); grp("STB", 0xC7, ("dir","idx","ext"))
    grp("SUBD", 0x83); grp("ADDD", 0xC3); grp("LDD", 0xCC); grp("STD", 0xCD, ("dir","idx","ext"))
    grp("CMPX", 0x8C); grp("LDX", 0x8E); grp("STX", 0x8F, ("dir","idx","ext"))
    grp("LDU", 0xCE); grp("STU", 0xCF, ("dir","idx","ext"))
    grp("JSR", 0x8D, ("dir","idx","ext"))
    ops["JSR"] = {"dir": b"\x9D", "idx": b"\xAD", "ext": b"\xBD"}
    # page 2
    grp("CMPD", 0x83, prefix=b"\x10"); grp("CMPY", 0x8C, prefix=b"\x10")
    grp("LDY", 0x8E, prefix=b"\x10"); grp("STY", 0x8F, ("dir","idx","ext"), prefix=b"\x10")
    grp("LDS", 0xCE, prefix=b"\x10"); grp("STS", 0xCF, ("dir","idx","ext"), prefix=b"\x10")
    # page 3
    grp("CMPU", 0x83, prefix=b"\x11"); grp("CMPS", 0x8C, prefix=b"\x11")
    # LEA
    ops["LEAX"] = {"idx": b"\x30"}; ops["LEAY"] = {"idx": b"\x31"}
    ops["LEAS"] = {"idx": b"\x32"}; ops["LEAU"] = {"idx": b"\x33"}
    # the memory-op table above set 'imm' for ST*, fix: STx has no immediate (handled by omission)
    # branches
    cc = ["RA","RN","HI","LS","CC","CS","NE","EQ","VC","VS","PL","MI","GE","LT","GT","LE"]
    br = {}
    for i, c in enumerate(cc):
        br["B"+c] = (b"", 0x20+i); br["LB"+c] = (b"\x10", 0x20+i)
    br["BHS"] = br["BCC"]; br["BLO"] = br["BCS"]; br["LBHS"] = br["LBCC"]; br["LBLO"] = br["LBCS"]
    br["BSR"] = (b"", 0x8D)
    br["LBRA"] = (b"", 0x16); br["LBSR"] = (b"", 0x17)
    return inh, ops, br

INH, OPS, BR = build_tables()
IMM16 = {"SUBD","ADDD","LDD","CMPX","LDX","LDU","CMPD","CMPY","LDY","LDS","CMPU","CMPS"}
REGNUM = {"D":0,"X":1,"Y":2,"U":3,"S":4,"PC":5,"A":8,"B":9,"CC":10,"CCR":10,"DP":11}
STACKBIT = {"CC":0x01,"CCR":0x01,"A":0x02,"B":0x04,"DP":0x08,"X":0x10,"Y":0x20,"U":0x40,"S":0x40,"PC":0x80,"D":0x06}

class AsmError(Exception): pass

# ---------------------------------------------------------------- expressions
SYMSTART = re.compile(r"[A-Za-z_.?@][A-Za-z0-9_$.?@]*")

class Expr:
    def __init__(self, asm, s, pc):
        self.asm, self.s, self.i, self.pc = asm, s, 0, pc
        self.unresolved = False
    def peek(self):
        return self.s[self.i] if self.i < len(self.s) else ""
    def parse(self):
        v = self.p_or()
        if self.i != len(self.s):
            raise AsmError("junk in expression: %r at %d" % (self.s, self.i))
        return v
    def p_or(self):
        v = self.p_xor()
        while self.peek() == "|":
            self.i += 1; v |= self.p_xor()
        return v
    def p_xor(self):
        v = self.p_and()
        while self.peek() == "^":
            self.i += 1; v ^= self.p_and()
        return v
    def p_and(self):
        v = self.p_add()
        while self.peek() == "&":
            self.i += 1; v &= self.p_add()
        return v
    def p_add(self):
        v = self.p_mul()
        while self.peek() in ("+", "-"):
            op = self.s[self.i]; self.i += 1
            r = self.p_mul()
            v = v + r if op == "+" else v - r
        return v
    def p_mul(self):
        v = self.p_un()
        while self.peek() in ("*", "/", "%"):
            op = self.s[self.i]; self.i += 1
            r = self.p_un()
            if op == "*": v *= r
            elif op == "/":
                v = int(v / r) if r else 0
            else: v = v % r if r else 0
        return v
    def p_un(self):
        c = self.peek()
        if c == "-": self.i += 1; return -self.p_un()
        if c == "+": self.i += 1; return self.p_un()
        if c == "~": self.i += 1; return ~self.p_un()
        return self.p_pri()
    def p_pri(self):
        s, c = self.s, self.peek()
        if c == "(":
            self.i += 1; v = self.p_or()
            if self.peek() != ")": raise AsmError("missing ) in %r" % s)
            self.i += 1; return v
        if c == "$":
            m = re.compile(r"\$([0-9A-Fa-f]+)").match(s, self.i)
            if not m: raise AsmError("bad hex in %r" % s)
            self.i = m.end(); return int(m.group(1), 16)
        if c == "%":
            m = re.compile(r"%([01]+)").match(s, self.i)
            if not m: raise AsmError("bad binary in %r" % s)
            self.i = m.end(); return int(m.group(1), 2)
        if c == "'":
            ch = s[self.i+1] if self.i+1 < len(s) else ""
            self.i += 2
            if self.peek() == "'": self.i += 1
            return ord(ch)
        if c == "*":
            self.i += 1; return self.pc
        if c.isdigit():
            m = re.compile(r"[0-9]+").match(s, self.i)
            self.i = m.end(); return int(m.group(0))
        m = SYMSTART.match(s, self.i)
        if m:
            self.i = m.end()
            name = m.group(0).upper()
            if name in self.asm.syms:
                return self.asm.syms[name]
            self.unresolved = True
            return 0
        raise AsmError("bad expression %r at %d" % (s, self.i))

# ---------------------------------------------------------------- helpers
def split_commas(s):
    out, depth, cur, q = [], 0, "", None
    for ch in s:
        if q:
            cur += ch
            if ch == q: q = None
            continue
        if ch in "'\"" and not (ch == "'" and False):
            q = ch; cur += ch; continue
        if ch in "([": depth += 1
        elif ch in ")]": depth -= 1
        if ch == "," and depth == 0:
            out.append(cur); cur = ""
        else:
            cur += ch
    out.append(cur)
    return out

def tokenise(line):
    """returns (label, mnem, operand) from a raw source line (comment removed)."""
    label = ""
    i, n = 0, len(line)
    if line[0] not in " \t":
        j = i
        while j < n and line[j] not in " \t": j += 1
        label = line[i:j]; i = j
        if label.endswith(":"): label = label[:-1]
    while i < n and line[i] in " \t": i += 1
    j = i
    while j < n and line[j] not in " \t": j += 1
    mnem = line[i:j]; i = j
    while i < n and line[i] in " \t": i += 1
    # operand field: up to whitespace not inside quotes/parens/brackets
    depth, q, j = 0, None, i
    while j < n:
        ch = line[j]
        if q:
            if ch == q: q = None
        elif ch in "'\"":
            # a lone apostrophe char literal ('A) should not swallow the rest
            if ch == "'" and j + 2 < n + 1 and (j + 2 >= n or line[j+2] != "'"):
                pass  # treat as 1-char literal, no quote mode
            else:
                q = ch
        elif ch in "([": depth += 1
        elif ch in ")]": depth -= 1
        elif ch in " \t" and depth <= 0: break
        elif ch == ";" and depth <= 0: break
        j += 1
    operand = line[i:j]
    if mnem.upper() == "FCC" and i < n:
        d = line[i]; e = line.find(d, i + 1)
        if e > 0: operand = line[i:e + 1]
    return label, mnem, operand

# ---------------------------------------------------------------- assembler
class Asm:
    def __init__(self, srcdir):
        self.srcdir = srcdir
        self.files = {f.upper(): f for f in os.listdir(srcdir)}
        self.syms = {}
        self.macros = {}
        self.mem = bytearray(0x10000)
        self.written = [False] * 0x10000
        self.listing = []
        self.prevsyms = {}
        self.errors = []

    # -- per pass state
    def begin_pass(self):
        self.pc = 0
        self.dp = None
        self.cond = []   # stack of (active, taken_any, parent_active)
        self.macros = {}
        self.curmacro = None
        self.stop = False
        self.mem = bytearray(0x10000)
        self.written = [False] * 0x10000
        self.undef = set()
        self.listing = []

    def active(self):
        return all(c[0] for c in self.cond)

    def load(self, name):
        key = os.path.basename(name).upper()
        if key not in self.files:
            raise AsmError("include not found: " + name)
        with open(os.path.join(self.srcdir, self.files[key]), encoding="latin-1") as f:
            return f.read().splitlines()

    def run_file(self, name, depth=0):
        for lineno, line in enumerate(self.load(name), 1):
            if self.stop: return
            self.where = "%s:%d" % (name, lineno)
            self.process(line, depth)

    def emit(self, bs):
        for b in bs:
            self.mem[self.pc & 0xFFFF] = b & 0xFF
            self.written[self.pc & 0xFFFF] = True
            self.pc += 1

    def val(self, text):
        e = Expr(self, text.strip(), self.pc)
        v = e.parse()
        if e.unresolved:
            self.undef.add(text.strip())
        return v, e.unresolved

    def process(self, line, depth, expanding=False):
        if self.stop: return
        line = line.rstrip("\r\n").expandtabs(8)
        if not line.strip(): return
        # macro definition body capture
        if self.curmacro is not None:
            toks = line.split()
            up = [t.upper() for t in toks]
            if "ENDM" in up[:2] or (up and up[0] == "ENDM"):
                self.curmacro = None
            else:
                self.macros[self.curmacro].append(line)
            return
        if line[0] in ";*" or line.lstrip()[0] == ";":
            return
        label, mnem, operand = tokenise(line)
        m = mnem.upper()
        # conditionals first (also when inactive, for nesting)
        if m in ("IF", "IFNDEF", "IFDEF", "IFNE", "IFEQ", "IFGT", "IFLT", "IFGE", "IFLE"):
            if not self.active():
                self.cond.append((False, True, False)); return
            if m == "IFNDEF": ok = operand.strip().upper() not in self.syms
            elif m == "IFDEF": ok = operand.strip().upper() in self.syms
            else:
                v, _ = self.val(operand)
                ok = {"IF":v!=0,"IFNE":v!=0,"IFEQ":v==0,"IFGT":v>0,"IFLT":v<0,"IFGE":v>=0,"IFLE":v<=0}[m]
            self.cond.append((ok, ok, True)); return
        if m == "ELSE":
            a, taken, parent = self.cond[-1]
            self.cond[-1] = (parent and not taken, True, parent); return
        if m in ("ENDIF", "ENDC"):
            self.cond.pop(); return
        if not self.active(): return

        if m in ("MACR", "MACRO"):
            self.macros[label.upper()] = []
            self.curmacro = label.upper(); return

        # label definition (not for EQU/SET which define it themselves)
        if label and m not in ("EQU", "SET", "="):
            self.define(label, self.pc)

        if not m:
            return
        if m in self.macros_upper():
            body = self.macros[m]
            args = split_commas(operand) if operand else []
            for bl in body:
                def sub(mo):
                    k = int(mo.group(1) or mo.group(2))
                    return args[k-1].strip() if 0 < k <= len(args) else ""
                out = re.sub(r"\\([0-9])|\{(\d+)\}", sub, bl)
                self.process(out, depth + 1, True)
            return
        self.directive_or_insn(label, m, operand, depth)

    def macros_upper(self):
        return self.macros

    def define(self, name, value):
        n = name.upper()
        self.syms[n] = value

    def directive_or_insn(self, label, m, operand, depth):
        try:
            if m == "EQU" or m == "=":
                v, _ = self.val(operand); self.define(label, v); return
            if m == "SET":
                v, _ = self.val(operand); self.define(label, v); return
            if m == "ORG":
                self.pc = self.val(operand)[0]; return
            if m in ("FCB", "DB", "FCB."):
                for part in split_commas(operand):
                    if part.strip() == "": continue
                    self.emit([self.val(part)[0] & 0xFF])
                return
            if m in ("FDB", "DW"):
                for part in split_commas(operand):
                    if part.strip() == "": continue
                    v = self.val(part)[0] & 0xFFFF
                    self.emit([v >> 8, v & 0xFF])
                return
            if m == "FCC":
                d = operand[0]; end = operand.index(d, 1)
                self.emit([ord(c) for c in operand[1:end]]); return
            if m in ("RMB", "DS", "BSZ", "ZMB"):
                n = self.val(operand)[0]
                if m in ("BSZ", "ZMB"): self.emit([0]*n)
                else: self.pc += n
                return
            if m in ("NAM", "PAGE", "TTL", "OPT", "PRAGMA", "SPC", "END", "NAME"):
                if m == "END": pass
                return
            if m == "SETDP":
                v, _ = self.val(operand); self.dp = v & 0xFF; return
            if m in ("INCLUDE", "INCL", "COPY"):
                fn = operand.strip().strip("\"'")
                self.run_file(fn, depth + 1); return
            self.instruction(m, operand)
        except AsmError as e:
            raise AsmError("%s: %s [%s %s]" % (self.where, e, m, operand))

    # ------------------------------------------------------------ instructions
    def instruction(self, m, operand):
        operand = operand.strip()
        if m in INH and not operand:
            self.emit(INH[m]); return
        if m in BR:
            pre, op = BR[m]
            tgt, unres = self.val(operand)
            if pre or m in ("LBRA", "LBSR"):
                sz = len(pre) + 1 + 2
                off = (tgt - (self.pc + sz)) & 0xFFFF
                self.emit(list(pre) + [op, off >> 8, off & 0xFF])
            else:
                off = tgt - (self.pc + 2)
                if not unres and not -128 <= off <= 127:
                    raise AsmError("branch out of range (%d)" % off)
                self.emit([op, off & 0xFF])
            return
        if m in ("ORCC", "ANDCC", "CWAI"):
            v = self.val(operand.lstrip("#"))[0]
            self.emit([{"ORCC":0x1A,"ANDCC":0x1C,"CWAI":0x3C}[m], v & 0xFF]); return
        if m in ("TFR", "EXG"):
            a, b = [x.strip().upper() for x in operand.split(",")]
            self.emit([0x1F if m == "TFR" else 0x1E, (REGNUM[a] << 4) | REGNUM[b]]); return
        if m in ("PSHS", "PULS", "PSHU", "PULU"):
            mask = 0
            for r in operand.upper().split(","):
                r = r.strip()
                if r in STACKBIT: mask |= STACKBIT[r]
                else: mask |= self.val(r)[0]
            self.emit([{"PSHS":0x34,"PULS":0x35,"PSHU":0x36,"PULU":0x37}[m], mask]); return
        if m in OPS:
            self.memop(m, operand); return
        raise AsmError("unknown mnemonic or operand: " + m)

    def memop(self, m, operand):
        tab = OPS[m]
        # immediate
        if operand.startswith("#"):
            if "imm" not in tab: raise AsmError("no immediate form")
            v = self.val(operand[1:])[0]
            if m in IMM16: self.emit(list(tab["imm"]) + [(v >> 8) & 0xFF, v & 0xFF])
            else: self.emit(list(tab["imm"]) + [v & 0xFF])
            return
        if operand.startswith("[") or len(split_commas(operand)) > 1:
            self.indexed(m, tab, operand); return
        force = None
        if operand[0] == "<": force = "dir"; operand = operand[1:]
        elif operand[0] == ">": force = "ext"; operand = operand[1:]
        v, unres = self.val(operand)
        v &= 0xFFFF
        mode = force
        if mode is None:
            if (self.dp is not None and not unres and "dir" in tab and (v >> 8) == self.dp):
                mode = "dir"
            else:
                mode = "ext"
        if mode == "dir" and "dir" in tab:
            self.emit(list(tab["dir"]) + [v & 0xFF])
        else:
            self.emit(list(tab["ext"]) + [v >> 8, v & 0xFF])

    def indexed(self, m, tab, operand):
        if "idx" not in tab: raise AsmError("no indexed form")
        pre = list(tab["idx"])
        ind = 0
        o = operand
        if o.startswith("["):
            if not o.endswith("]"): raise AsmError("bad indirect")
            o = o[1:-1]; ind = 0x10
        parts = split_commas(o)
        if len(parts) == 1:
            # [addr] extended indirect
            v = self.val(parts[0])[0] & 0xFFFF
            self.emit(pre + [0x9F, v >> 8, v & 0xFF]); return
        left = ",".join(parts[:-1]).strip(); right = parts[-1].strip().upper()
        regs = {"X":0x00,"Y":0x20,"U":0x40,"S":0x60}
        # auto inc/dec
        if right.startswith("--") and right[2:] in regs:
            self.emit(pre + [0x80 | regs[right[2:]] | 0x03 | ind]); return
        if right.startswith("-") and right[1:] in regs:
            if ind: raise AsmError("indirect single decrement invalid")
            self.emit(pre + [0x80 | regs[right[1:]] | 0x02]); return
        if right.endswith("++") and right[:-2] in regs:
            self.emit(pre + [0x80 | regs[right[:-2]] | 0x01 | ind]); return
        if right.endswith("+") and right[:-1] in regs:
            if ind: raise AsmError("indirect single increment invalid")
            self.emit(pre + [0x80 | regs[right[:-1]]]); return
        if right in ("PC", "PCR"):
            insn_len = len(pre) + 2  # + postbyte + >=1 offset byte; handled below
            v, unres = self.val(left)
            if right == "PCR":
                off8 = v - (self.pc + len(pre) + 2)
                if not unres and -128 <= off8 <= 127:
                    self.emit(pre + [0x8C | ind, off8 & 0xFF]); return
                off16 = (v - (self.pc + len(pre) + 3)) & 0xFFFF
                self.emit(pre + [0x8D | ind, off16 >> 8, off16 & 0xFF]); return
            if not unres and -128 <= v <= 127:
                self.emit(pre + [0x8C | ind, v & 0xFF]); return
            self.emit(pre + [0x8D | ind, (v >> 8) & 0xFF, v & 0xFF]); return
        if right not in regs: raise AsmError("bad index register %r" % right)
        r = regs[right]
        lu = left.upper()
        if lu in ("A", "B", "D"):
            self.emit(pre + [{"A":0x86,"B":0x85,"D":0x8B}[lu] | r | ind]); return
        if left == "":
            self.emit(pre + [0x84 | r | ind]); return
        force = None
        if left[0] == "<": force = 8; left = left[1:]
        elif left[0] == ">": force = 16; left = left[1:]
        v, unres = self.val(left)
        sv = v
        if sv > 0x7FFF: sv -= 0x10000
        if force is None and not unres:
            if sv == 0 and not ind:
                self.emit(pre + [0x84 | r]); return
            if not ind and -16 <= sv <= 15:
                self.emit(pre + [(sv & 0x1F) | r]); return
            if -128 <= sv <= 127:
                self.emit(pre + [0x88 | r | ind, sv & 0xFF]); return
        elif force == 8:
            self.emit(pre + [0x88 | r | ind, sv & 0xFF]); return
        self.emit(pre + [0x89 | r | ind, (sv >> 8) & 0xFF, sv & 0xFF])

def split_commas_top(s):
    return split_commas(s)

def assemble(main, srcdir):
    a = Asm(srcdir)
    last = None
    for n in range(1, 10):
        a.begin_pass()
        a.run_file(main)
        snap = dict(a.syms)
        if snap == last:
            break
        last = snap
    return a

if __name__ == "__main__":
    srcdir = os.path.dirname(os.path.abspath(sys.argv[1]))
    a = assemble(os.path.basename(sys.argv[1]), srcdir)
    if a.undef:
        print("UNDEFINED in final pass:", sorted(a.undef)[:30])
    lo = min(i for i, w in enumerate(a.written) if w and i >= 0xC000)
    hi = max(i for i, w in enumerate(a.written) if w and i >= 0xC000)
    rom = bytes(a.mem[0xC000:hi + 1])
    open(sys.argv[2], "wb").write(rom)
    print("assembled $%04X-$%04X, %d bytes" % (0xC000, hi, len(rom)))
    import json
    json.dump({k: v for k, v in a.syms.items()}, open(sys.argv[2] + ".sym.json", "w"))
