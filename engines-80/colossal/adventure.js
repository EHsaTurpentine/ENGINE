(function (root) {
'use strict';
/*
 * Colossal Cave Adventure (Open Adventure 1.22) -- JavaScript port of the
 * game logic.
 *
 * Original game: Will Crowther (1976) and Don Woods (1977); 2.5 / 430-point
 * version by the original authors, 1995.
 * Open Adventure C source and cave data: Eric S. Raymond and contributors,
 * released under the BSD 2-Clause license (see LICENSE-open-adventure.txt).
 * This file is a hand translation of that C code (main.c, actions.c, misc.c,
 * score.c, init.c, saveresume.c) plus data generated from adventure.yaml.
 *
 * SPDX-FileCopyrightText: (C) 1977, 2005 by Will Crowther and Don Woods
 * SPDX-FileCopyrightText: (C) Eric S. Raymond
 * SPDX-License-Identifier: BSD-2-Clause
 */


/* Generated from Open Adventure's adventure.yaml by build_data.py. Do not hand-edit. */
const NO_MESSAGE = 0,
  CAVE_NEARBY = 1,
  DWARF_BLOCK = 2,
  DWARF_RAN = 3,
  DWARF_PACK = 4,
  DWARF_SINGLE = 5,
  KNIFE_THROWN = 6,
  SAYS_PLUGH = 7,
  GETS_YOU = 8,
  MISSES_YOU = 9,
  UNSURE_FACING = 10,
  NO_INOUT_HERE = 11,
  CANT_APPLY = 12,
  AM_GAME = 13,
  NO_MORE_DETAIL = 14,
  PITCH_DARK = 15,
  W_IS_WEST = 16,
  REALLY_QUIT = 17,
  PIT_FALL = 18,
  ALREADY_CARRYING = 19,
  YOU_JOKING = 20,
  BIRD_EVADES = 21,
  CANNOT_CARRY = 22,
  NOTHING_LOCKED = 23,
  ARENT_CARRYING = 24,
  BIRD_ATTACKS = 25,
  NO_KEYS = 26,
  NO_LOCK = 27,
  NOT_LOCKABLE = 28,
  ALREADY_LOCKED = 29,
  ALREADY_UNLOCKED = 30,
  BEAR_BLOCKS = 31,
  NOTHING_HAPPENS = 32,
  WHERE_QUERY = 33,
  NO_TARGET = 34,
  BIRD_DEAD = 35,
  SNAKE_WARNING = 36,
  KILLED_DWARF = 37,
  DWARF_DODGES = 38,
  BARE_HANDS_QUERY = 39,
  BAD_DIRECTION = 40,
  TWO_WORDS = 41,
  OK_MAN = 42,
  CANNOT_UNLOCK = 43,
  FUTILE_CRAWL = 44,
  FOLLOW_STREAM = 45,
  NEED_DETAIL = 46,
  NEARBY = 47,
  OGRE_SNARL = 48,
  HUH_MAN = 49,
  WELCOME_YOU = 50,
  REQUIRES_DYNAMITE = 51,
  FEET_WET = 52,
  LOST_APPETITE = 53,
  THANKS_DELICIOUS = 54,
  PECULIAR_NOTHING = 55,
  GROUND_WET = 56,
  CANT_POUR = 57,
  WHICH_WAY = 58,
  FORGOT_PATH = 59,
  CARRY_LIMIT = 60,
  GRATE_NOWAY = 61,
  YOU_HAVEIT = 62,
  DONT_FIT = 63,
  CROSS_BRIDGE = 64,
  NO_CROSS = 65,
  NO_CARRY = 66,
  NOW_HOLDING = 67,
  BIRD_PINING = 68,
  BIRD_DEVOURED = 69,
  NOTHING_EDIBLE = 70,
  REALLY_MAD = 71,
  NO_CONTAINER = 72,
  BOTTLE_FULL = 73,
  NO_LIQUID = 74,
  RIDICULOUS_ATTEMPT = 75,
  RUSTY_DOOR = 76,
  SHAKING_LEAVES = 77,
  DEEP_ROOTS = 78,
  KNIVES_VANISH = 79,
  MUST_DROP = 80,
  CLAM_BLOCKER = 81,
  OYSTER_BLOCKER = 82,
  DROP_CLAM = 83,
  DROP_OYSTER = 84,
  CLAM_OPENER = 85,
  OYSTER_OPENER = 86,
  PEARL_FALLS = 87,
  OYSTER_OPENS = 88,
  WAY_BLOCKED = 89,
  PIRATE_RUSTLES = 90,
  PIRATE_POUNCES = 91,
  CAVE_CLOSING = 92,
  EXIT_CLOSED = 93,
  DEATH_CLOSING = 94,
  CAVE_CLOSED = 95,
  VICTORY_MESSAGE = 96,
  DEFEAT_MESSAGE = 97,
  SPLATTER_MESSAGE = 98,
  DWARVES_AWAKEN = 99,
  UNHAPPY_BIRD = 100,
  NEEDED_NEARBY = 101,
  NOT_CONNECTED = 102,
  TAME_BEAR = 103,
  WITHOUT_SUSPENDS = 104,
  FILL_INVALID = 105,
  SHATTER_VASE = 106,
  BEYOND_POWER = 107,
  NOT_KNOWHOW = 108,
  TOO_FAR = 109,
  DWARF_SMOKE = 110,
  SHELL_IMPERVIOUS = 111,
  START_OVER = 112,
  WELL_POINTLESS = 113,
  DRAGON_SCALES = 114,
  NASTY_DRAGON = 115,
  BIRD_BURNT = 116,
  BRIEF_CONFIRM = 117,
  ROCKY_TROLL = 118,
  TROLL_RETURNS = 119,
  TROLL_SATISFIED = 120,
  TROLL_BLOCKS = 121,
  BRIDGE_GONE = 122,
  BEAR_HANDS = 123,
  BEAR_CONFUSED = 124,
  ALREADY_DEAD = 125,
  BEAR_CHAINED = 126,
  STILL_LOCKED = 127,
  CHAIN_UNLOCKED = 128,
  CHAIN_LOCKED = 129,
  NO_LOCKSITE = 130,
  WANT_HINT = 131,
  TROLL_VICES = 132,
  LAMP_DIM = 133,
  LAMP_OUT = 134,
  PLEASE_ANSWER = 135,
  PIRATE_SPOTTED = 136,
  GET_BATTERIES = 137,
  REPLACE_BATTERIES = 138,
  MISSING_BATTERIES = 139,
  REMOVE_MESSAGE = 140,
  CLUE_QUERY = 141,
  WAYOUT_CLUE = 142,
  DONT_UNDERSTAND = 143,
  HAND_PASSTHROUGH = 144,
  PROD_DWARF = 145,
  THIS_ACCEPTABLE = 146,
  OGRE_FULL = 147,
  OGRE_DODGE = 148,
  OGRE_PANIC1 = 149,
  OGRE_PANIC2 = 150,
  FREE_FLY = 151,
  CAGE_FLY = 152,
  NECKLACE_FLY = 153,
  WATER_URN = 154,
  OIL_URN = 155,
  FULL_URN = 156,
  URN_NOPOUR = 157,
  URN_NOBUDGE = 158,
  URN_GENIES = 159,
  DOUGHNUT_HOLES = 160,
  GEM_FITS = 161,
  RUG_RISES = 162,
  RUG_WIGGLES = 163,
  RUG_SETTLES = 164,
  RUG_HOVERS = 165,
  RUG_NOTHING1 = 166,
  RUG_NOTHING2 = 167,
  FLAP_ARMS = 168,
  RUG_GOES = 169,
  RUG_RETURNS = 170,
  ALL_SILENT = 171,
  STREAM_GURGLES = 172,
  WIND_WHISTLES = 173,
  STREAM_SPLASHES = 174,
  NO_MEANING = 175,
  MURMURING_SNORING = 176,
  SNAKES_HISSING = 177,
  DULL_RUMBLING = 178,
  LOUD_ROAR = 179,
  TOTAL_ROAR = 180,
  BIRD_CRAP = 181,
  FEW_DROPS = 182,
  NOT_BRIGHT = 183,
  TOOK_LONG = 184,
  UPSTREAM_DOWNSTREAM = 185,
  FOREST_QUERY = 186,
  WATERS_CRASHING = 187,
  THROWN_KNIVES = 188,
  MULTIPLE_HITS = 189,
  ONE_HIT = 190,
  NONE_HIT = 191,
  DONT_KNOW = 192,
  WHAT_DO = 193,
  NO_SEE = 194,
  DO_WHAT = 195,
  OKEY_DOKEY = 196,
  GARNERED_POINTS = 197,
  SUSPEND_WARNING = 198,
  HINT_COST = 199,
  TOTAL_SCORE = 200,
  NEXT_HIGHER = 201,
  NO_HIGHER = 202,
  OFF_SCALE = 203,
  SAVERESUME_DISABLED = 204,
  RESUME_HELP = 205,
  RESUME_ABANDON = 206,
  BAD_SAVE = 207,
  VERSION_SKEW = 208,
  SAVE_TAMPERING = 209,
  TWIST_TURN = 210,
  GO_UNNEEDED = 211,
  NUMERIC_REQUIRED = 212,
  LOC_NOWHERE = 0,
  LOC_START = 1,
  LOC_HILL = 2,
  LOC_BUILDING = 3,
  LOC_VALLEY = 4,
  LOC_ROADEND = 5,
  LOC_CLIFF = 6,
  LOC_SLIT = 7,
  LOC_GRATE = 8,
  LOC_BELOWGRATE = 9,
  LOC_COBBLE = 10,
  LOC_DEBRIS = 11,
  LOC_AWKWARD = 12,
  LOC_BIRDCHAMBER = 13,
  LOC_PITTOP = 14,
  LOC_MISTHALL = 15,
  LOC_CRACK = 16,
  LOC_EASTBANK = 17,
  LOC_NUGGET = 18,
  LOC_KINGHALL = 19,
  LOC_NECKBROKE = 20,
  LOC_NOMAKE = 21,
  LOC_DOME = 22,
  LOC_WESTEND = 23,
  LOC_EASTPIT = 24,
  LOC_WESTPIT = 25,
  LOC_CLIMBSTALK = 26,
  LOC_WESTBANK = 27,
  LOC_FLOORHOLE = 28,
  LOC_SOUTHSIDE = 29,
  LOC_WESTSIDE = 30,
  LOC_BUILDING1 = 31,
  LOC_SNAKEBLOCK = 32,
  LOC_Y2 = 33,
  LOC_JUMBLE = 34,
  LOC_WINDOW1 = 35,
  LOC_BROKEN = 36,
  LOC_SMALLPITBRINK = 37,
  LOC_SMALLPIT = 38,
  LOC_DUSTY = 39,
  LOC_PARALLEL1 = 40,
  LOC_MISTWEST = 41,
  LOC_ALIKE1 = 42,
  LOC_ALIKE2 = 43,
  LOC_ALIKE3 = 44,
  LOC_ALIKE4 = 45,
  LOC_MAZEEND1 = 46,
  LOC_MAZEEND2 = 47,
  LOC_MAZEEND3 = 48,
  LOC_ALIKE5 = 49,
  LOC_ALIKE6 = 50,
  LOC_ALIKE7 = 51,
  LOC_ALIKE8 = 52,
  LOC_ALIKE9 = 53,
  LOC_MAZEEND4 = 54,
  LOC_ALIKE10 = 55,
  LOC_MAZEEND5 = 56,
  LOC_PITBRINK = 57,
  LOC_MAZEEND6 = 58,
  LOC_PARALLEL2 = 59,
  LOC_LONGEAST = 60,
  LOC_LONGWEST = 61,
  LOC_CROSSOVER = 62,
  LOC_DEADEND7 = 63,
  LOC_COMPLEX = 64,
  LOC_BEDQUILT = 65,
  LOC_SWISSCHEESE = 66,
  LOC_EASTEND = 67,
  LOC_SLAB = 68,
  LOC_SECRET1 = 69,
  LOC_SECRET2 = 70,
  LOC_THREEJUNCTION = 71,
  LOC_LOWROOM = 72,
  LOC_DEADCRAWL = 73,
  LOC_SECRET3 = 74,
  LOC_WIDEPLACE = 75,
  LOC_TIGHTPLACE = 76,
  LOC_TALL = 77,
  LOC_BOULDERS1 = 78,
  LOC_SEWER = 79,
  LOC_ALIKE11 = 80,
  LOC_MAZEEND8 = 81,
  LOC_MAZEEND9 = 82,
  LOC_ALIKE12 = 83,
  LOC_ALIKE13 = 84,
  LOC_MAZEEND10 = 85,
  LOC_MAZEEND11 = 86,
  LOC_ALIKE14 = 87,
  LOC_NARROW = 88,
  LOC_NOCLIMB = 89,
  LOC_PLANTTOP = 90,
  LOC_INCLINE = 91,
  LOC_GIANTROOM = 92,
  LOC_CAVEIN = 93,
  LOC_IMMENSE = 94,
  LOC_WATERFALL = 95,
  LOC_SOFTROOM = 96,
  LOC_ORIENTAL = 97,
  LOC_MISTY = 98,
  LOC_ALCOVE = 99,
  LOC_PLOVER = 100,
  LOC_DARKROOM = 101,
  LOC_ARCHED = 102,
  LOC_SHELLROOM = 103,
  LOC_SLOPING1 = 104,
  LOC_CULDESAC = 105,
  LOC_ANTEROOM = 106,
  LOC_DIFFERENT1 = 107,
  LOC_WITTSEND = 108,
  LOC_MIRRORCANYON = 109,
  LOC_WINDOW2 = 110,
  LOC_TOPSTALACTITE = 111,
  LOC_DIFFERENT2 = 112,
  LOC_RESERVOIR = 113,
  LOC_MAZEEND12 = 114,
  LOC_NE = 115,
  LOC_SW = 116,
  LOC_SWCHASM = 117,
  LOC_WINDING = 118,
  LOC_SECRET4 = 119,
  LOC_SECRET5 = 120,
  LOC_SECRET6 = 121,
  LOC_NECHASM = 122,
  LOC_CORRIDOR = 123,
  LOC_FORK = 124,
  LOC_WARMWALLS = 125,
  LOC_BREATHTAKING = 126,
  LOC_BOULDERS2 = 127,
  LOC_LIMESTONE = 128,
  LOC_BARRENFRONT = 129,
  LOC_BARRENROOM = 130,
  LOC_DIFFERENT3 = 131,
  LOC_DIFFERENT4 = 132,
  LOC_DIFFERENT5 = 133,
  LOC_DIFFERENT6 = 134,
  LOC_DIFFERENT7 = 135,
  LOC_DIFFERENT8 = 136,
  LOC_DIFFERENT9 = 137,
  LOC_DIFFERENT10 = 138,
  LOC_DIFFERENT11 = 139,
  LOC_DEADEND13 = 140,
  LOC_ROUGHHEWN = 141,
  LOC_BADDIRECTION = 142,
  LOC_LARGE = 143,
  LOC_STOREROOM = 144,
  LOC_FOREST1 = 145,
  LOC_FOREST2 = 146,
  LOC_FOREST3 = 147,
  LOC_FOREST4 = 148,
  LOC_FOREST5 = 149,
  LOC_FOREST6 = 150,
  LOC_FOREST7 = 151,
  LOC_FOREST8 = 152,
  LOC_FOREST9 = 153,
  LOC_FOREST10 = 154,
  LOC_FOREST11 = 155,
  LOC_FOREST12 = 156,
  LOC_FOREST13 = 157,
  LOC_FOREST14 = 158,
  LOC_FOREST15 = 159,
  LOC_FOREST16 = 160,
  LOC_FOREST17 = 161,
  LOC_FOREST18 = 162,
  LOC_FOREST19 = 163,
  LOC_FOREST20 = 164,
  LOC_FOREST21 = 165,
  LOC_FOREST22 = 166,
  LOC_LEDGE = 167,
  LOC_RESBOTTOM = 168,
  LOC_RESNORTH = 169,
  LOC_TREACHEROUS = 170,
  LOC_STEEP = 171,
  LOC_CLIFFBASE = 172,
  LOC_CLIFFACE = 173,
  LOC_FOOTSLIP = 174,
  LOC_CLIFFTOP = 175,
  LOC_CLIFFLEDGE = 176,
  LOC_REACHDEAD = 177,
  LOC_GRUESOME = 178,
  LOC_FOOF1 = 179,
  LOC_FOOF2 = 180,
  LOC_FOOF3 = 181,
  LOC_FOOF4 = 182,
  LOC_FOOF5 = 183,
  LOC_FOOF6 = 184,
  NO_OBJECT = 0,
  KEYS = 1,
  LAMP = 2,
  GRATE = 3,
  CAGE = 4,
  ROD = 5,
  ROD2 = 6,
  STEPS = 7,
  BIRD = 8,
  DOOR = 9,
  PILLOW = 10,
  SNAKE = 11,
  FISSURE = 12,
  OBJ_13 = 13,
  CLAM = 14,
  OYSTER = 15,
  MAGAZINE = 16,
  DWARF = 17,
  KNIFE = 18,
  FOOD = 19,
  BOTTLE = 20,
  WATER = 21,
  OIL = 22,
  MIRROR = 23,
  PLANT = 24,
  PLANT2 = 25,
  OBJ_26 = 26,
  OBJ_27 = 27,
  AXE = 28,
  OBJ_29 = 29,
  OBJ_30 = 30,
  DRAGON = 31,
  CHASM = 32,
  TROLL = 33,
  TROLL2 = 34,
  BEAR = 35,
  MESSAG = 36,
  VOLCANO = 37,
  VEND = 38,
  BATTERY = 39,
  OBJ_40 = 40,
  OGRE = 41,
  URN = 42,
  CAVITY = 43,
  BLOOD = 44,
  RESER = 45,
  RABBITFOOT = 46,
  OBJ_47 = 47,
  OBJ_48 = 48,
  SIGN = 49,
  NUGGET = 50,
  OBJ_51 = 51,
  OBJ_52 = 52,
  OBJ_53 = 53,
  COINS = 54,
  CHEST = 55,
  EGGS = 56,
  TRIDENT = 57,
  VASE = 58,
  EMERALD = 59,
  PYRAMID = 60,
  PEARL = 61,
  RUG = 62,
  OBJ_63 = 63,
  CHAIN = 64,
  RUBY = 65,
  JADE = 66,
  AMBER = 67,
  SAPPH = 68,
  OBJ_69 = 69,
  MOT_0 = 0,
  HERE = 1,
  MOT_2 = 2,
  ENTER = 3,
  MOT_4 = 4,
  MOT_5 = 5,
  MOT_6 = 6,
  FORWARD = 7,
  BACK = 8,
  MOT_9 = 9,
  MOT_10 = 10,
  OUTSIDE = 11,
  MOT_12 = 12,
  MOT_13 = 13,
  STREAM = 14,
  MOT_15 = 15,
  MOT_16 = 16,
  CRAWL = 17,
  MOT_18 = 18,
  INSIDE = 19,
  MOT_20 = 20,
  NUL = 21,
  MOT_22 = 22,
  MOT_23 = 23,
  MOT_24 = 24,
  MOT_25 = 25,
  MOT_26 = 26,
  MOT_27 = 27,
  MOT_28 = 28,
  UP = 29,
  DOWN = 30,
  MOT_31 = 31,
  MOT_32 = 32,
  MOT_33 = 33,
  MOT_34 = 34,
  MOT_35 = 35,
  LEFT = 36,
  RIGHT = 37,
  MOT_38 = 38,
  MOT_39 = 39,
  MOT_40 = 40,
  MOT_41 = 41,
  MOT_42 = 42,
  EAST = 43,
  WEST = 44,
  NORTH = 45,
  SOUTH = 46,
  NE = 47,
  SE = 48,
  SW = 49,
  NW = 50,
  MOT_51 = 51,
  MOT_52 = 52,
  MOT_53 = 53,
  MOT_54 = 54,
  MOT_55 = 55,
  MOT_56 = 56,
  LOOK = 57,
  MOT_58 = 58,
  MOT_59 = 59,
  MOT_60 = 60,
  MOT_61 = 61,
  XYZZY = 62,
  DEPRESSION = 63,
  ENTRANCE = 64,
  PLUGH = 65,
  MOT_66 = 66,
  CAVE = 67,
  CROSS = 68,
  BEDQUILT = 69,
  PLOVER = 70,
  ORIENTAL = 71,
  CAVERN = 72,
  SHELLROOM = 73,
  RESERVOIR = 74,
  OFFICE = 75,
  ACT_NULL = 0,
  CARRY = 1,
  DROP = 2,
  SAY = 3,
  UNLOCK = 4,
  NOTHING = 5,
  LOCK = 6,
  LIGHT = 7,
  EXTINGUISH = 8,
  WAVE = 9,
  TAME = 10,
  GO = 11,
  ATTACK = 12,
  POUR = 13,
  EAT = 14,
  DRINK = 15,
  RUB = 16,
  THROW = 17,
  QUIT = 18,
  FIND = 19,
  INVENTORY = 20,
  FEED = 21,
  FILL = 22,
  BLAST = 23,
  SCORE = 24,
  FEE = 25,
  FIE = 26,
  FOE = 27,
  FOO = 28,
  FUM = 29,
  BRIEF = 30,
  READ = 31,
  BREAK = 32,
  WAKE = 33,
  SAVE = 34,
  RESUME = 35,
  FLY = 36,
  LISTEN = 37,
  PART = 38,
  SEED = 39,
  WASTE = 40,
  ACT_UNKNOWN = 41,
  THANKYOU = 42,
  INVALIDMAGIC = 43,
  HELP = 44,
  False = 45,
  TREE = 46,
  DIG = 47,
  LOST = 48,
  MIST = 49,
  FBOMB = 50,
  STOP = 51,
  INFO = 52,
  SWIM = 53,
  WIZARD = 54,
  YES = 55,
  NEWS = 56,
  ACT_VERSION = 57,
  LAMP_DARK = 0,
  LAMP_BRIGHT = 1,
  GRATE_CLOSED = 0,
  GRATE_OPEN = 1,
  STEPS_DOWN = 0,
  STEPS_UP = 1,
  BIRD_UNCAGED = 0,
  BIRD_CAGED = 1,
  BIRD_FOREST_UNCAGED = 2,
  DOOR_RUSTED = 0,
  DOOR_UNRUSTED = 1,
  SNAKE_BLOCKS = 0,
  SNAKE_CHASED = 1,
  UNBRIDGED = 0,
  BRIDGED = 1,
  WATER_BOTTLE = 0,
  EMPTY_BOTTLE = 1,
  OIL_BOTTLE = 2,
  MIRROR_UNBROKEN = 0,
  MIRROR_BROKEN = 1,
  PLANT_THIRSTY = 0,
  PLANT_BELLOWING = 1,
  PLANT_GROWN = 2,
  AXE_HERE = 0,
  AXE_LOST = 1,
  DRAGON_BARS = 0,
  DRAGON_DEAD = 1,
  DRAGON_BLOODLESS = 2,
  TROLL_BRIDGE = 0,
  BRIDGE_WRECKED = 1,
  TROLL_UNPAID = 0,
  TROLL_PAIDONCE = 1,
  TROLL_GONE = 2,
  UNTAMED_BEAR = 0,
  SITTING_BEAR = 1,
  CONTENTED_BEAR = 2,
  BEAR_DEAD = 3,
  VEND_BLOCKS = 0,
  VEND_UNBLOCKS = 1,
  FRESH_BATTERIES = 0,
  DEAD_BATTERIES = 1,
  URN_EMPTY = 0,
  URN_DARK = 1,
  URN_LIT = 2,
  CAVITY_FULL = 0,
  CAVITY_EMPTY = 1,
  WATERS_UNPARTED = 0,
  WATERS_PARTED = 1,
  INGAME_SIGN = 0,
  ENDGAME_SIGN = 1,
  EGGS_HERE = 0,
  EGGS_VANISHED = 1,
  EGGS_DONE = 2,
  VASE_WHOLE = 0,
  VASE_DROPPED = 1,
  VASE_BROKEN = 2,
  RUG_FLOOR = 0,
  RUG_DRAGON = 1,
  RUG_HOVER = 2,
  CHAIN_HEAP = 0,
  CHAINING_BEAR = 1,
  CHAIN_FIXED = 2,
  AMBER_IN_URN = 0,
  AMBER_IN_ROCK = 1,
  MAX_STATE = 3,
  BIRD_ENDSTATE = 5,
  NDWARVES = 6,
  NLOCATIONS = 185,
  NOBJECTS = 70,
  NHINTS = 10,
  NCLASSES = 11,
  NDEATHS = 3,
  NTHRESHOLDS = 4,
  NMOTIONS = 76,
  NACTIONS = 58,
  COND_LIT = 0,
  COND_OILY = 1,
  COND_FLUID = 2,
  COND_NOARRR = 3,
  COND_NOBACK = 4,
  COND_ABOVE = 5,
  COND_DEEP = 6,
  COND_FOREST = 7,
  COND_FORCED = 8,
  COND_ALLDIFFERENT = 9,
  COND_ALLALIKE = 10,
  COND_HBASE = 11,
  COND_HCAVE = 12,
  COND_HBIRD = 13,
  COND_HSNAKE = 14,
  COND_HMAZE = 15,
  COND_HDARK = 16,
  COND_HWITT = 17,
  COND_HCLIFF = 18,
  COND_HWOODS = 19,
  COND_HOGRE = 20,
  COND_HJADE = 21,
  SILENT = -1;
const DATA = {"locations":[{"small":null,"big":null,"sound":-1,"loud":false},{"small":"You're in front of building.","big":"You are standing at the end of a road before a small brick building.\nAround you is a forest.  A small stream flows out of the building and\ndown a gully.","sound":172,"loud":false},{"small":"You're at hill in road.","big":"You have walked up a hill, still in the forest.  The road slopes back\ndown the other side of the hill.  There is a building in the distance.","sound":-1,"loud":false},{"small":"You're inside building.","big":"You are inside a building, a well house for a large spring.","sound":172,"loud":false},{"small":"You're in valley.","big":"You are in a valley in the forest beside a stream tumbling along a\nrocky bed.","sound":172,"loud":false},{"small":"You're at end of road.","big":"The road, which approaches from the east, ends here amid the trees.","sound":-1,"loud":false},{"small":"You're at cliff.","big":"The forest thins out here to reveal a steep cliff.  There is no way\ndown, but a small ledge can be seen to the west across the chasm.","sound":-1,"loud":false},{"small":"You're at slit in streambed.","big":"At your feet all the water of the stream splashes into a 2-inch slit\nin the rock.  Downstream the streambed is bare rock.","sound":172,"loud":false},{"small":"You're outside grate.","big":"You are in a 20-foot depression floored with bare dirt.  Set into the\ndirt is a strong steel grate mounted in concrete.  A dry streambed\nleads into the depression.","sound":-1,"loud":false},{"small":"You're below the grate.","big":"You are in a small chamber beneath a 3x3 steel grate to the surface.\nA low crawl over cobbles leads inward to the west.","sound":-1,"loud":false},{"small":"You're in cobble crawl.","big":"You are crawling over cobbles in a low passage.  There is a dim light\nat the east end of the passage.","sound":-1,"loud":false},{"small":"You're in debris room.","big":"You are in a debris room filled with stuff washed in from the surface.\nA low wide passage with cobbles becomes plugged with mud and debris\nhere, but an awkward canyon leads upward and west.  In the mud someone\nhas scrawled, \"MAGIC WORD XYZZY\".","sound":-1,"loud":false},{"small":null,"big":"You are in an awkward sloping east/west canyon.","sound":-1,"loud":false},{"small":"You're in bird chamber.","big":"You are in a splendid chamber thirty feet high.  The walls are frozen\nrivers of orange stone.  An awkward canyon and a good passage exit\nfrom east and west sides of the chamber.","sound":-1,"loud":false},{"small":"You're at top of small pit.","big":"At your feet is a small pit breathing traces of white mist.  An east\npassage ends here except for a small crack leading on.","sound":-1,"loud":false},{"small":"You're in Hall of Mists.","big":"You are at one end of a vast hall stretching forward out of sight to\nthe west.  There are openings to either side.  Nearby, a wide stone\nstaircase leads downward.  The hall is filled with wisps of white mist\nswaying to and fro almost as if alive.  A cold wind blows up the\nstaircase.  There is a passage at the top of a dome behind you.","sound":173,"loud":false},{"small":null,"big":"The crack is far too small for you to follow.  At its widest it is\nbarely wide enough to admit your foot.","sound":-1,"loud":false},{"small":"You're on east bank of fissure.","big":"You are on the east bank of a fissure slicing clear across the hall.\nThe mist is quite thick here, and the fissure is too wide to jump.","sound":-1,"loud":false},{"small":"You're in nugget-of-gold room.","big":"This is a low room with a crude note on the wall.  The note says,\n\"You won't get it up the steps\".","sound":-1,"loud":false},{"small":"You're in Hall of Mt King.","big":"You are in the Hall of the Mountain King, with passages off in all\ndirections.","sound":-1,"loud":false},{"small":null,"big":"You are at the bottom of the pit with a broken neck.","sound":-1,"loud":false},{"small":null,"big":"You didn't make it.","sound":-1,"loud":false},{"small":null,"big":"The dome is unclimbable.","sound":-1,"loud":false},{"small":"You're at west end of Twopit Room.","big":"You are at the west end of the Twopit Room.  There is a large hole in\nthe wall above the pit at this end of the room.","sound":-1,"loud":false},{"small":"You're in east pit.","big":"You are at the bottom of the eastern pit in the Twopit Room.  There is\na small pool of oil in one corner of the pit.","sound":-1,"loud":false},{"small":"You're in west pit.","big":"You are at the bottom of the western pit in the Twopit Room.  There is\na large hole in the wall about 25 feet above you.","sound":-1,"loud":false},{"small":null,"big":"You clamber up the plant and scurry through the hole at the top.","sound":-1,"loud":false},{"small":"You're on west bank of fissure.","big":"You are on the west side of the fissure in the Hall of Mists.","sound":-1,"loud":false},{"small":"You're in n/s passage above e/w passage.","big":"You are in a low n/s passage at a hole in the floor.  The hole goes\ndown to an e/w passage.","sound":-1,"loud":false},{"small":null,"big":"You are in the south side chamber.","sound":-1,"loud":false},{"small":"You're in the west side chamber.","big":"You are in the west side chamber of the Hall of the Mountain King.\nA passage continues west and up here.","sound":-1,"loud":false},{"small":null,"big":"","sound":-1,"loud":false},{"small":null,"big":"You can't get by the snake.","sound":-1,"loud":false},{"small":"You're at \"Y2\".","big":"You are in a large room, with a passage to the south, a passage to the\nwest, and a wall of broken rock to the east.  There is a large \"Y2\" on\na rock in the room's center.","sound":-1,"loud":false},{"small":null,"big":"You are in a jumble of rock, with cracks everywhere.","sound":-1,"loud":false},{"small":"You're at window on pit.","big":"You're at a low window overlooking a huge pit, which extends up out of\nsight.  A floor is indistinctly visible over 50 feet below.  Traces of\nwhite mist cover the floor of the pit, becoming thicker to the right.\nMarks in the dust around the window would seem to indicate that\nsomeone has been here recently.  Directly across the pit from you and\n25 feet away there is a similar window looking into a lighted room.  A\nshadowy figure can be seen there peering back at you.","sound":-1,"loud":false},{"small":"You're in dirty passage.","big":"You are in a dirty broken passage.  To the east is a crawl.  To the\nwest is a large passage.  Above you is a hole to another passage.","sound":-1,"loud":false},{"small":"You're at brink of small pit.","big":"You are on the brink of a small clean climbable pit.  A crawl leads\nwest.","sound":-1,"loud":false},{"small":"You're at bottom of pit with stream.","big":"You are in the bottom of a small pit with a little stream, which\nenters and exits through tiny slits.","sound":172,"loud":false},{"small":"You're in dusty rock room.","big":"You are in a large room full of dusty rocks.  There is a big hole in\nthe floor.  There are cracks everywhere, and a passage leading east.","sound":-1,"loud":false},{"small":null,"big":"You have crawled through a very low wide passage parallel to and north\nof the Hall of Mists.","sound":-1,"loud":false},{"small":"You're at west end of Hall of Mists.","big":"You are at the west end of the Hall of Mists.  A low wide crawl\ncontinues west and another goes north.  To the south is a little\npassage 6 feet off the floor.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":"You're at brink of pit.","big":"You are on the brink of a thirty foot pit with a massive orange column\ndown one wall.  You could climb down here but you could not get back\nup.  The maze continues at this level.","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":null,"big":"You have crawled through a very low wide passage parallel to and north\nof the Hall of Mists.","sound":-1,"loud":false},{"small":"You're at east end of long hall.","big":"You are at the east end of a very long hall apparently without side\nchambers.  To the east a low wide crawl slants up.  To the north a\nround two foot hole slants down.","sound":-1,"loud":false},{"small":"You're at west end of long hall.","big":"You are at the west end of a very long featureless hall.  The hall\njoins up with a narrow north/south passage.","sound":-1,"loud":false},{"small":null,"big":"You are at a crossover of a high n/s passage and a low e/w one.","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":"You're at complex junction.","big":"You are at a complex junction.  A low hands and knees passage from the\nnorth joins a higher crawl from the east to make a walking passage\ngoing west.  There is also a large room above.  The air is damp here.","sound":173,"loud":false},{"small":"You're in Bedquilt.","big":"You are in Bedquilt, a long east/west passage with holes everywhere.\nTo explore at random select north, south, up, or down.","sound":-1,"loud":false},{"small":"You're in Swiss Cheese Room.","big":"You are in a room whose walls resemble Swiss cheese.  Obvious passages\ngo west, east, ne, and nw.  Part of the room is occupied by a large\nbedrock block.","sound":-1,"loud":false},{"small":"You're at east end of Twopit Room.","big":"You are at the east end of the Twopit Room.  The floor here is\nlittered with thin rock slabs, which make it easy to descend the pits.\nThere is a path here bypassing the pits to connect passages from east\nand west.  There are holes all over, but the only big one is on the\nwall directly over the west pit where you can't get to it.","sound":-1,"loud":false},{"small":"You're in Slab Room.","big":"You are in a large low circular chamber whose floor is an immense slab\nfallen from the ceiling (Slab Room).  East and west there once were\nlarge passages, but they are now filled with boulders.  Low small\npassages go north and south, and the south one quickly bends west\naround the boulders.","sound":-1,"loud":false},{"small":null,"big":"You are in a secret n/s canyon above a large room.","sound":-1,"loud":false},{"small":null,"big":"You are in a secret n/s canyon above a sizable passage.","sound":-1,"loud":false},{"small":"You're at junction of three secret canyons.","big":"You are in a secret canyon at a junction of three canyons, bearing\nnorth, south, and se.  The north one is as tall as the other two\ncombined.","sound":-1,"loud":false},{"small":"You're in large low room.","big":"You are in a large low room.  Crawls lead north, se, and sw.","sound":-1,"loud":false},{"small":null,"big":"Dead end crawl.","sound":-1,"loud":false},{"small":"You're in secret e/w canyon above tight canyon.","big":"You are in a secret canyon which here runs e/w.  It crosses over a\nvery tight canyon 15 feet below.  If you go down you may not be able\nto get back up.","sound":-1,"loud":false},{"small":null,"big":"You are at a wide place in a very tight n/s canyon.","sound":-1,"loud":false},{"small":null,"big":"The canyon here becomes too tight to go further south.","sound":-1,"loud":false},{"small":null,"big":"You are in a tall e/w canyon.  A low tight crawl goes 3 feet north and\nseems to open up.","sound":-1,"loud":false},{"small":null,"big":"The canyon runs into a mass of boulders -- dead end.","sound":-1,"loud":false},{"small":null,"big":"The stream flows out through a pair of 1 foot diameter sewer pipes.\nIt would be advisable to use the exit.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all alike.","sound":-1,"loud":false},{"small":"You're in narrow corridor.","big":"You are in a long, narrow corridor stretching out of sight to the\nwest.  At the eastern end is a hole through which you can see a\nprofusion of leaves.","sound":-1,"loud":false},{"small":null,"big":"There is nothing here to climb.  Use \"up\" or \"out\" to leave the pit.","sound":-1,"loud":false},{"small":null,"big":"You have climbed up the plant and out of the pit.","sound":-1,"loud":false},{"small":"You're at steep incline above large room.","big":"You are at the top of a steep incline above a large room.  You could\nclimb down here, but you would not be able to climb up.  There is a\npassage leading back to the north.","sound":-1,"loud":false},{"small":"You're in Giant Room.","big":"You are in the Giant Room.  The ceiling here is too high up for your\nlamp to show it.  Cavernous passages lead east, north, and south.  On\nthe west wall is scrawled the inscription, \"FEE FIE FOE FOO\" [sic].","sound":-1,"loud":false},{"small":null,"big":"The passage here is blocked by a recent cave-in.","sound":-1,"loud":false},{"small":null,"big":"You are at one end of an immense north/south passage.","sound":173,"loud":false},{"small":"You're in cavern with waterfall.","big":"You are in a magnificent cavern with a rushing stream, which cascades\nover a sparkling waterfall into a roaring whirlpool which disappears\nthrough a hole in the floor.  Passages exit to the south and west.","sound":174,"loud":false},{"small":"You're in Soft Room.","big":"You are in the Soft Room.  The walls are covered with heavy curtains,\nthe floor with a thick pile carpet.  Moss covers the ceiling.","sound":-1,"loud":false},{"small":"You're in Oriental Room.","big":"This is the Oriental Room.  Ancient oriental cave drawings cover the\nwalls.  A gently sloping passage leads upward to the north, another\npassage leads se, and a hands and knees crawl leads west.","sound":-1,"loud":false},{"small":"You're in misty cavern.","big":"You are following a wide path around the outer edge of a large cavern.\nFar below, through a heavy white mist, strange splashing noises can be\nheard.  The mist rises up through a fissure in the ceiling.  The path\nexits to the south and west.","sound":175,"loud":false},{"small":"You're in alcove.","big":"You are in an alcove.  A small nw path seems to widen after a short\ndistance.  An extremely tight tunnel leads east.  It looks like a very\ntight squeeze.  An eerie light can be seen at the other end.","sound":-1,"loud":false},{"small":"You're in Plover Room.","big":"You're in a small chamber lit by an eerie green light.  An extremely\nnarrow tunnel exits to the west.  A dark corridor leads ne.","sound":-1,"loud":false},{"small":"You're in dark-room.","big":"You're in the dark-room.  A corridor leading south is the only exit.","sound":-1,"loud":false},{"small":"You're in arched hall.","big":"You are in an arched hall.  A coral passage once continued up and east\nfrom here, but is now blocked by debris.  The air smells of sea water.","sound":-1,"loud":false},{"small":"You're in Shell Room.","big":"You're in a large room carved out of sedimentary rock.  The floor and\nwalls are littered with bits of shells embedded in the stone.  A\nshallow passage proceeds downward, and a somewhat steeper one leads\nup.  A low hands and knees passage enters from the south.","sound":-1,"loud":false},{"small":null,"big":"You are in a long sloping corridor with ragged sharp walls.","sound":-1,"loud":false},{"small":null,"big":"You are in a cul-de-sac about eight feet across.","sound":-1,"loud":false},{"small":"You're in anteroom.","big":"You are in an anteroom leading to a large passage to the east.  Small\npassages go west and up.  The remnants of recent digging are evident.\nA sign in midair here says \"Cave under construction beyond this point.\nProceed at own risk.  [Witt Construction Company]\"","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisty little passages, all different.","sound":-1,"loud":false},{"small":"You're at Witt's End.","big":"You are at Witt's End.  Passages lead off in *ALL* directions.","sound":-1,"loud":false},{"small":"You're in Mirror Canyon.","big":"You are in a north/south canyon about 25 feet across.  The floor is\ncovered by white mist seeping in from the north.  The walls extend\nupward for well over 100 feet.  Suspended from some unseen point far\nabove you, an enormous two-sided mirror is hanging parallel to and\nmidway between the canyon walls.  (The mirror is obviously provided\nfor the use of the dwarves who, as you know, are extremely vain.)  A\nsmall window can be seen in either wall, some fifty feet up.","sound":173,"loud":false},{"small":"You're at window on pit.","big":"You're at a low window overlooking a huge pit, which extends up out of\nsight.  A floor is indistinctly visible over 50 feet below.  Traces of\nwhite mist cover the floor of the pit, becoming thicker to the left.\nMarks in the dust around the window would seem to indicate that\nsomeone has been here recently.  Directly across the pit from you and\n25 feet away there is a similar window looking into a lighted room.  A\nshadowy figure can be seen there peering back at you.","sound":-1,"loud":false},{"small":"You're at top of stalactite.","big":"A large stalactite extends from the roof and almost reaches the floor\nbelow.  You could climb down it, and jump from it to the floor, but\nhaving done so you would be unable to reach it to climb back up.","sound":-1,"loud":false},{"small":null,"big":"You are in a little maze of twisting passages, all different.","sound":-1,"loud":false},{"small":"You're at reservoir.","big":"You are at the edge of a large underground reservoir.  An opaque cloud\nof white mist fills the room and rises rapidly upward.  The lake is\nfed by a stream, which tumbles out of a hole in the wall about 10 feet\noverhead and splashes noisily into the water somewhere within the\nmist.  There is a passage going back toward the south.","sound":174,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":"You're at ne end.","big":"You are at the northeast end of an immense room, even larger than the\nGiant Room.  It appears to be a repository for the \"Adventure\"\nprogram.  Massive torches far overhead bathe the room with smoky\nyellow light.  Scattered about you can be seen a pile of bottles (all\nof them empty), a nursery of young beanstalks murmuring quietly, a bed\nof oysters, a bundle of black rods with rusty stars on their ends, and\na collection of brass lanterns.  Off to one side a great many dwarves\nare sleeping on the floor, snoring loudly.  A notice nearby reads: \"Do\nnot disturb the dwarves!\"  An immense mirror is hanging against one\nwall, and stretches to the other end of the room, where various other\nsundry objects can be glimpsed dimly in the distance.","sound":176,"loud":false},{"small":"You're at sw end.","big":"You are at the southwest end of the repository.  To one side is a pit\nfull of fierce green snakes.  On the other side is a row of small\nwicker cages, each of which contains a little sulking bird.  In one\ncorner is a bundle of black rods with rusty marks on their ends.  A\nlarge number of velvet pillows are scattered about on the floor.  A\nvast mirror stretches off to the northeast.  At your feet is a large\nsteel grate, next to which is a sign that reads, \"Treasure Vault.\nKeys in main office.\"","sound":177,"loud":false},{"small":"You're on sw side of chasm.","big":"You are on one side of a large, deep chasm.  A heavy white mist rising\nup from below obscures all view of the far side.  A sw path leads away\nfrom the chasm into a winding corridor.","sound":-1,"loud":false},{"small":"You're in sloping corridor.","big":"You are in a long winding corridor sloping out of sight in both\ndirections.","sound":-1,"loud":false},{"small":null,"big":"You are in a secret canyon which exits to the north and east.","sound":-1,"loud":false},{"small":null,"big":"You are in a secret canyon which exits to the north and east.","sound":-1,"loud":false},{"small":null,"big":"You are in a secret canyon which exits to the north and east.","sound":-1,"loud":false},{"small":"You're on ne side of chasm.","big":"You are on the far side of the chasm.  A ne path leads away from the\nchasm on this side.","sound":-1,"loud":false},{"small":"You're in corridor.","big":"You're in a long east/west corridor.  A faint rumbling noise can be\nheard in the distance.","sound":178,"loud":false},{"small":"You're at fork in path.","big":"The path forks here.  The left fork leads northeast.  A dull rumbling\nseems to get louder in that direction.  The right fork leads southeast\ndown a gentle slope.  The main corridor enters from the west.","sound":178,"loud":false},{"small":"You're at junction with warm walls.","big":"The walls are quite warm here.  From the north can be heard a steady\nroar, so loud that the entire cave seems to be trembling.  Another\npassage leads south, and a low crawl goes east.","sound":179,"loud":false},{"small":"You're at breath-taking view.","big":"You are on the edge of a breath-taking view.  Far below you is an\nactive volcano, from which great gouts of molten lava come surging\nout, cascading back down into the depths.  The glowing rock fills the\nfarthest reaches of the cavern with a blood-red glare, giving every-\nthing an eerie, macabre appearance.  The air is filled with flickering\nsparks of ash and a heavy smell of brimstone.  The walls are hot to\nthe touch, and the thundering of the volcano drowns out all other\nsounds.  Embedded in the jagged roof far overhead are myriad twisted\nformations composed of pure white alabaster, which scatter the murky\nlight into sinister apparitions upon the walls.  To one side is a deep\ngorge, filled with a bizarre chaos of tortured rock which seems to\nhave been crafted by the devil himself.  An immense river of fire\ncrashes out from the depths of the volcano, burns its way through the\ngorge, and plummets into a bottomless pit far off to your left.  To\nthe right, an immense geyser of blistering steam erupts continuously\nfrom a barren island in the center of a sulfurous lake, which bubbles\nominously.  The far right wall is aflame with an incandescence of its\nown, which lends an additional infernal splendor to the already\nhellish scene.  A dark, foreboding passage exits to the south.","sound":180,"loud":true},{"small":"You're in Chamber of Boulders.","big":"You are in a small chamber filled with large boulders.  The walls are\nvery warm, causing the air in the room to be almost stifling from the\nheat.  The only exit is a crawl heading west, through which is coming\na low rumbling.","sound":178,"loud":false},{"small":"You're in limestone passage.","big":"You are walking along a gently sloping north/south passage lined with\noddly shaped limestone formations.","sound":-1,"loud":false},{"small":"You're in front of Barren Room.","big":"You are standing at the entrance to a large, barren room.  A notice\nabove the entrance reads:  \"Caution!  Bear in room!\"","sound":-1,"loud":false},{"small":"You're in Barren Room.","big":"You are inside a barren room.  The center of the room is completely\nempty except for some dust.  Marks in the dust lead away toward the\nfar end of the room.  The only exit is the way you came in.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of twisting little passages, all different.","sound":-1,"loud":false},{"small":null,"big":"You are in a little maze of twisty passages, all different.","sound":-1,"loud":false},{"small":null,"big":"You are in a twisting maze of little passages, all different.","sound":-1,"loud":false},{"small":null,"big":"You are in a twisting little maze of passages, all different.","sound":-1,"loud":false},{"small":null,"big":"You are in a twisty little maze of passages, all different.","sound":-1,"loud":false},{"small":null,"big":"You are in a twisty maze of little passages, all different.","sound":-1,"loud":false},{"small":null,"big":"You are in a little twisty maze of passages, all different.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of little twisting passages, all different.","sound":-1,"loud":false},{"small":null,"big":"You are in a maze of little twisty passages, all different.","sound":-1,"loud":false},{"small":null,"big":"Dead end","sound":-1,"loud":false},{"small":null,"big":"You are in a long, rough-hewn, north/south corridor.","sound":-1,"loud":false},{"small":null,"big":"There is no way to go that direction.","sound":-1,"loud":false},{"small":null,"big":"You are in a large chamber with passages to the west and north.","sound":-1,"loud":false},{"small":null,"big":"You are in the ogre's storeroom.  The only exit is to the south.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":null,"big":"You are wandering aimlessly through the forest.","sound":-1,"loud":false},{"small":"You're on ledge.","big":"You are on a small ledge on one face of a sheer cliff.  There are no\npaths away from the ledge.  Across the chasm is a small clearing\nsurrounded by forest.","sound":-1,"loud":false},{"small":"You're at bottom of reservoir.","big":"You are walking across the bottom of the reservoir.  Walls of water\nrear up on either side.  The roar of the water cascading past is\nnearly deafening, and the mist is so thick you can barely see.","sound":180,"loud":true},{"small":"You're north of reservoir.","big":"You are at the northern edge of the reservoir.  A northwest passage\nleads sharply up from here.","sound":187,"loud":false},{"small":null,"big":"You are scrambling along a treacherously steep, rocky passage.","sound":-1,"loud":false},{"small":null,"big":"You are on a very steep incline, which widens at it goes upward.","sound":-1,"loud":false},{"small":"You're at base of cliff.","big":"You are at the base of a nearly vertical cliff.  There are some\nslim footholds which would enable you to climb up, but it looks\nextremely dangerous.  Here at the base of the cliff lie the remains\nof several earlier adventurers who apparently failed to make it.","sound":-1,"loud":false},{"small":null,"big":"You are climbing along a nearly vertical cliff.","sound":-1,"loud":false},{"small":null,"big":"Just as you reach the top, your foot slips on a loose rock and you\ntumble several hundred feet to join the other unlucky adventurers.","sound":-1,"loud":false},{"small":null,"big":"Just as you reach the top, your foot slips on a loose rock and you\nmake one last desperate grab.  Your luck holds, as does your grip.\nWith an enormous heave, you lift yourself to the ledge above.","sound":-1,"loud":false},{"small":"You're at top of cliff.","big":"You are on a small ledge at the top of a nearly vertical cliff.\nThere is a low crawl leading off to the northeast.","sound":-1,"loud":false},{"small":null,"big":"You have reached a dead end.","sound":-1,"loud":false},{"small":null,"big":"There is now one more gruesome aspect to the spectacular vista.","sound":-1,"loud":false},{"small":null,"big":">>Foof!<<","sound":-1,"loud":false},{"small":null,"big":">>Foof!<<","sound":-1,"loud":false},{"small":null,"big":">>Foof!<<","sound":-1,"loud":false},{"small":null,"big":">>Foof!<<","sound":-1,"loud":false},{"small":null,"big":">>Foof!<<","sound":-1,"loud":false},{"small":null,"big":">>Foof!<<","sound":-1,"loud":false}],"conditions":[0,37,33,37,37,33,262193,37,2101281,1,1,0,0,8192,0,2097216,64,64,64,16448,64,64,64,64,70,64,64,64,64,64,64,64,64,64,64,64,64,64,68,64,64,64,33872,33872,33872,33872,33864,33864,33864,33872,33872,33872,33872,33872,33864,33872,33864,1104,1096,64,64,64,64,64,2097216,64,64,64,64,64,64,64,64,64,64,64,64,64,64,64,33872,33856,33864,1104,1104,1096,33864,33872,64,64,64,64,64,64,64,68,64,64,64,65600,65601,65600,64,64,64,64,64,592,131152,2097216,64,1088,592,68,1088,65,65,64,64,64,64,64,72,72,72,72,2097225,72,72,72,72,592,592,592,592,592,592,592,592,592,576,64,64,1048640,64,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,524433,33,68,68,64,64,64,64,64,64,64,64,64,0,32,64,32,64,64],"objects":[{"words":[],"inventory":null,"plac":0,"fixd":0,"treasure":false,"desc":[null],"sounds":[null],"texts":[null],"changes":[null]},{"words":["keys","key"],"inventory":"Set of keys","plac":3,"fixd":0,"treasure":false,"desc":["There are some keys on the ground here."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["lamp","lante"],"inventory":"Brass lantern","plac":3,"fixd":0,"treasure":false,"desc":["There is a shiny brass lamp nearby.","There is a lamp shining nearby."],"sounds":[null],"texts":[null],"changes":["Your lamp is now off.","Your lamp is now on."]},{"words":["grate"],"inventory":"*grate","plac":8,"fixd":9,"treasure":false,"desc":["The grate is locked.","The grate is open."],"sounds":[null],"texts":[null],"changes":["The grate is now locked.","The grate is now unlocked."]},{"words":["cage"],"inventory":"Wicker cage","plac":10,"fixd":0,"treasure":false,"desc":["There is a small wicker cage discarded nearby."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["rod"],"inventory":"Black rod","plac":11,"fixd":0,"treasure":false,"desc":["A three foot black rod with a rusty star on an end lies nearby."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["rod"],"inventory":"Black rod","plac":0,"fixd":0,"treasure":false,"desc":["A three foot black rod with a rusty mark on an end lies nearby."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["steps"],"inventory":"*steps","plac":14,"fixd":15,"treasure":false,"desc":["Rough stone steps lead down the pit.","Rough stone steps lead up the dome."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["bird"],"inventory":"Little bird in cage","plac":13,"fixd":0,"treasure":false,"desc":["A cheerful little bird is sitting here singing.","There is a little bird in the cage.","A cheerful little bird is sitting here singing."],"sounds":["The bird's singing is quite melodious.","The bird does not seem inclined to sing while in the cage.","It almost seems as though the bird is trying to tell you something.","To your surprise, you can understand the bird's chirping; it is\nsinging about the joys of its forest home.","The bird does not seem inclined to sing while in the cage.","The bird is singing to you in gratitude for your having returned it to\nits home.  In return, it informs you of a magic word which it thinks\nyou may find useful somewhere near the Hall of Mists.  The magic word\nchanges frequently, but for now the bird believes it is \"%s\".  You\nthank the bird for this information, and it flies off into the forest."],"texts":[null],"changes":[null]},{"words":["door"],"inventory":"*rusty door","plac":94,"fixd":-1,"treasure":false,"desc":["The way north is barred by a massive, rusty, iron door.","The way north leads through a massive, rusty, iron door."],"sounds":[null],"texts":[null],"changes":["The hinges are quite thoroughly rusted now and won't budge.","The oil has freed up the hinges so that the door will now move,\nalthough it requires some effort."]},{"words":["pillo","velve"],"inventory":"Velvet pillow","plac":96,"fixd":0,"treasure":false,"desc":["A small velvet pillow lies on the floor."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["snake"],"inventory":"*snake","plac":19,"fixd":-1,"treasure":false,"desc":["A huge green fierce snake bars the way!",""],"sounds":["The snake is hissing venomously.",""],"texts":[null],"changes":[null]},{"words":["fissu"],"inventory":"*fissure","plac":17,"fixd":27,"treasure":false,"desc":["","A crystal bridge spans the fissure."],"sounds":[null],"texts":[null],"changes":["The crystal bridge has vanished!","A crystal bridge now spans the fissure."]},{"words":["table"],"inventory":"*stone tablet","plac":101,"fixd":-1,"treasure":false,"desc":["A massive stone tablet embedded in the wall reads:\n\"Congratulations on bringing light into the dark-room!\""],"sounds":[null],"texts":["\"Congratulations on bringing light into the dark-room!\""],"changes":[null]},{"words":["clam"],"inventory":"Giant clam  >GRUNT!<","plac":103,"fixd":0,"treasure":false,"desc":["There is an enormous clam here with its shell tightly closed."],"sounds":["The clam is as tight-mouthed as a, er, clam."],"texts":[null],"changes":[null]},{"words":["oyste"],"inventory":"Giant oyster  >GROAN!<","plac":0,"fixd":0,"treasure":false,"desc":["There is an enormous oyster here with its shell tightly closed.","Interesting.  There seems to be something written on the underside of\nthe oyster."],"sounds":["Even though it's an oyster, the critter's as tight-mouthed as a clam.","It says the same thing it did before.  Hm, maybe it's a pun?"],"texts":[null],"changes":[null]},{"words":["magaz","issue","spelu","\"spel"],"inventory":"\"Spelunker Today\"","plac":106,"fixd":0,"treasure":false,"desc":["There are a few recent issues of \"Spelunker Today\" magazine here."],"sounds":[null],"texts":["I'm afraid the magazine is written in dwarvish.  But penciled on one\ncover you see, \"Please leave the magazines at the construction site.\""],"changes":[null]},{"words":["dwarf","dwarv"],"inventory":null,"plac":0,"fixd":-1,"treasure":false,"desc":[null],"sounds":[null],"texts":[null],"changes":[null]},{"words":["knife","knive"],"inventory":null,"plac":0,"fixd":0,"treasure":false,"desc":[null],"sounds":[null],"texts":[null],"changes":[null]},{"words":["food","ratio"],"inventory":"Tasty food","plac":3,"fixd":0,"treasure":false,"desc":["There is food here."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["bottl","jar"],"inventory":"Small bottle","plac":3,"fixd":0,"treasure":false,"desc":["There is a bottle of water here.","There is an empty bottle here.","There is a bottle of oil here."],"sounds":[null],"texts":[null],"changes":["Your bottle is now full of water.","The bottle of water is now empty.","Your bottle is now full of oil."]},{"words":["water","h2o"],"inventory":"Water in the bottle","plac":0,"fixd":0,"treasure":false,"desc":[null],"sounds":[null],"texts":[null],"changes":[null]},{"words":["oil"],"inventory":"Oil in the bottle","plac":0,"fixd":0,"treasure":false,"desc":[null],"sounds":[null],"texts":[null],"changes":[null]},{"words":["mirro"],"inventory":"*mirror","plac":109,"fixd":-1,"treasure":false,"desc":["",""],"sounds":[null],"texts":[null],"changes":["","You strike the mirror a resounding blow, whereupon it shatters into a\nmyriad tiny fragments."]},{"words":["plant","beans"],"inventory":"*plant","plac":25,"fixd":-1,"treasure":false,"desc":["There is a tiny little plant in the pit, murmuring \"water, water, ...\"","There is a 12-foot-tall beanstalk stretching up out of the pit,\nbellowing \"WATER!! WATER!!\"","There is a gigantic beanstalk stretching all the way up to the hole."],"sounds":["The plant continues to ask plaintively for water.","The plant continues to demand water.","The plant now maintains a contented silence."],"texts":[null],"changes":["You've over-watered the plant!  It's shriveling up!  And now . . .","The plant spurts into furious growth for a few seconds.","The plant grows explosively, almost filling the bottom of the pit."]},{"words":["plant"],"inventory":"*phony plant","plac":23,"fixd":67,"treasure":false,"desc":["","The top of a 12-foot-tall beanstalk is poking out of the west pit.","There is a huge beanstalk growing out of the west pit up to the hole."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["stala"],"inventory":"*stalactite","plac":111,"fixd":-1,"treasure":false,"desc":[""],"sounds":[null],"texts":[null],"changes":[null]},{"words":["shado","figur","windo"],"inventory":"*shadowy figure and/or window","plac":35,"fixd":110,"treasure":false,"desc":["The shadowy figure seems to be trying to attract your attention."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["axe"],"inventory":"Dwarf's axe","plac":0,"fixd":0,"treasure":false,"desc":["There is a little axe here.","There is a little axe lying beside the bear."],"sounds":[null],"texts":[null],"changes":["","The axe misses and lands near the bear where you can't get at it."]},{"words":["drawi"],"inventory":"*cave drawings","plac":97,"fixd":-1,"treasure":false,"desc":[null],"sounds":[null],"texts":[null],"changes":[null]},{"words":["pirat","genie","djinn"],"inventory":"*pirate/genie","plac":0,"fixd":-1,"treasure":false,"desc":[null],"sounds":[null],"texts":[null],"changes":[null]},{"words":["drago"],"inventory":"*dragon","plac":119,"fixd":121,"treasure":false,"desc":["A huge green fierce dragon bars the way!","The blood-specked body of a huge green dead dragon lies to one side.","The body of a huge green dead dragon is lying off to one side."],"sounds":["The dragon's ominous hissing does not bode well for you.","The dragon is, not surprisingly, silent.","The dragon is, not surprisingly, silent."],"texts":[null],"changes":["","Congratulations!  You have just vanquished a dragon with your bare\nhands!  (Unbelievable, isn't it?)","Your head buzzes strangely for a moment."]},{"words":["chasm"],"inventory":"*chasm","plac":117,"fixd":122,"treasure":false,"desc":["A rickety wooden bridge extends across the chasm, vanishing into the\nmist.  A notice posted on the bridge reads, \"Stop! Pay troll!\"","The wreckage of a bridge (and a dead bear) can be seen at the bottom\nof the chasm."],"sounds":[null],"texts":[null],"changes":["","Just as you reach the other side, the bridge buckles beneath the\nweight of the bear, which was still following you around.  You\nscrabble desperately for support, but as the bridge collapses you\nstumble back and fall into the chasm."]},{"words":["troll"],"inventory":"*troll","plac":117,"fixd":122,"treasure":false,"desc":["A burly troll stands by the bridge and insists you throw him a\ntreasure before you may cross.","The troll steps out from beneath the bridge and blocks your way.",""],"sounds":["The troll sounds quite adamant in his demand for a treasure.","The troll sounds quite adamant in his demand for a treasure.",""],"texts":[null],"changes":["","","The bear lumbers toward the troll, who lets out a startled shriek and\nscurries away.  The bear soon gives up the pursuit and wanders back."]},{"words":["troll"],"inventory":"*phony troll","plac":0,"fixd":0,"treasure":false,"desc":["The troll is nowhere to be seen."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["bear"],"inventory":null,"plac":130,"fixd":-1,"treasure":false,"desc":["There is a ferocious cave bear eyeing you from the far end of the room!","There is a gentle cave bear sitting placidly in one corner.","There is a contented-looking bear wandering about nearby.",""],"sounds":[null],"texts":[null],"changes":["","The bear eagerly wolfs down your food, after which he seems to calm\ndown considerably and even becomes rather friendly.","",""]},{"words":["messa"],"inventory":"*message in second maze","plac":0,"fixd":-1,"treasure":false,"desc":["There is a message scrawled in the dust in a flowery script, reading:\n\"This is not the maze where the pirate leaves his treasure chest.\""],"sounds":[null],"texts":["\"This is not the maze where the pirate leaves his treasure chest.\""],"changes":[null]},{"words":["volca","geyse"],"inventory":"*volcano and/or geyser","plac":126,"fixd":-1,"treasure":false,"desc":[null],"sounds":[null],"texts":[null],"changes":[null]},{"words":["machi","vendi"],"inventory":"*vending machine","plac":140,"fixd":-1,"treasure":false,"desc":["There is a massive and somewhat battered vending machine here.  The\ninstructions on it read: \"Drop coins here to receive fresh batteries.\"","There is a massive vending machine here, swung back to reveal a\nsouthward passage."],"sounds":[null],"texts":["\"Drop coins here to receive fresh batteries.\"","\"Drop coins here to receive fresh batteries.\""],"changes":["The vending machine swings back to block the passage.","As you strike the vending machine, it pivots backward along with a\nsection of wall, revealing a dark passage leading south."]},{"words":["batte"],"inventory":"Batteries","plac":0,"fixd":0,"treasure":false,"desc":["There are fresh batteries here.","Some worn-out batteries have been discarded nearby."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["carpe","moss"],"inventory":"*carpet and/or moss and/or curtains","plac":96,"fixd":-1,"treasure":false,"desc":[null],"sounds":[null],"texts":[null],"changes":[null]},{"words":["ogre"],"inventory":"*ogre","plac":143,"fixd":-1,"treasure":false,"desc":["A formidable ogre bars the northern exit."],"sounds":["The ogre is apparently the strong, silent type."],"texts":[null],"changes":[null]},{"words":["urn"],"inventory":"*urn","plac":6,"fixd":-1,"treasure":false,"desc":["A small urn is embedded in the rock.","A small urn full of oil is embedded in the rock.","A small oil flame extrudes from an urn embedded in the rock."],"sounds":[null],"texts":[null],"changes":["The urn is empty and will not light.","The urn is now dark.","The urn is now lit."]},{"words":["cavit"],"inventory":"*cavity","plac":0,"fixd":-1,"treasure":false,"desc":["","There is a small urn-shaped cavity in the rock."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["blood"],"inventory":"*blood","plac":0,"fixd":-1,"treasure":false,"desc":[""],"sounds":[null],"texts":[null],"changes":[null]},{"words":["reser"],"inventory":"*reservoir","plac":113,"fixd":169,"treasure":false,"desc":["","The waters have parted to form a narrow path across the reservoir."],"sounds":[null],"texts":[null],"changes":["The waters crash together again.","The waters have parted to form a narrow path across the reservoir."]},{"words":["appen","lepor"],"inventory":"Leporine appendage","plac":166,"fixd":0,"treasure":false,"desc":["Your keen eye spots a severed leporine appendage lying on the ground."],"sounds":[null],"texts":[null],"changes":[null]},{"words":["mud"],"inventory":"*mud","plac":11,"fixd":-1,"treasure":false,"desc":[""],"sounds":[null],"texts":["\"MAGIC WORD XYZZY\""],"changes":[null]},{"words":["note"],"inventory":"*note","plac":18,"fixd":-1,"treasure":false,"desc":[""],"sounds":[null],"texts":["\"You won't get it up the steps\""],"changes":[null]},{"words":["sign"],"inventory":"*sign","plac":106,"fixd":-1,"treasure":false,"desc":["",""],"sounds":[null],"texts":["Cave under construction beyond this point.\n           Proceed at own risk.\n       [Witt Construction Company]","\"Treasure Vault.  Keys in main office.\""],"changes":[null]},{"words":["gold","nugge"],"inventory":"Large gold nugget","plac":18,"fixd":0,"treasure":true,"desc":["There is a large sparkling nugget of gold here!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["diamo"],"inventory":"Several diamonds","plac":27,"fixd":0,"treasure":true,"desc":["There are diamonds here!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["silve","bars"],"inventory":"Bars of silver","plac":28,"fixd":0,"treasure":true,"desc":["There are bars of silver here!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["jewel"],"inventory":"Precious jewelry","plac":29,"fixd":0,"treasure":true,"desc":["There is precious jewelry here!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["coins"],"inventory":"Rare coins","plac":30,"fixd":0,"treasure":true,"desc":["There are many coins here!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["chest","box","treas"],"inventory":"Treasure chest","plac":0,"fixd":0,"treasure":true,"desc":["The pirate's treasure chest is here!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["eggs","egg","nest"],"inventory":"Golden eggs","plac":92,"fixd":0,"treasure":true,"desc":["There is a large nest here, full of golden eggs!","The nest of golden eggs has vanished!","Done!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["tride"],"inventory":"Jeweled trident","plac":95,"fixd":0,"treasure":true,"desc":["There is a jewel-encrusted trident here!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["vase","ming","shard","potte"],"inventory":"Ming vase","plac":97,"fixd":0,"treasure":true,"desc":["There is a delicate, precious, ming vase here!","The floor is littered with worthless shards of pottery.","The floor is littered with worthless shards of pottery."],"sounds":[null],"texts":[null],"changes":["The vase is now resting, delicately, on a velvet pillow.","The ming vase drops with a delicate crash.","You have taken the vase and hurled it delicately to the ground."]},{"words":["emera"],"inventory":"Egg-sized emerald","plac":100,"fixd":0,"treasure":true,"desc":["There is an emerald here the size of a plover's egg!","There is an emerald resting in a small cavity in the rock!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["plati","pyram"],"inventory":"Platinum pyramid","plac":101,"fixd":0,"treasure":true,"desc":["There is a platinum pyramid here, 8 inches on a side!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["pearl"],"inventory":"Glistening pearl","plac":0,"fixd":0,"treasure":true,"desc":["Off to one side lies a glistening pearl!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["rug","persi"],"inventory":"Persian rug","plac":119,"fixd":121,"treasure":true,"desc":["There is a Persian rug spread out on the floor!","The dragon is sprawled out on a Persian rug!!","There is a Persian rug here, hovering in mid-air!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["spice"],"inventory":"Rare spices","plac":127,"fixd":0,"treasure":true,"desc":["There are rare spices here!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["chain"],"inventory":"Golden chain","plac":130,"fixd":-1,"treasure":true,"desc":["There is a golden chain lying in a heap on the floor!","The bear is locked to the wall with a golden chain!","There is a golden chain locked to the wall!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["ruby"],"inventory":"Giant ruby","plac":144,"fixd":0,"treasure":true,"desc":["There is an enormous ruby here!","There is a ruby resting in a small cavity in the rock!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["jade","neckl"],"inventory":"Jade necklace","plac":0,"fixd":0,"treasure":true,"desc":["A precious jade necklace has been dropped here!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["amber","gemst"],"inventory":"Amber gemstone","plac":0,"fixd":0,"treasure":true,"desc":["There is a rare amber gemstone here!","There is an amber gemstone resting in a small cavity in the rock!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["sapph"],"inventory":"Star sapphire","plac":167,"fixd":0,"treasure":true,"desc":["A brilliant blue star sapphire is here!","There is a star sapphire resting in a small cavity in the rock!"],"sounds":[null],"texts":[null],"changes":[null]},{"words":["ebony","statu"],"inventory":"Ebony statuette","plac":177,"fixd":0,"treasure":true,"desc":["There is a richly-carved ebony statuette here!"],"sounds":[null],"texts":[null],"changes":[null]}],"messages":[null,"Somewhere nearby is Colossal Cave, where others have found fortunes in\ntreasure and gold, though it is rumored that some who enter are never\nseen again.  Magic is said to work in the cave.  I will be your eyes\nand hands.  Direct me with commands of 1 or 2 words.  I should warn\nyou that I look at only the first five letters of each word, so you'll\nhave to enter \"northeast\" as \"ne\" to distinguish it from \"north\".\nYou can type \"help\" for some general hints.  For information on how\nto end your adventure, scoring, etc., type \"info\".\n\t\t\t      - - -\nThis program was originally developed by Willie Crowther.  Most of the\nfeatures of the current program were added by Don Woods.","A little dwarf with a big knife blocks your way.","A little dwarf just walked around a corner, saw you, threw a little\naxe at you which missed, cursed, and ran away.","There are %d threatening little dwarves in the room with you.","There is a threatening little dwarf in the room with you!","One sharp nasty knife is thrown at you!","A hollow voice says \"PLUGH\".","It gets you!","It misses!","I am unsure how you are facing.  Use compass points or nearby objects.","I don't know in from out here.  Use compass points or name something\nin the general direction you want to go.","I don't know how to apply that word here.","I'm game.  Would you care to explain how?","Sorry, but I am not allowed to give more detail.  I will repeat the\nlong description of your location.","It is now pitch dark.  If you proceed you will likely fall into a pit.","If you prefer, simply type w rather than west.","Do you really want to quit now?","You fell into a pit and broke every bone in your body!","You are already carrying it!","You can't be serious!","The bird seemed unafraid at first, but as you approach it becomes\ndisturbed and you cannot catch it.","You can catch the bird, but you cannot carry it.","There is nothing here with a lock!","You aren't carrying it!","The little bird attacks the green snake, and in an astounding flurry\ndrives the snake away.","You have no keys!","It has no lock.","I don't know how to lock or unlock such a thing.","It was already locked.","It was already unlocked.","There is no way to get past the bear to unlock the chain, which is\nprobably just as well.","Nothing happens.","Where?","There is nothing here to attack.","The little bird is now dead.  Its body disappears.","Attacking the snake both doesn't work and is very dangerous.","You killed a little dwarf.","You attack a little dwarf, but he dodges out of the way.","With what?  Your bare hands?","There is no way to go that direction.","Please stick to 1- and 2-word commands.","OK","You can't unlock the keys.","You have crawled around in some little holes and wound up back in the\nmain passage.","I don't know where the cave is, but hereabouts no stream can run on\nthe surface for long.  I would try the stream.","I need more detailed instructions to do that.","I can only tell you what you see as you move about and manipulate\nthings.  I cannot tell you where remote things are.","The ogre snarls and shoves you back.","Huh?","Welcome to Adventure!!  Would you like instructions?","Blasting requires dynamite.","Your feet are now wet.","I think I just lost my appetite.","Thank you, it was delicious!","Peculiar.  Nothing unexpected happens.","Your bottle is empty and the ground is wet.","You can't pour that.","Which way?","Sorry, but I no longer seem to remember how it was you got here.","You can't carry anything more.  You'll have to drop something first.","You can't go through a locked steel grate!","I believe what you want is right here with you.","You don't fit through a two-inch slit!","I respectfully suggest you go across the bridge instead of jumping.","There is no way across the fissure.","You're not carrying anything.","You are currently holding the following:","It's not hungry (it's merely pinin' for the fjords).  Besides, you\nhave no bird seed.","The snake has now devoured your bird.","There's nothing here it wants to eat (except perhaps you).","You fool, dwarves eat only coal!  Now you've made him *REALLY* mad!!","You have nothing in which to carry it.","Your bottle is already full.","There is nothing here with which to fill the bottle.","Don't be ridiculous!","The door is extremely rusty and refuses to open.","The plant indignantly shakes the oil off its leaves and asks, \"Water?\"","The plant has exceptionally deep roots and cannot be pulled free.","The dwarves' knives vanish as they strike the walls of the cave.","Something you're carrying won't fit through the tunnel with you.\nYou'd best take inventory and drop something.","You can't fit this five-foot clam through that little passage!","You can't fit this five-foot oyster through that little passage!","I advise you to put down the clam before opening it.  >STRAIN!<","I advise you to put down the oyster before opening it.  >WRENCH!<","You don't have anything strong enough to open the clam.","You don't have anything strong enough to open the oyster.","A glistening pearl falls out of the clam and rolls away.  Goodness,\nthis must really be an oyster.  (I never was very good at identifying\nbivalves.)  Whatever it is, it has now snapped shut again.","The oyster creaks open, revealing nothing but oyster inside.  It\npromptly snaps shut again.","You have crawled around in some little holes and found your way\nblocked by a recent cave-in.  You are now back in the main passage.","There are faint rustling noises from the darkness behind you.","Out from the shadows behind you pounces a bearded pirate!  \"Har, har,\"\nhe chortles, \"I'll just take all this booty and hide it away with me\nchest deep in the maze!\"  He snatches your treasure and vanishes into\nthe gloom.","A sepulchral voice reverberating through the cave, says, \"Cave closing\nsoon.  All adventurers exit immediately through main office.\"","A mysterious recorded voice groans into life and announces:\n   \"This exit is closed.  Please leave via main office.\"","It looks as though you're dead.  Well, seeing as how it's so close to\nclosing time anyway, I think we'll just call it a day.","The sepulchral voice intones, \"The cave is now closed.\"  As the echoes\nfade, there is a blinding flash of light (and a small puff of orange\nsmoke). . . .    As your eyes refocus, you look around and find...","There is a loud explosion, and a twenty-foot hole appears in the far\nwall, burying the dwarves in the rubble.  You march through the hole\nand find yourself in the main office, where a cheering band of\nfriendly elves carry the conquering adventurer off into the sunset.","There is a loud explosion, and a twenty-foot hole appears in the far\nwall, burying the snakes in the rubble.  A river of molten lava pours\nin through the hole, destroying everything in its path, including you!","There is a loud explosion, and you are suddenly splashed across the\nwalls of the room.","The resulting ruckus has awakened the dwarves.  There are now several\nthreatening little dwarves in the room with you!  Most of them throw\nknives at you!  All of them get you!","Oh, leave the poor unhappy bird alone.","I daresay whatever you want is around here somewhere.","You can't get there from here.","You are being followed by a very large, tame bear.","Now let's see you do it without suspending in mid-Adventure.","There is nothing here with which to fill it.","The sudden change in temperature has delicately shattered the vase.","It is beyond your power to do that.","I don't know how.","It is too far up for you to reach.","You killed a little dwarf.  The body vanishes in a cloud of greasy\nblack smoke.","The shell is very strong and is impervious to attack.","What's the matter, can't you read?  Now you'd best start over.","Well, that was remarkably pointless!","The axe bounces harmlessly off the dragon's thick scales.","The dragon looks rather nasty.  You'd best not try to get by.","The little bird attacks the green dragon, and in an astounding flurry\ngets burnt to a cinder.  The ashes blow away.","Okay, from now on I'll only describe a place in full the first time\nyou come to it.  To get the full description, say \"look\".","Trolls are close relatives with the rocks and have skin as tough as\nthat of a rhinoceros.  The troll fends off your blows effortlessly.","The troll deftly catches the axe, examines it carefully, and tosses it\nback, declaring, \"Good workmanship, but it's not valuable enough.\"","The troll catches your treasure and scurries away out of sight.","The troll refuses to let you cross.","There is no longer any way across the chasm.","With what?  Your bare hands?  Against *HIS* bear hands??","The bear is confused; he only wants to be your friend.","For crying out loud, the poor thing is already dead!","The bear is still chained to the wall.","The chain is still locked.","The chain is now unlocked.","The chain is now locked.","There is nothing here to which the chain can be locked.","Do you want the hint?","Gluttony is not one of the troll's vices.  Avarice, however, is.","Your lamp is getting dim.  You'd best start wrapping this up, unless\nyou can find some fresh batteries.  I seem to recall there's a vending\nmachine in the maze.  Bring some coins with you.","Your lamp has run out of power.","Please answer the question.","There are faint rustling noises from the darkness behind you.  As you\nturn toward them, the beam of your lamp falls across a bearded pirate.\nHe is carrying a large chest.  \"Shiver me timbers!\" he cries, \"I've\nbeen spotted!  I'd best hie meself off to the maze to hide me chest!\"\nWith that, he vanishes into the gloom.","Your lamp is getting dim.  You'd best go back for those batteries.","Your lamp is getting dim.  I'm taking the liberty of replacing the\nbatteries.","Your lamp is getting dim, and you're out of spare batteries.  You'd\nbest start wrapping this up.","You sift your fingers through the dust, but succeed only in\nobliterating the cryptic message.","Hmmm, this looks like a clue, which means it'll cost you 10 points to\nread it.  Should I go ahead and read it anyway?","It says, \"There is a way out of this place.  Do you need any more\ninformation to escape?  Sorry, but this initial hint is all you get.\"","I'm afraid I don't understand.","Your hand passes through it as though it weren't there.","You prod the nearest dwarf, who wakes up grumpily, takes one look at\nyou, curses, and grabs for his axe.","Is this acceptable?","The ogre doesn't appear to be hungry.","The ogre, who despite his bulk is quite agile, easily dodges your\nattack.  He seems almost amused by your puny effort.","The ogre, distracted by your rush, is struck by the knife.  With a\nblood-curdling yell he turns and bounds after the dwarves, who flee\nin panic.  You are left alone in the room.","The ogre, distracted by your rush, is struck by the knife.  With a\nblood-curdling yell he turns and bounds after the dwarf, who flees\nin panic.  You are left alone in the room.","The bird flies about agitatedly for a moment.","The bird flies agitatedly about the cage.","The bird flies about agitatedly for a moment, then disappears through\nthe crack.  It reappears shortly, carrying in its beak a jade\nnecklace, which it drops at your feet.","You empty the bottle into the urn, which promptly ejects the water\nwith uncanny accuracy, squirting you directly between the eyes.","Your bottle is now empty and the urn is full of oil.","The urn is already full of oil.","There's no way to get the oil out of the urn.","The urn is far too firmly embedded for your puny strength to budge it.","As you rub the urn, there is a flash of light and a genie appears.\nHis aspect is stern as he advises: \"One who wouldst traffic in\nprecious stones must first learn to recognize the signals thereof.\"\nHe wrests the urn from the stone, leaving a small cavity.  Turning to\nface you again, he fixes you with a steely eye and intones: \"Caution!\"\nGenie and urn vanish in a cloud of amber smoke.  The smoke condenses\nto form a rare amber gemstone, resting in the cavity in the rock.","I suppose you collect doughnut holes, too?","The gem fits easily into the cavity.","The Persian rug stiffens and rises a foot or so off the ground.","The Persian rug draped over your shoulder seems to wriggle for a\nmoment, but then subsides.","The Persian rug settles gently to the ground.","The rug hovers stubbornly where it is.","The rug does not appear inclined to cooperate.","If you mean to use the Persian rug, it does not appear inclined to\ncooperate.","Though you flap your arms furiously, it is to no avail.","You board the Persian rug, which promptly whisks you across the chasm.\nYou have time for a fleeting glimpse of a two thousand foot drop to a\nmighty river; then you find yourself on the other side.","The rug ferries you back across the chasm.","All is silent.","The stream is gurgling placidly.","The wind whistles coldly past your ears.","The stream splashes loudly into the pool.","You are unable to make anything of the splashing noise.","You can hear the murmuring of the beanstalks and the snoring of the\ndwarves.","A loud hissing emanates from the snake pit.","The air is filled with a dull rumbling sound.","The roar is quite loud here.","The roaring is so loud that it drowns out all other sound.","The bird eyes you suspiciously and flutters away.  A moment later you\nfeel something wet land on your head, but upon looking up you can see\nno sign of the culprit.","There are only a few drops--not enough to carry.","(Uh, y'know, that wasn't very bright.)","It's a pity you took so long about it.","Upstream or downstream?",null,"The waters are crashing loudly against the shore.","%d of them throw knives at you!","%d of them get you!","One of them gets you!","None of them hits you!","Sorry, I don't know the word \"%s\".","What do you want to do with the %s?","I see no %s here.","%s what?","Okay, \"%s\".","You have garnered %d out of a possible %d points, using %d turn%S.","I can suspend your Adventure for you so that you can resume later, but\nit will cost you 5 points.","I am prepared to give you a hint, but it will cost you %d point%S.","You scored %d out of a possible %d, using %d turn%S.","To achieve the next higher rating, you need %d more point%S.","To achieve the next higher rating would be a neat trick!\nCongratulations!!","You just went off my scale!!","Save and resume are disabled.","To resume your Adventure, start a new game and then say \"RESUME\".","To resume an earlier Adventure, you must abandon the current one.","Oops, that does not look like a valid save file.","I'm sorry, but that Adventure was begun using Version %d.%d of the\nsave file format, and this program uses Version %d.%d.  You must find an instance\nusing that other version in order to resume that Adventure.","A dark fog creeps in to surround you.  From somewhere in the fog you\nhear a stern voice.  \"This Adventure has been tampered with!  You have\nbeen dabbling in magic, knowing not the havoc you might cause thereby.\nLeave at once, before you do irrevocable harm!\"  The fog thickens,\nuntil at last you can see nothing at all.  Your vision then clears,\nand you find yourself back in The Real World.","Sorry, but the path twisted and turned so much that I can't figure\nout which way to go to get back.","You don't have to say \"go\" every time; just specify a direction or, if\nit's nearby, name the place to which you wish to move.","This command requires a numeric argument."],"classes":[{"t":0,"m":null},{"t":45,"m":"You are obviously a rank amateur.  Better luck next time."},{"t":120,"m":"Your score qualifies you as a novice class adventurer."},{"t":170,"m":"You have achieved the rating: \"Experienced Adventurer\"."},{"t":250,"m":"You may now consider yourself a \"Seasoned Adventurer\"."},{"t":320,"m":"You have reached \"Junior Master\" status."},{"t":375,"m":"Your score puts you in Master Adventurer Class C."},{"t":410,"m":"Your score puts you in Master Adventurer Class B."},{"t":426,"m":"Your score puts you in Master Adventurer Class A."},{"t":429,"m":"All of Adventuredom gives tribute to you, Adventurer Grandmaster!"},{"t":9999,"m":"Adventuredom stands in awe -- you have now joined the ranks of the\n       W O R L D   C H A M P I O N   A D V E N T U R E R S !\nIt may interest you to know that the Dungeon-Master himself has, to\nmy knowledge, never achieved this threshold in fewer than 330 turns."}],"thresholds":[{"t":350,"loss":2,"m":"Tsk!  A wizard wouldn't have to take 350 turns.  This is going to cost\nyou a couple of points."},{"t":500,"loss":3,"m":"500 turns?  That's another few points you've lost."},{"t":1000,"loss":5,"m":"Are you still at it?  Five points off for exceeding 1000 turns!"},{"t":2500,"loss":10,"m":"Good grief, don't you *EVER* give up?  Do you realize you've spent\nover 2500 turns at this?  That's another ten points off, a total of\ntwenty points lost for taking so long."}],"obits":[{"q":"Oh dear, you seem to have gotten yourself killed.  I might be able to\nhelp you out, but I've never really done this before.  Do you want me\nto try to reincarnate you?","y":"All right.  But don't blame me if something goes wr......\n                    --- POOF!! ---\nYou are engulfed in a cloud of orange smoke.  Coughing and gasping,\nyou emerge from the smoke and find...."},{"q":"You clumsy oaf, you've done it again!  I don't know how long I can\nkeep this up.  Do you want me to try reincarnating you again?","y":"Okay, now where did I put my orange smoke?....  >POOF!<\nEverything disappears in a dense cloud of orange smoke."},{"q":"Now you've really done it!  I'm out of orange smoke!  You don't expect\nme to do a decent reincarnation without any orange smoke, do you?","y":"Okay, if you're so smart, do it yourself!  I'm leaving!"}],"hints":[{"n":1,"pen":2,"turns":4,"q":"Are you trying to get into the cave?","h":"The grate is very solid and has a hardened steel lock.  You cannot\nenter without a key, and there are no keys nearby.  I would recommend\nlooking elsewhere for the keys."},{"n":2,"pen":2,"turns":5,"q":"Are you trying to catch the bird?","h":"Something about you seems to be frightening the bird.  Perhaps you\nmight figure out what it is."},{"n":3,"pen":2,"turns":8,"q":"Are you trying to somehow deal with the snake?","h":"You can't kill the snake, or drive it away, or avoid it, or anything\nlike that.  There is a way to get by, but you don't have the necessary\nresources right now."},{"n":4,"pen":4,"turns":75,"q":"Do you need help getting out of the maze?","h":"You can make the passages look less alike by dropping things."},{"n":5,"pen":5,"turns":25,"q":"Are you trying to explore beyond the plover room?","h":"There is a way to explore that region without having to worry about\nfalling into a pit.  None of the objects available is immediately\nuseful in discovering the secret."},{"n":6,"pen":3,"turns":20,"q":"Do you need help getting out of here?","h":"Don't go west.\n"},{"n":7,"pen":2,"turns":8,"q":"Are you wondering what to do here?","h":"This section is quite advanced.  Find the cave first.\n"},{"n":8,"pen":2,"turns":25,"q":"Would you like to be shown out of the forest?","h":"Go east ten times.  If that doesn't get you out, then go south, then\nwest twice, then south."},{"n":9,"pen":4,"turns":10,"q":"Do you need help dealing with the ogre?","h":"There is nothing the presence of which will prevent you from defeating\nhim; thus it can't hurt to fetch everything you possibly can."},{"n":10,"pen":4,"turns":1,"q":"You're missing only one other treasure.  Do you need help finding it?","h":"Once you've found all the other treasures, it is no longer possible to\nlocate the one you're now missing."}],"motions":[{"w":[]},{"w":[]},{"w":["road","hill"]},{"w":["enter"]},{"w":["upstr"]},{"w":["downs"]},{"w":["fores"]},{"w":["forwa","conti","onwar"]},{"w":["back","retur","retre"]},{"w":["valle"]},{"w":["stair"]},{"w":["out","outsi","exit","leave"]},{"w":["build","house"]},{"w":["gully"]},{"w":["strea"]},{"w":["fork"]},{"w":["bed"]},{"w":["crawl"]},{"w":["cobbl"]},{"w":["inwar","insid","in"]},{"w":["surfa"]},{"w":["null","nowhe"]},{"w":["dark"]},{"w":["passa","tunne"]},{"w":["low"]},{"w":["canyo"]},{"w":["awkwa"]},{"w":["giant"]},{"w":["view"]},{"w":["upwar","up","u","above","ascen"]},{"w":["d","downw","down","desce"]},{"w":["pit"]},{"w":["outdo"]},{"w":["crack"]},{"w":["steps"]},{"w":["dome"]},{"w":["left"]},{"w":["right"]},{"w":["hall"]},{"w":["jump"]},{"w":["barre"]},{"w":["over"]},{"w":["acros"]},{"w":["east","e"]},{"w":["west","w"]},{"w":["north","n"]},{"w":["south","s"]},{"w":["ne"]},{"w":["se"]},{"w":["sw"]},{"w":["nw"]},{"w":["debri"]},{"w":["hole"]},{"w":["wall"]},{"w":["broke"]},{"w":["y2"]},{"w":["climb"]},{"w":["l","x","look","exami","touch","descr"]},{"w":["floor"]},{"w":["room"]},{"w":["slit"]},{"w":["slab","slabr"]},{"w":["xyzzy"]},{"w":["depre"]},{"w":["entra"]},{"w":["plugh"]},{"w":["secre"]},{"w":["cave"]},{"w":["cross"]},{"w":["bedqu"]},{"w":["plove"]},{"w":["orien"]},{"w":["caver"]},{"w":["shell"]},{"w":["reser"]},{"w":["main","offic"]}],"actions":[{"w":[],"m":null,"noaction":false},{"w":["g","carry","take","keep","catch","steal","captu","get","tote","snarf"],"m":"You are already carrying it!","noaction":false},{"w":["drop","relea","free","disca","dump"],"m":"You aren't carrying it!","noaction":false},{"w":["say","chant","sing","utter","mumbl"],"m":"NO_MESSAGE","noaction":false},{"w":["unloc","open"],"m":"I don't know how to lock or unlock such a thing.","noaction":false},{"w":["z","nothi"],"m":"NO_MESSAGE","noaction":false},{"w":["lock","close"],"m":"I don't know how to lock or unlock such a thing.","noaction":false},{"w":["light","on"],"m":"I'm afraid I don't understand.","noaction":false},{"w":["extin","off"],"m":"I'm afraid I don't understand.","noaction":false},{"w":["wave","shake","swing"],"m":"Nothing happens.","noaction":false},{"w":["calm","placa","tame"],"m":"I'm game.  Would you care to explain how?","noaction":false},{"w":["walk","run","trave","go","proce","conti","explo","follo","turn"],"m":"Where?","noaction":false},{"w":["attac","kill","fight","hit","strik","slay"],"m":"Don't be ridiculous!","noaction":false},{"w":["pour"],"m":"You aren't carrying it!","noaction":false},{"w":["eat","devou"],"m":"Don't be ridiculous!","noaction":false},{"w":["drink"],"m":"You have taken a drink from the stream.  The water tastes strongly of\nminerals, but is not unpleasant.  It is extremely cold.","noaction":false},{"w":["rub"],"m":"Rubbing the electric lamp is not particularly rewarding.  Anyway,\nnothing exciting happens.","noaction":false},{"w":["throw","toss"],"m":"You aren't carrying it!","noaction":false},{"w":["quit"],"m":"Huh?","noaction":false},{"w":["find","where"],"m":"I can only tell you what you see as you move about and manipulate\nthings.  I cannot tell you where remote things are.","noaction":false},{"w":["i","inven"],"m":"I can only tell you what you see as you move about and manipulate\nthings.  I cannot tell you where remote things are.","noaction":false},{"w":["feed"],"m":"There is nothing here to eat.","noaction":false},{"w":["fill"],"m":"You can't fill that.","noaction":false},{"w":["blast","deton","ignit","blowu"],"m":"Blasting requires dynamite.","noaction":false},{"w":["score"],"m":"Huh?","noaction":false},{"w":["fee"],"m":"I don't know how.","noaction":false},{"w":["fie"],"m":"I don't know how.","noaction":false},{"w":["foe"],"m":"I don't know how.","noaction":false},{"w":["foo"],"m":"I don't know how.","noaction":false},{"w":["fum"],"m":"I don't know how.","noaction":false},{"w":["brief"],"m":"On what?","noaction":false},{"w":["read","perus"],"m":"I'm afraid I don't understand.","noaction":false},{"w":["break","shatt","smash"],"m":"It is beyond your power to do that.","noaction":false},{"w":["wake","distu"],"m":"Don't be ridiculous!","noaction":false},{"w":["suspe","pause","save"],"m":"Huh?","noaction":false},{"w":["resum","resta"],"m":"Huh?","noaction":false},{"w":["fly"],"m":"I'm game.  Would you care to explain how?","noaction":false},{"w":["liste"],"m":"I'm afraid I don't understand.","noaction":false},{"w":["z'zzz"],"m":"Nothing happens.","noaction":false},{"w":["seed"],"m":"Seed set to %d","noaction":false},{"w":["waste"],"m":"Game limit is now %d","noaction":false},{"w":[],"m":"Huh?","noaction":false},{"w":["thank"],"m":"You're quite welcome.","noaction":true},{"w":["sesam","opens","abra","abrac","shaza","hocus","pocus"],"m":"Good try, but that is an old worn-out magic word.","noaction":true},{"w":["help","?"],"m":"I know of places, actions, and things.  Most of my vocabulary\ndescribes places and is used to move you there.  To move, try words\nlike forest, building, downstream, enter, east, west, north, south,\nup, or down.  I know about a few special objects, like a black rod\nhidden in the cave.  These objects can be manipulated using some of\nthe action words that I know.  Usually you will need to give both the\nobject and action words (in either order), but sometimes I can infer\nthe object from the verb alone.  Some objects also imply verbs; in\nparticular, \"inventory\" implies \"take inventory\", which causes me to\ngive you a list of what you're carrying.  Some objects have unexpected\neffects; the effects are not always desirable!  Usually people having\ntrouble moving just need to try a few more words.  Usually people\ntrying unsuccessfully to manipulate an object are attempting something\nbeyond their (or my!) capabilities and should try a completely\ndifferent tack.  One point often confusing to beginners is that, when\nthere are several ways to go in a certain direction (e.g., if there\nare several holes in a wall), choosing that direction in effect\nchooses one of the ways at random; often, though, by specifying the\nplace you want to reach you can guarantee choosing the right path.\nAlso, to speed the game you can sometimes move long distances with a\nsingle word.  For example, \"building\" usually gets you to the building\nfrom anywhere above ground except when lost in the forest.  Also, note\nthat cave passages and forest paths turn a lot, so leaving one place\nheading north doesn't guarantee entering the next from the south.\nHowever (another important point), except when you've used a \"long\ndistance\" word such as \"building\", there is always a way to go back\nwhere you just came from unless I warn you to the contrary, even\nthough the direction that takes you back might not be the reverse of\nwhat got you here.  Good luck, and have fun!","noaction":true},{"w":["no"],"m":"OK","noaction":true},{"w":["tree","trees"],"m":"The trees of the forest are large hardwood oak and maple, with an\noccasional grove of pine or spruce.  There is quite a bit of under-\ngrowth, largely birch and ash saplings plus nondescript bushes of\nvarious sorts.  This time of year visibility is quite restricted by\nall the leaves, but travel is quite easy if you detour around the\nspruce and berry bushes.","noaction":true},{"w":["dig","excav"],"m":"Digging without a shovel is quite impractical.  Even with a shovel\nprogress is unlikely.","noaction":true},{"w":["lost"],"m":"I'm as confused as you are.","noaction":true},{"w":["mist"],"m":"Mist is a white vapor, usually water, seen from time to time in\ncaverns.  It can be found anywhere but is frequently a sign of a deep\npit leading down to water.","noaction":true},{"w":["fuck"],"m":"Watch it!","noaction":true},{"w":["stop"],"m":"I don't know the word \"stop\".  Use \"quit\" if you want to give up.","noaction":true},{"w":["info","infor"],"m":"For a summary of the most recent changes to the game, say \"news\".\nIf you want to end your adventure early, say \"quit\".  To suspend your\nadventure such that you can continue later, say \"suspend\" (or \"pause\"\nor \"save\").  To see how well you're doing, say \"score\".  To get full\ncredit for a treasure, you must have left it safely in the building,\nthough you get partial credit just for locating it.  You lose points\nfor getting killed, or for quitting, though the former costs you more.\nThere are also points based on how much (if any) of the cave you've\nmanaged to explore; in particular, there is a large bonus just for\ngetting in (to distinguish the beginners from the rest of the pack),\nand there are other ways to determine whether you've been through some\nof the more harrowing sections.  If you think you've found all the\ntreasures, just keep exploring for a while.  If nothing interesting\nhappens, you haven't found them all yet.  If something interesting\n*DOES* happen (incidentally, there *ARE* ways to hasten things along),\nit means you're getting a bonus and have an opportunity to garner many\nmore points in the Master's section.  I may occasionally offer hints\nif you seem to be having trouble.  If I do, I'll warn you in advance\nhow much it will affect your score to accept the hints.  Finally, to\nsave time, you may specify \"brief\", which tells me never to repeat the\nfull description of a place unless you explicitly ask me to.","noaction":true},{"w":["swim"],"m":"I don't know how.","noaction":true},{"w":["wizar"],"m":"Wizards are not to be disturbed by such as you.","noaction":true},{"w":["yes"],"m":"Guess again.","noaction":true},{"w":["news"],"m":"Open Adventure is an author-approved open-source release of\nVersion 2.5 with, as yet, no gameplay changes.\nVersion 2.5 was essentially the same as Version II; the cave and the\nhazards therein are unchanged, and top score is still 430 points.\nThere are a few more hints, especially for some of the more obscure\npuzzles.  There are a few minor bugfixes and cosmetic changes.  You\ncan now save a game and resume it at once (formerly you had to wait a\nwhile first), but it now costs you a few points each time you save the\ngame.  Saved games are now stored in much smaller files than before.","noaction":true},{"w":["versi"],"m":"There is a puff of orange smoke; within it, fiery runes spell out:\n\nOpen Adventure %V - http://www.catb.org/esr/open-adventure/","noaction":true}],"travel":[[0,0,0,0,0,0,0,0],[2,0,0,0,0,2,0,0],[44,0,0,0,0,2,0,0],[29,0,0,0,0,2,0,0],[3,0,0,0,0,3,0,0],[12,0,0,0,0,3,0,0],[19,0,0,0,0,3,0,0],[43,0,0,0,0,3,0,0],[5,0,0,0,0,4,0,0],[13,0,0,0,0,4,0,0],[14,0,0,0,0,4,0,0],[46,0,0,0,0,4,0,0],[30,0,0,0,0,4,0,0],[6,0,0,0,0,145,0,0],[45,0,0,0,0,145,0,0],[63,0,0,0,0,8,0,1],[12,0,0,0,0,1,0,0],[43,0,0,0,0,1,0,0],[44,0,0,0,0,5,0,0],[45,0,0,0,0,164,0,0],[46,0,0,0,0,157,0,0],[6,0,0,0,0,157,0,0],[30,0,0,0,2,58,0,1],[11,0,0,0,0,1,0,0],[32,0,0,0,0,1,0,0],[44,0,0,0,0,1,0,0],[62,0,0,0,0,179,0,0],[65,0,0,0,0,181,0,0],[5,0,0,0,0,79,0,0],[14,0,0,0,0,79,0,1],[4,0,0,0,0,1,0,0],[12,0,0,0,0,1,0,0],[45,0,0,0,0,1,0,0],[43,0,0,0,0,150,0,0],[6,0,0,0,0,150,0,0],[44,0,0,0,0,156,0,0],[5,0,0,0,0,7,0,0],[46,0,0,0,0,7,0,0],[30,0,0,0,0,7,0,0],[63,0,0,0,0,8,0,0],[14,0,0,0,2,185,0,1],[2,0,0,0,0,2,0,0],[43,0,0,0,0,2,0,0],[29,0,0,0,0,2,0,0],[12,0,0,0,0,1,0,0],[46,0,0,0,0,158,0,0],[6,0,0,0,0,158,0,0],[44,0,0,0,0,159,0,0],[45,0,0,0,0,165,0,1],[46,0,0,0,0,161,0,0],[6,0,0,0,0,161,0,0],[43,0,0,0,0,163,0,0],[39,0,0,0,0,21,0,1],[12,0,0,0,0,1,0,0],[4,0,0,0,0,4,0,0],[45,0,0,0,0,4,0,0],[43,0,0,0,0,150,0,0],[6,0,0,0,0,150,0,0],[44,0,0,0,0,154,0,0],[5,0,0,0,0,8,0,0],[16,0,0,0,0,8,0,0],[46,0,0,0,0,8,0,0],[63,0,0,0,0,8,0,0],[60,0,0,0,2,63,0,0],[14,0,0,0,2,63,0,0],[30,0,0,0,2,63,0,0],[19,0,0,0,2,63,0,0],[3,0,0,0,2,63,0,1],[43,0,0,0,0,151,0,0],[6,0,0,0,0,151,0,0],[46,0,0,0,0,154,0,0],[44,0,0,0,0,153,0,0],[12,0,0,0,0,1,0,0],[4,0,0,0,0,7,0,0],[13,0,0,0,0,7,0,0],[45,0,0,0,0,7,0,0],[3,4,3,0,0,9,0,0],[19,4,3,0,0,9,0,0],[30,4,3,0,0,9,0,0],[3,0,0,0,2,61,0,1],[11,4,3,0,0,8,0,0],[29,4,3,0,0,8,0,0],[11,0,0,0,2,61,0,0],[17,0,0,0,0,10,0,0],[18,0,0,0,0,10,0,0],[19,0,0,0,0,10,0,0],[44,0,0,0,0,10,0,0],[31,0,0,0,0,14,0,0],[51,0,0,0,0,11,0,1],[11,0,0,0,0,9,0,0],[20,0,0,0,0,9,0,0],[43,0,0,0,0,9,0,0],[19,0,0,0,0,11,0,0],[22,0,0,0,0,11,0,0],[44,0,0,0,0,11,0,0],[51,0,0,0,0,11,0,0],[31,0,0,0,0,14,0,1],[63,4,3,0,0,8,0,0],[64,0,0,0,0,9,0,0],[17,0,0,0,0,10,0,0],[18,0,0,0,0,10,0,0],[23,0,0,0,0,10,0,0],[24,0,0,0,0,10,0,0],[43,0,0,0,0,10,0,0],[25,0,0,0,0,12,0,0],[19,0,0,0,0,12,0,0],[29,0,0,0,0,12,0,0],[44,0,0,0,0,12,0,0],[62,0,0,0,0,180,0,0],[31,0,0,0,0,14,0,1],[63,4,3,0,0,8,0,0],[64,0,0,0,0,9,0,0],[30,0,0,0,0,11,0,0],[43,0,0,0,0,11,0,0],[51,0,0,0,0,11,0,0],[19,0,0,0,0,13,0,0],[29,0,0,0,0,13,0,0],[44,0,0,0,0,13,0,0],[31,0,0,0,0,14,0,1],[63,4,3,0,0,8,0,0],[64,0,0,0,0,9,0,0],[51,0,0,0,0,11,0,0],[25,0,0,0,0,12,0,0],[43,0,0,0,0,12,0,0],[23,0,0,0,0,14,0,0],[31,0,0,0,0,14,0,0],[44,0,0,0,0,14,0,1],[63,4,3,0,0,8,0,0],[64,0,0,0,0,9,0,0],[51,0,0,0,0,11,0,0],[23,0,0,0,0,13,0,0],[43,0,0,0,0,13,0,0],[30,2,50,0,0,20,0,0],[31,2,50,0,0,20,0,0],[34,2,50,0,0,20,0,0],[30,0,0,0,0,15,0,0],[33,0,0,0,0,16,0,0],[44,0,0,0,0,16,0,1],[36,0,0,0,0,18,0,0],[46,0,0,0,0,18,0,0],[7,0,0,0,0,17,0,0],[38,0,0,0,0,17,0,0],[44,0,0,0,0,17,0,0],[10,0,0,0,0,19,0,0],[30,0,0,0,0,19,0,0],[45,0,0,0,0,19,0,0],[29,2,50,0,0,22,0,0],[31,2,50,0,0,22,0,0],[34,2,50,0,0,22,0,0],[35,2,50,0,0,22,0,0],[23,2,50,0,0,22,0,0],[43,2,50,0,0,22,0,0],[29,0,0,0,0,14,0,0],[55,0,0,0,0,34,0,1],[1,0,0,0,0,14,0,1],[38,0,0,0,0,15,0,0],[43,0,0,0,0,15,0,0],[39,4,12,0,2,64,0,0],[7,4,12,1,0,21,0,0],[41,4,12,1,2,65,0,0],[42,4,12,1,2,65,0,0],[44,4,12,1,2,65,0,0],[68,4,12,1,2,65,0,0],[41,0,0,0,0,27,0,1],[38,0,0,0,0,15,0,0],[11,0,0,0,0,15,0,0],[45,0,0,0,0,15,0,1],[10,0,0,0,0,15,0,0],[29,0,0,0,0,15,0,0],[43,0,0,0,0,15,0,0],[45,4,11,0,0,28,0,0],[37,4,11,0,0,28,0,0],[46,4,11,0,0,29,0,0],[36,4,11,0,0,29,0,0],[44,4,11,0,0,30,0,0],[7,4,11,0,0,30,0,0],[45,0,0,0,0,32,0,0],[49,1,35,0,0,74,0,0],[49,3,11,0,0,32,0,0],[66,0,0,0,0,74,0,1],[1,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,1],[1,0,0,0,0,15,0,1],[43,0,0,0,0,67,0,0],[42,0,0,0,0,67,0,0],[44,0,0,0,0,68,0,0],[61,0,0,0,0,68,0,0],[30,0,0,0,0,25,0,0],[31,0,0,0,0,25,0,0],[52,0,0,0,2,109,0,1],[29,0,0,0,0,67,0,0],[11,0,0,0,0,67,0,1],[29,0,0,0,0,23,0,0],[11,0,0,0,0,23,0,0],[56,4,24,2,0,31,0,0],[56,0,0,0,0,26,0,1],[1,0,0,0,0,88,0,1],[39,4,12,0,2,64,0,0],[7,4,12,1,0,21,0,0],[41,4,12,1,2,65,0,0],[42,4,12,1,2,65,0,0],[43,4,12,1,2,65,0,0],[68,4,12,1,2,65,0,0],[41,0,0,0,0,17,0,0],[45,0,0,0,0,40,0,0],[44,0,0,0,0,41,0,1],[38,0,0,0,0,19,0,0],[11,0,0,0,0,19,0,0],[46,0,0,0,0,19,0,0],[45,0,0,0,0,33,0,0],[55,0,0,0,0,33,0,0],[30,0,0,0,0,36,0,0],[52,0,0,0,0,36,0,1],[38,0,0,0,0,19,0,0],[11,0,0,0,0,19,0,0],[45,0,0,0,0,19,0,1],[38,0,0,0,0,19,0,0],[11,0,0,0,0,19,0,0],[43,0,0,0,0,19,0,0],[44,0,0,0,0,62,0,0],[29,0,0,0,0,62,0,1],[1,4,24,1,0,89,0,0],[1,0,0,0,0,90,0,1],[1,0,0,0,0,19,0,1],[65,0,0,0,0,182,0,0],[46,0,0,0,0,28,0,0],[43,0,0,0,0,34,0,0],[53,0,0,0,0,34,0,0],[54,0,0,0,0,34,0,0],[44,0,0,0,0,35,0,0],[70,2,59,0,1,2,0,0],[70,0,0,0,0,183,0,1],[30,0,0,0,0,33,0,0],[55,0,0,0,0,33,0,0],[29,0,0,0,0,15,0,1],[43,0,0,0,0,33,0,0],[55,0,0,0,0,33,0,0],[39,0,0,0,0,20,0,1],[43,0,0,0,0,37,0,0],[17,0,0,0,0,37,0,0],[29,0,0,0,0,28,0,0],[52,0,0,0,0,28,0,0],[44,0,0,0,0,39,0,0],[69,0,0,0,0,65,0,1],[44,0,0,0,0,36,0,0],[17,0,0,0,0,36,0,0],[30,0,0,0,0,38,0,0],[31,0,0,0,0,38,0,0],[56,0,0,0,0,38,0,1],[56,0,0,0,0,37,0,0],[29,0,0,0,0,37,0,0],[11,0,0,0,0,37,0,0],[60,0,0,0,2,63,0,0],[14,0,0,0,2,63,0,0],[30,0,0,0,2,63,0,0],[4,0,0,0,2,63,0,0],[5,0,0,0,2,63,0,0],[3,0,0,0,2,63,0,0],[19,0,0,0,2,63,0,1],[43,0,0,0,0,36,0,0],[23,0,0,0,0,36,0,0],[30,0,0,0,0,64,0,0],[52,0,0,0,0,64,0,0],[58,0,0,0,0,64,0,0],[69,0,0,0,0,65,0,1],[1,0,0,0,0,41,0,1],[46,0,0,0,0,42,0,0],[29,0,0,0,0,42,0,0],[23,0,0,0,0,42,0,0],[56,0,0,0,0,42,0,0],[43,0,0,0,0,27,0,0],[45,0,0,0,0,59,0,0],[44,0,0,0,0,60,0,0],[17,0,0,0,0,60,0,1],[29,0,0,0,0,41,0,0],[45,0,0,0,0,42,0,0],[43,0,0,0,0,43,0,0],[46,0,0,0,0,45,0,0],[44,0,0,0,0,80,0,1],[44,0,0,0,0,42,0,0],[46,0,0,0,0,44,0,0],[43,0,0,0,0,45,0,1],[43,0,0,0,0,43,0,0],[30,0,0,0,0,48,0,0],[46,0,0,0,0,50,0,0],[45,0,0,0,0,82,0,1],[44,0,0,0,0,42,0,0],[45,0,0,0,0,43,0,0],[43,0,0,0,0,46,0,0],[46,0,0,0,0,47,0,0],[29,0,0,0,0,87,0,0],[30,0,0,0,0,87,0,1],[44,0,0,0,0,45,0,0],[11,0,0,0,0,45,0,1],[43,0,0,0,0,45,0,0],[11,0,0,0,0,45,0,1],[29,0,0,0,0,44,0,0],[11,0,0,0,0,44,0,1],[43,0,0,0,0,50,0,0],[44,0,0,0,0,51,0,1],[43,0,0,0,0,44,0,0],[44,0,0,0,0,49,0,0],[30,0,0,0,0,51,0,0],[46,0,0,0,0,52,0,1],[44,0,0,0,0,49,0,0],[29,0,0,0,0,50,0,0],[43,0,0,0,0,52,0,0],[46,0,0,0,0,53,0,1],[44,0,0,0,0,50,0,0],[43,0,0,0,0,51,0,0],[46,0,0,0,0,52,0,0],[29,0,0,0,0,53,0,0],[45,0,0,0,0,55,0,0],[30,0,0,0,0,86,0,1],[44,0,0,0,0,51,0,0],[45,0,0,0,0,52,0,0],[46,0,0,0,0,54,0,1],[44,0,0,0,0,53,0,0],[11,0,0,0,0,53,0,1],[44,0,0,0,0,52,0,0],[45,0,0,0,0,55,0,0],[30,0,0,0,0,56,0,0],[43,0,0,0,0,57,0,1],[29,0,0,0,0,55,0,0],[11,0,0,0,0,55,0,1],[30,0,0,0,0,13,0,0],[56,0,0,0,0,13,0,0],[44,0,0,0,0,55,0,0],[46,0,0,0,0,58,0,0],[45,0,0,0,0,83,0,0],[43,0,0,0,0,84,0,1],[43,0,0,0,0,57,0,0],[11,0,0,0,0,57,0,1],[1,0,0,0,0,27,0,1],[43,0,0,0,0,41,0,0],[29,0,0,0,0,41,0,0],[17,0,0,0,0,41,0,0],[44,0,0,0,0,61,0,0],[45,0,0,0,0,62,0,0],[30,0,0,0,0,62,0,0],[52,0,0,0,0,62,0,1],[43,0,0,0,0,60,0,0],[45,0,0,0,0,62,0,0],[46,0,100,0,0,107,1,1],[44,0,0,0,0,60,0,0],[45,0,0,0,0,63,0,0],[43,0,0,0,0,30,0,0],[46,0,0,0,0,61,0,1],[46,0,0,0,0,62,0,0],[11,0,0,0,0,62,0,1],[29,0,0,0,0,39,0,0],[56,0,0,0,0,39,0,0],[59,0,0,0,0,39,0,0],[44,0,0,0,0,65,0,0],[69,0,0,0,0,65,0,0],[45,0,0,0,0,103,0,0],[73,0,0,0,0,103,0,0],[43,0,0,0,0,106,0,1],[43,0,0,0,0,64,0,0],[44,0,0,0,0,66,0,0],[46,1,65,0,2,44,0,0],[61,0,0,0,0,68,0,0],[29,1,60,0,2,44,0,0],[29,1,70,0,0,70,0,0],[29,0,0,0,0,39,0,0],[45,1,50,0,2,44,0,0],[45,1,75,0,0,72,0,0],[45,0,0,0,0,71,0,0],[30,1,65,0,2,44,0,0],[30,0,0,0,0,106,0,1],[47,0,0,0,0,65,0,0],[44,0,0,0,0,67,0,0],[46,1,80,0,2,44,0,0],[25,0,0,0,0,77,0,0],[43,0,0,0,0,96,0,0],[50,1,50,0,2,44,0,0],[71,0,0,0,0,97,0,1],[43,0,0,0,0,66,0,0],[44,0,0,0,0,23,0,0],[42,0,0,0,0,23,0,0],[30,0,0,0,0,24,0,0],[31,0,0,0,0,24,0,1],[46,0,0,0,0,23,0,0],[29,0,0,0,0,69,0,0],[56,0,0,0,0,69,0,0],[45,0,0,0,0,65,0,1],[30,0,0,0,0,68,0,0],[61,0,0,0,0,68,0,0],[46,4,31,0,0,120,0,0],[46,0,0,0,0,119,0,0],[45,0,0,0,0,109,0,0],[74,0,0,0,0,113,0,1],[45,0,0,0,0,71,0,0],[30,0,0,0,0,65,0,0],[23,0,0,0,0,65,0,0],[46,0,0,0,0,111,0,1],[48,0,0,0,0,65,0,0],[46,0,0,0,0,70,0,0],[45,0,0,0,0,110,0,1],[69,0,0,0,0,65,0,0],[49,0,0,0,0,118,0,0],[45,0,0,0,0,73,0,0],[48,0,0,0,0,97,0,0],[71,0,0,0,0,97,0,1],[46,0,0,0,0,72,0,0],[17,0,0,0,0,72,0,0],[11,0,0,0,0,72,0,1],[43,0,0,0,0,19,0,0],[44,4,31,0,0,120,0,0],[44,0,0,0,0,121,0,0],[30,0,0,0,0,75,0,1],[46,0,0,0,0,76,0,0],[45,0,0,0,0,77,0,1],[45,0,0,0,0,75,0,1],[43,0,0,0,0,75,0,0],[44,0,0,0,0,78,0,0],[45,0,0,0,0,66,0,0],[17,0,0,0,0,66,0,1],[46,0,0,0,0,77,0,1],[1,0,0,0,0,3,0,1],[45,0,0,0,0,42,0,0],[44,0,0,0,0,80,0,0],[46,0,0,0,0,80,0,0],[43,0,0,0,0,81,0,1],[44,0,0,0,0,80,0,0],[11,0,0,0,0,80,0,1],[46,0,0,0,0,44,0,0],[11,0,0,0,0,44,0,1],[46,0,0,0,0,57,0,0],[43,0,0,0,0,84,0,0],[44,0,0,0,0,85,0,1],[45,0,0,0,0,57,0,0],[44,0,0,0,0,83,0,0],[50,0,0,0,0,114,0,1],[43,0,0,0,0,83,0,0],[11,0,0,0,0,83,0,1],[29,0,0,0,0,52,0,0],[11,0,0,0,0,52,0,1],[29,0,0,0,0,45,0,0],[30,0,0,0,0,45,0,1],[30,0,0,0,0,25,0,0],[56,0,0,0,0,25,0,0],[43,0,0,0,0,25,0,0],[39,0,0,0,0,20,0,0],[44,0,0,0,0,92,0,0],[27,0,0,0,0,92,0,1],[1,0,0,0,0,25,0,1],[1,0,0,0,0,23,0,1],[45,0,0,0,0,95,0,0],[72,0,0,0,0,95,0,0],[23,0,0,0,0,95,0,0],[30,0,0,0,0,72,0,0],[56,0,0,0,0,72,0,1],[46,0,0,0,0,88,0,0],[43,0,0,0,0,93,0,0],[45,0,0,0,0,94,0,1],[46,0,0,0,0,92,0,0],[27,0,0,0,0,92,0,0],[11,0,0,0,0,92,0,1],[46,0,0,0,0,92,0,0],[27,0,0,0,0,92,0,0],[23,0,0,0,0,92,0,0],[45,4,9,0,0,95,0,0],[3,4,9,0,0,95,0,0],[72,4,9,0,0,95,0,0],[45,0,0,0,2,76,0,1],[46,0,0,0,0,94,0,0],[11,0,0,0,0,94,0,0],[27,0,0,0,0,92,0,0],[44,0,0,0,0,91,0,1],[44,0,0,0,0,66,0,0],[11,0,0,0,0,66,0,1],[48,0,0,0,0,66,0,0],[44,0,0,0,0,72,0,0],[17,0,0,0,0,72,0,0],[29,0,0,0,0,98,0,0],[45,0,0,0,0,98,0,0],[72,0,0,0,0,98,0,1],[46,0,0,0,0,97,0,0],[71,0,0,0,0,97,0,0],[44,0,0,0,0,99,0,1],[50,0,0,0,0,98,0,0],[72,0,0,0,0,98,0,0],[43,0,0,0,1,1,0,0],[23,0,0,0,1,1,0,0],[43,0,0,0,0,100,0,1],[44,0,0,0,1,1,0,0],[23,0,0,0,1,1,0,0],[11,0,0,0,1,1,0,0],[44,0,0,0,0,99,0,0],[70,2,59,0,1,2,0,0],[70,0,0,0,0,184,0,0],[47,0,0,0,0,101,0,0],[22,0,0,0,0,101,0,1],[46,0,0,0,0,100,0,0],[70,0,0,0,0,100,0,0],[11,0,0,0,0,100,0,1],[30,0,0,0,0,103,0,0],[73,0,0,0,0,103,0,0],[11,0,0,0,0,103,0,1],[29,0,0,0,0,102,0,0],[38,0,0,0,0,102,0,0],[30,0,0,0,0,104,0,0],[46,2,14,0,2,81,0,0],[46,2,15,0,2,82,0,0],[46,0,0,0,0,64,0,1],[29,0,0,0,0,103,0,0],[73,0,0,0,0,103,0,0],[30,0,0,0,0,105,0,1],[29,0,0,0,0,104,0,0],[11,0,0,0,0,104,0,0],[73,0,0,0,0,103,0,1],[29,0,0,0,0,64,0,0],[44,0,0,0,0,65,0,0],[43,0,0,0,0,108,0,1],[46,0,0,0,0,131,0,0],[49,0,0,0,0,132,0,0],[47,0,0,0,0,133,0,0],[48,0,0,0,0,134,0,0],[29,0,0,0,0,135,0,0],[50,0,0,0,0,136,0,0],[43,0,0,0,0,137,0,0],[44,0,0,0,0,138,0,0],[45,0,0,0,0,139,0,0],[30,0,0,0,0,61,0,1],[43,1,95,0,2,44,0,0],[45,1,95,0,2,44,0,0],[46,1,95,0,2,44,0,0],[47,1,95,0,2,44,0,0],[48,1,95,0,2,44,0,0],[49,1,95,0,2,44,0,0],[50,1,95,0,2,44,0,0],[29,1,95,0,2,44,0,0],[30,1,95,0,2,44,0,0],[43,0,0,0,0,106,0,0],[44,0,0,0,2,89,0,1],[46,0,0,0,0,69,0,0],[45,0,0,0,0,113,0,0],[74,0,0,0,0,113,0,1],[44,0,0,0,0,71,0,0],[39,0,0,0,0,20,0,1],[45,0,0,0,0,70,0,0],[30,1,40,0,0,50,0,0],[39,1,40,0,0,50,0,0],[56,1,40,0,0,50,0,0],[30,1,50,0,0,53,0,0],[30,0,0,0,0,45,0,1],[49,0,0,0,0,131,0,0],[45,0,0,0,0,132,0,0],[43,0,0,0,0,133,0,0],[50,0,0,0,0,134,0,0],[48,0,0,0,0,135,0,0],[47,0,0,0,0,136,0,0],[44,0,0,0,0,137,0,0],[30,0,0,0,0,138,0,0],[29,0,0,0,0,139,0,0],[46,0,0,0,0,140,0,1],[46,0,0,0,0,109,0,0],[11,0,0,0,0,109,0,0],[45,4,45,1,2,40,0,0],[42,4,45,1,2,40,0,0],[68,4,45,1,2,40,0,0],[45,0,0,0,0,168,0,1],[48,0,0,0,0,84,0,1],[49,0,0,0,0,116,0,1],[47,0,0,0,0,115,0,0],[30,0,0,0,2,61,0,1],[49,0,0,0,0,118,0,0],[41,3,33,0,2,121,0,0],[42,3,33,0,2,121,0,0],[68,3,33,0,2,121,0,0],[47,3,33,0,2,121,0,0],[41,4,32,0,2,122,0,0],[41,0,0,0,1,3,0,0],[39,4,32,0,0,21,0,0],[39,0,0,0,2,64,0,1],[30,0,0,0,0,72,0,0],[29,0,0,0,0,117,0,1],[45,0,0,0,0,69,0,0],[11,0,0,0,0,69,0,0],[43,0,0,0,2,115,0,0],[7,0,0,0,2,115,0,1],[45,0,0,0,0,69,0,0],[43,0,0,0,0,74,0,1],[43,0,0,0,0,74,0,0],[11,0,0,0,0,74,0,0],[45,0,0,0,2,115,0,0],[7,0,0,0,2,115,0,1],[47,0,0,0,0,123,0,0],[41,3,33,0,2,121,0,0],[42,3,33,0,2,121,0,0],[68,3,33,0,2,121,0,0],[49,3,33,0,2,121,0,0],[41,0,0,0,1,3,0,0],[39,0,0,0,2,64,0,0],[15,0,0,0,0,124,0,0],[28,0,0,0,0,126,0,0],[40,0,0,0,0,129,0,1],[44,0,0,0,0,122,0,0],[43,0,0,0,0,124,0,0],[15,0,0,0,0,124,0,0],[28,0,0,0,0,126,0,0],[40,0,0,0,0,129,0,1],[44,0,0,0,0,123,0,0],[47,0,0,0,0,125,0,0],[36,0,0,0,0,125,0,0],[48,0,0,0,0,128,0,0],[37,0,0,0,0,128,0,0],[30,0,0,0,0,128,0,0],[28,0,0,0,0,126,0,0],[40,0,0,0,0,129,0,1],[46,0,0,0,0,124,0,0],[15,0,0,0,0,124,0,0],[45,0,0,0,0,126,0,0],[28,0,0,0,0,126,0,0],[43,0,0,0,0,127,0,0],[17,0,0,0,0,127,0,1],[46,0,0,0,0,125,0,0],[23,0,0,0,0,125,0,0],[11,0,0,0,0,125,0,0],[15,0,0,0,0,124,0,0],[30,0,0,0,2,75,0,0],[39,0,0,0,0,178,0,1],[44,0,0,0,0,125,0,0],[11,0,0,0,0,125,0,0],[17,0,0,0,0,125,0,0],[15,0,0,0,0,124,0,0],[28,0,0,0,0,126,0,1],[45,0,0,0,0,124,0,0],[29,0,0,0,0,124,0,0],[15,0,0,0,0,124,0,0],[46,0,0,0,0,129,0,0],[30,0,0,0,0,129,0,0],[40,0,0,0,0,129,0,0],[28,0,0,0,0,126,0,1],[44,0,0,0,0,128,0,0],[29,0,0,0,0,128,0,0],[15,0,0,0,0,124,0,0],[43,0,0,0,0,130,0,0],[19,0,0,0,0,130,0,0],[40,0,0,0,0,130,0,0],[3,0,0,0,0,130,0,0],[28,0,0,0,0,126,0,1],[44,0,0,0,0,129,0,0],[11,0,0,0,0,129,0,0],[15,0,0,0,0,124,0,0],[28,0,0,0,0,126,0,1],[44,0,0,0,0,107,0,0],[48,0,0,0,0,132,0,0],[50,0,0,0,0,133,0,0],[49,0,0,0,0,134,0,0],[47,0,0,0,0,135,0,0],[29,0,0,0,0,136,0,0],[30,0,0,0,0,137,0,0],[45,0,0,0,0,138,0,0],[46,0,0,0,0,139,0,0],[43,0,0,0,0,112,0,1],[50,0,0,0,0,107,0,0],[29,0,0,0,0,131,0,0],[45,0,0,0,0,133,0,0],[46,0,0,0,0,134,0,0],[44,0,0,0,0,135,0,0],[49,0,0,0,0,136,0,0],[47,0,0,0,0,137,0,0],[43,0,0,0,0,138,0,0],[30,0,0,0,0,139,0,0],[48,0,0,0,0,112,0,1],[29,0,0,0,0,107,0,0],[30,0,0,0,0,131,0,0],[44,0,0,0,0,132,0,0],[47,0,0,0,0,134,0,0],[49,0,0,0,0,135,0,0],[43,0,0,0,0,136,0,0],[45,0,0,0,0,137,0,0],[50,0,0,0,0,138,0,0],[48,0,0,0,0,139,0,0],[46,0,0,0,0,112,0,1],[47,0,0,0,0,107,0,0],[45,0,0,0,0,131,0,0],[50,0,0,0,0,132,0,0],[48,0,0,0,0,133,0,0],[43,0,0,0,0,135,0,0],[30,0,0,0,0,136,0,0],[46,0,0,0,0,137,0,0],[29,0,0,0,0,138,0,0],[44,0,0,0,0,139,0,0],[49,0,0,0,0,112,0,1],[45,0,0,0,0,107,0,0],[48,0,0,0,0,131,0,0],[30,0,0,0,0,132,0,0],[46,0,0,0,0,133,0,0],[43,0,0,0,0,134,0,0],[44,0,0,0,0,136,0,0],[49,0,0,0,0,137,0,0],[47,0,0,0,0,138,0,0],[50,0,0,0,0,139,0,0],[29,0,0,0,0,112,0,1],[43,0,0,0,0,107,0,0],[44,0,0,0,0,131,0,0],[29,0,0,0,0,132,0,0],[49,0,0,0,0,133,0,0],[30,0,0,0,0,134,0,0],[46,0,0,0,0,135,0,0],[50,0,0,0,0,137,0,0],[48,0,0,0,0,138,0,0],[47,0,0,0,0,139,0,0],[45,0,0,0,0,112,0,1],[48,0,0,0,0,107,0,0],[47,0,0,0,0,131,0,0],[46,0,0,0,0,132,0,0],[30,0,0,0,0,133,0,0],[29,0,0,0,0,134,0,0],[50,0,0,0,0,135,0,0],[45,0,0,0,0,136,0,0],[49,0,0,0,0,138,0,0],[43,0,0,0,0,139,0,0],[44,0,0,0,0,112,0,1],[30,0,0,0,0,107,0,0],[43,0,0,0,0,131,0,0],[47,0,0,0,0,132,0,0],[29,0,0,0,0,133,0,0],[44,0,0,0,0,134,0,0],[45,0,0,0,0,135,0,0],[46,0,0,0,0,136,0,0],[48,0,0,0,0,137,0,0],[49,0,0,0,0,139,0,0],[50,0,0,0,0,112,0,1],[49,0,0,0,0,107,0,0],[50,0,0,0,0,131,0,0],[43,0,0,0,0,132,0,0],[44,0,0,0,0,133,0,0],[45,0,0,0,0,134,0,0],[30,0,0,0,0,135,0,0],[48,0,0,0,0,136,0,0],[29,0,0,0,0,137,0,0],[46,0,0,0,0,138,0,0],[47,0,0,0,0,112,0,1],[45,0,0,0,0,112,0,0],[11,0,0,0,0,112,0,0],[46,4,38,0,0,141,0,0],[46,0,0,0,0,142,0,1],[45,0,0,0,0,140,0,0],[46,0,0,0,0,143,0,1],[1,0,0,0,0,140,0,1],[44,0,0,0,0,141,0,0],[45,3,41,0,2,48,0,0],[45,0,0,0,0,144,0,1],[46,0,0,0,0,143,0,0],[11,0,0,0,0,143,0,1],[43,0,0,0,0,1,0,0],[44,0,0,0,0,157,0,0],[45,0,0,0,0,146,0,0],[46,0,0,0,0,147,0,1],[43,0,0,0,0,145,0,0],[44,0,0,0,0,163,0,0],[45,0,0,0,0,147,0,0],[46,0,0,0,0,162,0,1],[43,0,0,0,0,148,0,0],[44,0,0,0,0,148,0,0],[45,0,0,0,0,146,0,0],[46,0,0,0,0,145,0,1],[43,0,0,0,0,147,0,0],[45,0,0,0,0,147,0,0],[44,0,0,0,0,149,0,0],[46,0,0,0,0,149,0,1],[43,0,0,0,0,148,0,0],[45,0,0,0,0,148,0,0],[44,0,0,0,0,151,0,0],[46,0,0,0,0,150,0,1],[43,0,0,0,0,149,0,0],[44,0,0,0,0,151,0,0],[45,0,0,0,0,4,0,0],[46,0,0,0,0,7,0,1],[43,0,0,0,0,149,0,0],[44,0,0,0,0,150,0,0],[45,0,0,0,0,8,0,0],[46,0,0,0,0,152,0,1],[43,0,0,0,0,153,0,0],[44,0,0,0,0,155,0,0],[45,0,0,0,0,166,0,0],[46,0,0,0,0,151,0,1],[43,0,0,0,0,155,0,0],[44,0,0,0,0,152,0,0],[45,0,0,0,0,154,0,0],[46,0,0,0,0,8,0,1],[43,0,0,0,0,7,0,0],[44,0,0,0,0,155,0,0],[45,0,0,0,0,153,0,0],[46,0,0,0,0,8,0,1],[43,0,0,0,0,154,0,0],[44,0,0,0,0,152,0,0],[45,0,0,0,0,166,0,0],[46,0,0,0,0,153,0,1],[43,0,0,0,0,157,0,0],[44,0,0,0,0,158,0,0],[45,0,0,0,0,166,0,0],[46,0,0,0,0,4,0,1],[43,0,0,0,0,145,0,0],[44,0,0,0,0,156,0,0],[45,0,0,0,0,164,0,0],[46,0,0,0,0,2,0,1],[43,0,0,0,0,5,0,0],[44,0,0,0,0,160,0,0],[45,0,0,0,0,159,0,0],[46,0,0,0,0,156,0,1],[43,0,0,0,0,160,0,0],[44,0,0,0,0,166,0,0],[45,0,0,0,0,5,0,0],[46,0,0,0,0,158,0,1],[43,0,0,0,0,161,0,0],[45,0,0,0,0,161,0,0],[44,0,0,0,0,158,0,0],[46,0,0,0,0,159,0,1],[43,0,0,0,0,162,0,0],[44,0,0,0,0,160,0,0],[46,0,0,0,0,160,0,0],[45,0,0,0,0,6,0,1],[43,0,0,0,0,163,0,0],[44,0,0,0,0,161,0,0],[45,0,0,0,0,146,0,0],[46,0,0,0,0,165,0,1],[43,0,0,0,0,146,0,0],[44,0,0,0,0,162,0,0],[45,0,0,0,0,6,0,0],[46,0,0,0,0,164,0,1],[43,0,0,0,0,2,0,0],[44,0,0,0,0,165,0,0],[45,0,0,0,0,163,0,0],[46,0,0,0,0,157,0,1],[43,0,0,0,0,164,0,0],[44,0,0,0,0,5,0,0],[45,0,0,0,0,162,0,0],[46,0,0,0,0,165,0,1],[43,0,0,0,0,152,0,0],[44,0,0,0,0,155,0,0],[45,0,0,0,0,159,0,0],[46,0,0,0,0,156,0,1],[39,0,0,0,0,21,0,1],[45,0,0,0,0,169,0,0],[46,0,0,0,0,113,0,1],[46,4,45,1,2,40,0,0],[42,4,45,1,2,40,0,0],[68,4,45,1,2,40,0,0],[46,0,0,0,0,168,0,0],[50,0,0,0,0,170,0,0],[29,0,0,0,0,170,0,0],[11,0,0,0,0,170,0,1],[29,0,0,0,0,171,0,0],[50,0,0,0,0,171,0,0],[30,0,0,0,0,169,0,0],[48,0,0,0,0,169,0,1],[30,0,0,0,0,170,0,0],[48,0,0,0,0,170,0,0],[29,0,0,0,0,172,0,0],[50,0,0,0,0,172,0,1],[30,0,0,0,0,171,0,0],[48,0,0,0,0,171,0,0],[29,0,0,0,0,173,0,0],[56,0,0,0,0,173,0,1],[30,0,0,0,0,172,0,0],[29,2,46,0,0,175,0,0],[29,0,0,0,0,174,0,1],[1,0,0,0,0,0,0,1],[1,0,0,0,0,176,0,1],[56,0,0,0,0,173,0,0],[30,0,0,0,0,173,0,0],[47,0,0,0,0,177,0,0],[17,0,0,0,0,177,0,1],[49,0,0,0,0,176,0,0],[11,0,0,0,0,176,0,0],[17,0,0,0,0,176,0,1],[1,0,0,0,0,0,0,1],[1,0,0,0,0,11,0,1],[1,0,0,0,0,3,0,1],[1,0,0,0,0,33,0,1],[1,0,0,0,0,3,0,1],[1,0,0,0,0,100,0,1],[1,0,0,0,0,33,0,1]],"tkey":[0,1,16,23,30,41,49,53,68,80,89,97,110,119,127,138,154,155,164,167,180,181,182,183,190,192,196,197,206,213,216,221,223,224,232,235,238,244,249,259,265,266,274,279,282,286,292,294,296,298,300,304,308,314,317,319,323,325,331,333,334,341,344,348,350,358,370,377,382,386,392,396,399,404,407,411,413,414,418,419,420,424,426,428,431,434,436,438,440,446,447,448,453,456,459,466,470,472,478,481,486,494,497,500,506,509,512,515,525,536,539,541,547,557,563,564,565,567,576,578,582,584,588,598,603,611,617,623,628,635,643,647,657,667,677,687,697,707,717,727,737,741,743,744,747,749,753,757,761,765,769,773,777,781,785,789,793,797,801,805,809,813,817,821,825,829,833,837,838,840,847,851,855,859,862,863,864,868,871,872,873,874,875,876,877],"dwarflocs":[19,27,33,44,64,114]};

const VERSION = "1.22";
const LCG_A = 1093, LCG_C = 221587, LCG_M = 1048576;
const TOKLEN = 5;
const PIRATE = NDWARVES;
const DALTLC = LOC_NUGGET;
const INVLIMIT = 7;
const INTRANSITIVE = -1;
const GAMELIMIT = 330, NOVICELIMIT = 1000, WARNTIME = 30, FLASHTIME = 50;
const PANICTIME = 15, BATTERYLIFE = 2500;
const WORD_NOT_FOUND = -1, WORD_EMPTY = 0;
const PIT_KILL_PROB = 35;
const CARRIED = -1;
const STATE_NOTFOUND = -1, STATE_FOUND = 0, STATE_IN_CAVITY = 1;
const IS_FIXED = -1, IS_FREE = 0;
const PROMPT = "> ";
const SAVE_VERSION = 32;

// enum speechpart
const unknown = 0, intransitive = 1, transitive = 2;
// word types
const NO_WORD_TYPE = 0, MOTION = 1, OBJECT = 2, ACTION = 3, NUMERIC = 4;
// score bonus
const none = 0, splatter = 1, defeat = 2, victory = 3;
// termination
const endgame = 0, quitgame = 1, scoregame = 2;
// phase codes
const GO_TERMINATE = 0, GO_MOVE = 1, GO_TOP = 2, GO_CLEAROBJ = 3, GO_CHECKHINT = 4,
  GO_WORD2 = 5, GO_UNKNOWN = 6, GO_DWARFWAKE = 7;
// command states
const EMPTY = 0, RAW = 1, TOKENIZED = 2, GIVEN = 3, PREPROCESSED = 4, PROCESSING = 5, EXECUTED = 6;
// conditional travel / destination types
const cond_goto = 0, cond_pct = 1, cond_carry = 2, cond_with = 3, cond_not = 4;
const dest_goto = 0, dest_special = 1, dest_speak = 2;
// speak modes
const touch = "touch", look = "look", hear = "hear", study = "study", change = "change";

class GameExit extends Error {}

const locations = DATA.locations;
const objects = DATA.objects;
const arbitrary_messages = DATA.messages;
const classes = DATA.classes;
const turn_thresholds = DATA.thresholds;
const obituaries = DATA.obits;
const hints = DATA.hints;
const motions = DATA.motions;
const actions = DATA.actions;
const travel = DATA.travel.map((t) => ({
  motion: t[0], condtype: t[1], condarg1: t[2], condarg2: t[3],
  desttype: t[4], destval: t[5], nodwarves: !!t[6], stop: !!t[7],
}));
const tkey = DATA.tkey;
const dwarflocs = DATA.dwarflocs;

function isspace(ch) { return ch === " " || ch === "\t" || ch === "\n" || ch === "\v" || ch === "\f" || ch === "\r"; }

/**
 * Create one running game.
 *   io.write(text)
 *   io.readLine(prompt, kind) -> Promise<string|null>   kind: "cmd" | "file"; null = end of input
 *   io.saveGame(name, obj) -> boolean ; io.loadGame(name) -> obj|null
 * opts.seed: optional integer seed for the cave's random numbers.
 */
function createAdventure(io, opts) {
  opts = opts || {};
  const conditions = DATA.conditions.slice();
  let game = newGame();

  function newGame() {
    const g = {
      lcg_x: 0, abbnum: 5, bonus: none, chloc: LOC_MAZEEND12, chloc2: LOC_DEADEND13,
      clock1: WARNTIME, clock2: FLASHTIME, clshnt: false, closed: false, closng: false,
      lmwarn: false, novice: false, panic: false, wzdark: false, blooded: false,
      conds: 0, detail: 0, dflag: 0, dkill: 0, dtotal: 0, foobar: WORD_EMPTY, holdng: 0,
      igo: 0, iwest: 0, knfloc: 0, limit: GAMELIMIT, loc: LOC_START, newloc: LOC_START,
      numdie: 0, oldloc: 0, oldlc2: 0, oldobj: 0, saved: 0, tally: 0, thresh: 0,
      seenbigwords: false, trnluz: 0, turns: 0, zzword: "",
      locs: [], dwarves: [], objects: [], hints: [], link: [],
    };
    for (let i = 0; i < NLOCATIONS; i++) g.locs.push({ abbrev: 0, atloc: 0 });
    for (let i = 0; i <= NDWARVES; i++) g.dwarves.push({ seen: false, loc: 0, oldloc: 0 });
    for (let i = 0; i < NOBJECTS; i++) g.objects.push({ fixed: 0, prop: 0, place: 0 });
    for (let i = 0; i < NHINTS; i++) g.hints.push({ used: false, lc: 0 });
    for (let i = 0; i < NOBJECTS * 2; i++) g.link.push(0);
    return g;
  }

  // ---- macros ---------------------------------------------------------
  const cndbit = (l, n) => (conditions[l] & (1 << n)) !== 0;
  const toting = (o) => game.objects[o].place === CARRIED;
  const at = (o) => game.objects[o].place === game.loc || game.objects[o].fixed === game.loc;
  const here = (o) => at(o) || toting(o);
  const liquid = () => game.objects[BOTTLE].prop === WATER_BOTTLE ? WATER
    : game.objects[BOTTLE].prop === OIL_BOTTLE ? OIL : NO_OBJECT;
  const liqloc = (l) => cndbit(l, COND_FLUID) ? (cndbit(l, COND_OILY) ? OIL : WATER) : NO_OBJECT;
  const forced = (l) => cndbit(l, COND_FORCED);
  const isDarkHere = () => !cndbit(game.loc, COND_LIT) &&
    (game.objects[LAMP].prop === LAMP_DARK || !here(LAMP));
  const gstone = (o) => o === EMERALD || o === RUBY || o === AMBER || o === SAPPH;
  const forest = (l) => cndbit(l, COND_FOREST);
  const outside = (l) => cndbit(l, COND_ABOVE) || forest(l);
  const inside = (l) => !outside(l) || l === LOC_BUILDING;
  const indeep = (l) => cndbit(l, COND_DEEP);
  const mod = (n, m) => n % m;
  const destroy = (n) => move(n, LOC_NOWHERE);

  const propIsNotFound = (o) => game.objects[o].prop === STATE_NOTFOUND;
  const propIsFound = (o) => game.objects[o].prop === STATE_FOUND;
  const setFound = (o) => { game.objects[o].prop = STATE_FOUND; };
  const setNotFound = (o) => { game.objects[o].prop = STATE_NOTFOUND; };
  const propStashify = (n) => -1 - n;
  const isStashed = (o) => game.objects[o].prop < STATE_NOTFOUND;
  const stashify = (o, pval) => { game.objects[o].prop = propStashify(pval); };
  const stateEquals = (o, p) => game.objects[o].prop === p || game.objects[o].prop === propStashify(p);

  function bug(what) { throw new Error("Open Adventure internal error: " + what); }

  // ---- random numbers -------------------------------------------------
  function nextLcg() {
    const old = game.lcg_x;
    game.lcg_x = (LCG_A * game.lcg_x + LCG_C) % LCG_M;
    return old;
  }
  function randrange(range) { return Math.trunc(range * nextLcg() / LCG_M); }
  const pct = (n) => randrange(100) < n;
  function setSeed(seedval) {
    game.lcg_x = seedval % LCG_M;
    if (game.lcg_x < 0) game.lcg_x = LCG_M + game.lcg_x;
    let z = "";
    for (let i = 0; i < 5; i++) z += String.fromCharCode(65 + randrange(26));
    game.zzword = z[0] + "'" + z.slice(2);
  }

  // ---- output ---------------------------------------------------------
  const out = (s) => io.write(s);

  function vspeak(msg, blank, args) {
    if (msg == null || msg.length === 0) return;
    if (blank) out("\n");
    let r = "", ai = 0, pluralize = false;
    const ins = inside(game.loc);
    for (let i = 0; i < msg.length; i++) {
      const c = msg[i];
      if (c !== "%") {
        if (msg.startsWith("floor", i) && (i + 5 >= msg.length || msg[i + 5] === " " || msg[i + 5] === ".") && !ins) {
          r += "ground";
          i += 4;
        } else {
          r += c;
        }
      } else {
        i++;
        const s = msg[i];
        if (s === "d") {
          const a = args[ai++] | 0;
          r += String(a);
          pluralize = a !== 1;
        } else if (s === "s") {
          r += String(args[ai++]);
        } else if (s === "S") {
          if (pluralize) r += "s";
        } else if (s === "V") {
          r += VERSION;
        }
      }
    }
    out(r + "\n");
  }
  const speak = (msg, ...args) => vspeak(msg, true, args);
  const rspeak = (i, ...args) => vspeak(arbitrary_messages[i], true, args);
  function sspeak(msg, ...args) {
    let ai = 0;
    const text = arbitrary_messages[msg].replace(/%[sd]/g, (m) => (m === "%d" ? String(args[ai++] | 0) : String(args[ai++])));
    out("\n" + text + "\n");
  }
  function pspeak(msg, mode, blank, skip, ...args) {
    const o = objects[msg];
    let s;
    switch (mode) {
      case touch: s = o.inventory; break;
      case look: s = o.desc[skip]; break;
      case hear: s = o.sounds[skip]; break;
      case study: s = o.texts[skip]; break;
      case change: s = o.changes[skip]; break;
    }
    vspeak(s, blank, args);
  }

  // ---- input ----------------------------------------------------------
  async function getInput() {
    out("\n");
    let input;
    for (;;) {
      input = await io.readLine(PROMPT, "cmd");
      if (input === null) return null;
      if (input[0] === "#") continue;
      break;
    }
    const nl = input.indexOf("\n");
    if (nl >= 0) input = input.slice(0, nl);
    if (io.echo) io.echo(PROMPT, input);
    return input;
  }

  function firstWord(s) {
    const m = s.match(/\S+/);
    return m ? m[0].toLowerCase() : "";
  }

  async function silentYesOrNo() {
    for (;;) {
      const reply = await getInput();
      if (reply === null) throw new GameExit();
      if (reply.length === 0) { rspeak(PLEASE_ANSWER); continue; }
      const w = firstWord(reply);
      if (w[0] === "y") return true;
      if (w[0] === "n") return false;
      rspeak(PLEASE_ANSWER);
    }
  }

  async function yesOrNo(question, yesResponse, noResponse) {
    for (;;) {
      speak(question);
      const reply = await getInput();
      if (reply === null) throw new GameExit();
      if (reply.length === 0) { rspeak(PLEASE_ANSWER); continue; }
      const w = firstWord(reply);
      if (w[0] === "y") { speak(yesResponse); return true; }
      if (w[0] === "n") { speak(noResponse); return false; }
      rspeak(PLEASE_ANSWER);
    }
  }

  // ---- vocabulary -----------------------------------------------------
  function sameWord(word, w) {
    return word.slice(0, TOKLEN).toLowerCase() === w.slice(0, TOKLEN).toLowerCase();
  }
  function lookup(table, word, getWords) {
    for (let i = 0; i < table.length; i++) {
      const ws = getWords(table[i]);
      for (let j = 0; j < ws.length; j++) if (sameWord(word, ws[j])) return i;
    }
    return WORD_NOT_FOUND;
  }
  function isValidInt(s) {
    if (s[0] === "-") s = s.slice(1);
    return s.length > 0 && /^[0-9]+$/.test(s);
  }
  function vocabMetadata(word) {
    if (word === "") return { id: WORD_EMPTY, type: NO_WORD_TYPE };
    let n = lookup(motions, word, (m) => m.w);
    if (n !== WORD_NOT_FOUND) return { id: n, type: MOTION };
    n = lookup(objects, word, (o) => o.words);
    if (n !== WORD_NOT_FOUND) return { id: n, type: OBJECT };
    n = lookup(actions, word, (a) => a.w);
    if (n !== WORD_NOT_FOUND && n !== PART) return { id: n, type: ACTION };
    if (word.toLowerCase() === game.zzword.toLowerCase()) return { id: PART, type: ACTION };
    if (isValidInt(word)) return { id: WORD_EMPTY, type: NUMERIC };
    return { id: WORD_NOT_FOUND, type: NO_WORD_TYPE };
  }
  function tokenize(raw, cmd) {
    const toks = raw.match(/\S+/g) || [];
    cmd.word[0].raw = toks[0] || "";
    cmd.word[1].raw = toks[1] || "";
    for (let k = 0; k < 2; k++) {
      const m = vocabMetadata(cmd.word[k].raw);
      cmd.word[k].id = m.id;
      cmd.word[k].type = m.type;
    }
    cmd.state = TOKENIZED;
  }
  const wordCount = (s) => (s.match(/[^ \t]+/g) || []).length;

  async function getCommandInput(command) {
    let input;
    for (;;) {
      input = await getInput();
      if (input === null) return false;
      if (wordCount(input) > 2) { rspeak(TWO_WORDS); continue; }
      if (input !== "") break;
    }
    tokenize(input, command);
    command.state = GIVEN;
    return true;
  }

  const newWord = () => ({ raw: "", id: WORD_EMPTY, type: NO_WORD_TYPE });
  const newCommand = () => ({ part: unknown, word: [newWord(), newWord()], verb: ACT_NULL, obj: NO_OBJECT, state: EMPTY });
  const cloneCommand = (c) => ({ part: c.part, word: [Object.assign({}, c.word[0]), Object.assign({}, c.word[1])], verb: c.verb, obj: c.obj, state: c.state });
  function clearCommand(cmd) {
    cmd.verb = ACT_NULL;
    cmd.part = unknown;
    game.oldobj = cmd.obj;
    cmd.obj = NO_OBJECT;
    cmd.state = EMPTY;
  }

  // ---- object lists ---------------------------------------------------
  function juggle(object) {
    const i = game.objects[object].place, j = game.objects[object].fixed;
    move(object, i);
    move(object + NOBJECTS, j);
  }
  function move(object, where) {
    const from = object >= NOBJECTS ? game.objects[object - NOBJECTS].fixed : game.objects[object].place;
    if (from !== LOC_NOWHERE && from !== CARRIED) carry(object, from);
    drop(object, where);
  }
  function put(object, where, pval) {
    move(object, where);
    stashify(object, pval);
  }
  function carry(object, where) {
    if (object < NOBJECTS) {
      if (game.objects[object].place === CARRIED) return;
      game.objects[object].place = CARRIED;
      if (object !== BIRD) ++game.holdng;
    }
    if (game.locs[where].atloc === object) {
      game.locs[where].atloc = game.link[object];
      return;
    }
    let temp = game.locs[where].atloc;
    while (game.link[temp] !== object) temp = game.link[temp];
    game.link[temp] = game.link[object];
  }
  function drop(object, where) {
    if (object >= NOBJECTS) {
      game.objects[object - NOBJECTS].fixed = where;
    } else {
      if (game.objects[object].place === CARRIED && object !== BIRD) --game.holdng;
      game.objects[object].place = where;
    }
    if (where === LOC_NOWHERE || where === CARRIED) return;
    game.link[object] = game.locs[where].atloc;
    game.locs[where].atloc = object;
  }
  function atdwrf(where) {
    let at_ = 0;
    if (game.dflag < 2) return at_;
    at_ = -1;
    for (let i = 1; i <= NDWARVES - 1; i++) {
      if (game.dwarves[i].loc === where) return i;
      if (game.dwarves[i].loc !== 0) at_ = 0;
    }
    return at_;
  }
  function stateChange(obj, state) {
    game.objects[obj].prop = state;
    pspeak(obj, change, true, state);
  }

  // ---- scoring and the end --------------------------------------------
  let mxscor = 0;
  function score(mode) {
    let s = 0;
    mxscor = 0;
    for (let i = 1; i < NOBJECTS; i++) {
      if (!objects[i].treasure) continue;
      if (objects[i].inventory != null) {
        let k = 12;
        if (i === CHEST) k = 14;
        if (i > CHEST) k = 16;
        if (!isStashed(i) && !propIsNotFound(i)) s += 2;
        if (game.objects[i].place === LOC_BUILDING && propIsFound(i)) s += k - 2;
        mxscor += k;
      }
    }
    s += (NDEATHS - game.numdie) * 10;
    mxscor += NDEATHS * 10;
    if (mode === endgame) s += 4;
    mxscor += 4;
    if (game.dflag !== 0) s += 25;
    mxscor += 25;
    if (game.closng) s += 25;
    mxscor += 25;
    if (game.closed) {
      if (game.bonus === none) s += 10;
      if (game.bonus === splatter) s += 25;
      if (game.bonus === defeat) s += 30;
      if (game.bonus === victory) s += 45;
    }
    mxscor += 45;
    if (game.objects[MAGAZINE].place === LOC_WITTSEND) s += 1;
    mxscor += 1;
    s += 2;
    mxscor += 2;
    for (let i = 0; i < NHINTS; i++) if (game.hints[i].used) s -= hints[i].pen;
    if (game.novice) s -= 5;
    if (game.clshnt) s -= 10;
    s = s - game.trnluz - game.saved;
    if (mode === scoregame) rspeak(GARNERED_POINTS, s, mxscor, game.turns, game.turns);
    return s;
  }
  function terminate(mode) {
    const points = score(mode);
    if (points + game.trnluz + 1 >= mxscor && game.trnluz !== 0) rspeak(TOOK_LONG);
    if (points + game.saved + 1 >= mxscor && game.saved !== 0) rspeak(WITHOUT_SUSPENDS);
    rspeak(TOTAL_SCORE, points, mxscor, game.turns, game.turns);
    for (let i = 1; i < NCLASSES; i++) {
      if (classes[i].t >= points) {
        speak(classes[i].m);
        if (i < NCLASSES - 1) {
          const nxt = classes[i].t + 1 - points;
          rspeak(NEXT_HIGHER, nxt, nxt);
        } else {
          rspeak(NO_HIGHER);
        }
        throw new GameExit();
      }
    }
    rspeak(OFF_SCALE);
    throw new GameExit();
  }

  // ---- save / resume --------------------------------------------------
  function isValid(g) {
    if (!g || typeof g !== "object") return false;
    try {
      if (g.abbnum === 0) return false;
      if (g.lcg_x >= LCG_M) return false;
      if (g.chloc < -1 || g.chloc >= NLOCATIONS || g.chloc2 < -1 || g.chloc2 >= NLOCATIONS ||
          g.loc < 0 || g.loc >= NLOCATIONS || g.newloc < 0 || g.newloc >= NLOCATIONS ||
          g.oldloc < 0 || g.oldloc >= NLOCATIONS || g.oldlc2 < 0 || g.oldlc2 >= NLOCATIONS) return false;
      if (g.dwarves.length !== NDWARVES + 1 || g.objects.length !== NOBJECTS ||
          g.locs.length !== NLOCATIONS || g.link.length !== NOBJECTS * 2 || g.hints.length !== NHINTS) return false;
      for (let i = 0; i <= NDWARVES; i++) {
        if (g.dwarves[i].loc < -1 || g.dwarves[i].loc >= NLOCATIONS ||
            g.dwarves[i].oldloc < -1 || g.dwarves[i].oldloc >= NLOCATIONS) return false;
      }
      for (let i = 0; i < NOBJECTS; i++) {
        if (g.objects[i].place < -1 || g.objects[i].place >= NLOCATIONS ||
            g.objects[i].fixed < -1 || g.objects[i].fixed >= NLOCATIONS) return false;
      }
      if (g.dtotal < 0 || g.dtotal > NDWARVES || g.dkill < 0 || g.dkill > NDWARVES) return false;
      if (g.numdie >= NDEATHS) return false;
      let tally = 0;
      for (let t = 1; t < NOBJECTS; t++) if (objects[t].treasure && g.objects[t].prop === STATE_NOTFOUND) tally++;
      if (tally !== g.tally) return false;
      for (let o = 0; o < NOBJECTS; o++) {
        const v = g.objects[o].prop;
        if (v < -MAX_STATE - 1 || v > MAX_STATE) return false;
      }
      for (let l = LOC_NOWHERE; l < NLOCATIONS; l++) {
        if (g.locs[l].atloc < NO_OBJECT || g.locs[l].atloc >= NOBJECTS * 2) return false;
      }
      for (let o = 0; o < NOBJECTS * 2; o++) {
        if (g.link[o] < NO_OBJECT || g.link[o] >= NOBJECTS * 2) return false;
      }
    } catch (e) {
      return false;
    }
    return true;
  }
  function savefile() {
    return { magic: "open-adventure", version: SAVE_VERSION, game: JSON.parse(JSON.stringify(game)) };
  }
  function restore(save) {
    if (!save || save.magic !== "open-adventure") {
      rspeak(BAD_SAVE);
    } else if (save.version !== SAVE_VERSION) {
      rspeak(VERSION_SKEW, Math.trunc(save.version / 10), save.version % 10,
        Math.trunc(SAVE_VERSION / 10), SAVE_VERSION % 10);
    } else if (!isValid(save.game)) {
      rspeak(SAVE_TAMPERING);
      throw new GameExit();
    } else {
      game = save.game;
    }
    return GO_TOP;
  }
  async function readName() {
    const line = await io.readLine("\nFile name: ", "file");
    return line;
  }
  async function suspend() {
    rspeak(SUSPEND_WARNING);
    if (!(await yesOrNo(arbitrary_messages[THIS_ACCEPTABLE], arbitrary_messages[OK_MAN], arbitrary_messages[OK_MAN]))) {
      return GO_CLEAROBJ;
    }
    game.saved = game.saved + 5;
    for (;;) {
      let name = await readName();
      if (name === null) return GO_TOP;
      name = name.trim();
      if (name.length === 0) return GO_TOP;
      if (io.saveGame(name, savefile())) break;
      out("Can't open file " + name + ", try again.\n");
    }
    rspeak(RESUME_HELP);
    throw new GameExit();
  }
  async function resume() {
    if (game.loc !== LOC_START || game.locs[LOC_START].abbrev !== 1) {
      rspeak(RESUME_ABANDON);
      if (!(await yesOrNo(arbitrary_messages[THIS_ACCEPTABLE], arbitrary_messages[OK_MAN], arbitrary_messages[OK_MAN]))) {
        return GO_CLEAROBJ;
      }
    }
    let save = null;
    while (save === null) {
      let name = await readName();
      if (name === null) return GO_TOP;
      name = name.trim();
      if (name.length === 0) return GO_TOP;
      save = io.loadGame(name);
      if (save === null) out("Can't open file " + name + ", try again.\n");
    }
    return restore(save);
  }

  // ---- initialisation -------------------------------------------------
  function initialise(seedval) {
    setSeed(seedval);
    for (let i = 1; i <= NDWARVES; i++) game.dwarves[i].loc = dwarflocs[i - 1];
    for (let i = 1; i < NOBJECTS; i++) game.objects[i].place = LOC_NOWHERE;
    for (let i = 1; i < NLOCATIONS; i++) {
      if (!(locations[i].big == null || tkey[i] === 0)) {
        const k = tkey[i];
        if (travel[k].motion === HERE) conditions[i] |= 1 << COND_FORCED;
      }
    }
    for (let i = NOBJECTS - 1; i >= 1; i--) {
      if (objects[i].fixd > 0) {
        drop(i + NOBJECTS, objects[i].fixd);
        drop(i, objects[i].plac);
      }
    }
    for (let k = NOBJECTS - 1; k >= 1; --k) {
      game.objects[k].fixed = objects[k].fixd;
      if (objects[k].plac !== 0 && objects[k].fixd <= 0) drop(k, objects[k].plac);
    }
    for (let o = 1; o < NOBJECTS; o++) {
      if (objects[o].treasure) {
        ++game.tally;
        if (objects[o].inventory != null) setNotFound(o);
      } else {
        setFound(o);
      }
    }
    game.conds = 1 << COND_HBASE;
    return seedval;
  }

  // ---- hints ----------------------------------------------------------
  async function checkhints() {
    if (conditions[game.loc] >= game.conds) {
      for (let hint = 0; hint < NHINTS; hint++) {
        if (game.hints[hint].used) continue;
        if (!cndbit(game.loc, hint + 1 + COND_HBASE)) game.hints[hint].lc = -1;
        ++game.hints[hint].lc;
        if (game.hints[hint].lc >= hints[hint].turns) {
          let brk = false;
          switch (hint) {
            case 0:
              if (game.objects[GRATE].prop === GRATE_CLOSED && !here(KEYS)) { brk = true; break; }
              game.hints[hint].lc = 0;
              return;
            case 1:
              if (game.objects[BIRD].place === game.loc && toting(ROD) && game.oldobj === BIRD) { brk = true; break; }
              return;
            case 2:
              if (here(SNAKE) && !here(BIRD)) { brk = true; break; }
              game.hints[hint].lc = 0;
              return;
            case 3:
              if (game.locs[game.loc].atloc === NO_OBJECT && game.locs[game.oldloc].atloc === NO_OBJECT &&
                  game.locs[game.oldlc2].atloc === NO_OBJECT && game.holdng > 1) { brk = true; break; }
              game.hints[hint].lc = 0;
              return;
            case 4:
              if (!propIsNotFound(EMERALD) && propIsNotFound(PYRAMID)) { brk = true; break; }
              game.hints[hint].lc = 0;
              return;
            case 5:
              brk = true;
              break;
            case 6:
              if (game.dflag === 0) { brk = true; break; }
              game.hints[hint].lc = 0;
              return;
            case 7:
              if (game.locs[game.loc].atloc === NO_OBJECT && game.locs[game.oldloc].atloc === NO_OBJECT &&
                  game.locs[game.oldlc2].atloc === NO_OBJECT) { brk = true; break; }
              return;
            case 8: {
              const i = atdwrf(game.loc);
              if (i < 0) { game.hints[hint].lc = 0; return; }
              if (here(OGRE) && i === 0) { brk = true; break; }
              return;
            }
            case 9:
              if (game.tally === 1 && (isStashed(JADE) || propIsNotFound(JADE))) { brk = true; break; }
              game.hints[hint].lc = 0;
              return;
            default:
              bug("HINT_NUMBER_EXCEEDS_GOTO_LIST");
          }
          void brk;
          game.hints[hint].lc = 0;
          if (!(await yesOrNo(hints[hint].q, arbitrary_messages[NO_MESSAGE], arbitrary_messages[OK_MAN]))) return;
          rspeak(HINT_COST, hints[hint].pen, hints[hint].pen);
          game.hints[hint].used = await yesOrNo(arbitrary_messages[WANT_HINT], hints[hint].h, arbitrary_messages[OK_MAN]);
          if (game.hints[hint].used && game.limit > WARNTIME) game.limit += WARNTIME * hints[hint].pen;
        }
      }
    }
  }

  // ---- dwarves and the pirate -----------------------------------------
  function spottedByPirate(i) {
    if (i !== PIRATE) return false;
    if (game.loc === game.chloc || !propIsNotFound(CHEST)) return true;
    let snarfed = 0, movechest = false, robplayer = false;
    for (let t = 1; t < NOBJECTS; t++) {
      if (!objects[t].treasure) continue;
      if (t === PYRAMID && (game.loc === objects[PYRAMID].plac || game.loc === objects[EMERALD].plac)) continue;
      if (toting(t) || here(t)) ++snarfed;
      if (toting(t)) { movechest = true; robplayer = true; }
    }
    if (game.tally === 1 && snarfed === 0 && game.objects[CHEST].place === LOC_NOWHERE &&
        here(LAMP) && game.objects[LAMP].prop === LAMP_BRIGHT) {
      rspeak(PIRATE_SPOTTED);
      movechest = true;
    }
    if (movechest) {
      move(CHEST, game.chloc);
      move(MESSAG, game.chloc2);
      game.dwarves[PIRATE].loc = game.chloc;
      game.dwarves[PIRATE].oldloc = game.chloc;
      game.dwarves[PIRATE].seen = false;
    } else if (game.dwarves[PIRATE].oldloc !== game.dwarves[PIRATE].loc && pct(20)) {
      rspeak(PIRATE_RUSTLES);
    }
    if (robplayer) {
      rspeak(PIRATE_POUNCES);
      for (let t = 1; t < NOBJECTS; t++) {
        if (!objects[t].treasure) continue;
        if (!(t === PYRAMID && (game.loc === objects[PYRAMID].plac || game.loc === objects[EMERALD].plac))) {
          if (at(t) && game.objects[t].fixed === IS_FREE) carry(t, game.loc);
          if (toting(t)) drop(t, game.chloc);
        }
      }
    }
    return true;
  }

  function dwarfmove() {
    let kk, stick, attack;
    const tk = new Array(22).fill(0);
    if (game.loc === LOC_NOWHERE || forced(game.loc) || cndbit(game.newloc, COND_NOARRR)) return true;
    if (game.dflag === 0) {
      if (indeep(game.loc)) game.dflag = 1;
      return true;
    }
    if (game.dflag === 1) {
      if (!indeep(game.loc) || (pct(95) && (!cndbit(game.loc, COND_NOBACK) || pct(85)))) return true;
      game.dflag = 2;
      for (let i = 1; i <= 2; i++) {
        const j = 1 + randrange(NDWARVES - 1);
        if (pct(50)) game.dwarves[j].loc = 0;
      }
      for (let i = 1; i <= NDWARVES - 1; i++) {
        if (game.dwarves[i].loc === game.loc) game.dwarves[i].loc = DALTLC;
        game.dwarves[i].oldloc = game.dwarves[i].loc;
      }
      rspeak(DWARF_RAN);
      drop(AXE, game.loc);
      return true;
    }
    game.dtotal = 0;
    attack = 0;
    stick = 0;
    for (let i = 1; i <= NDWARVES; i++) {
      if (game.dwarves[i].loc === 0) continue;
      let j = 1;
      kk = tkey[game.dwarves[i].loc];
      if (kk !== 0) {
        do {
          const desttype = travel[kk].desttype;
          game.newloc = travel[kk].destval;
          if (desttype !== dest_goto) continue;
          else if (!indeep(game.newloc)) continue;
          else if (game.newloc === game.dwarves[i].oldloc) continue;
          else if (j > 1 && game.newloc === tk[j - 1]) continue;
          else if (j >= 20) continue;
          else if (game.newloc === game.dwarves[i].loc) continue;
          else if (forced(game.newloc)) continue;
          else if (i === PIRATE && cndbit(game.newloc, COND_NOARRR)) continue;
          else if (travel[kk].nodwarves) continue;
          tk[j++] = game.newloc;
        } while (!travel[kk++].stop);
      }
      tk[j] = game.dwarves[i].oldloc;
      if (j >= 2) --j;
      j = 1 + randrange(j);
      game.dwarves[i].oldloc = game.dwarves[i].loc;
      game.dwarves[i].loc = tk[j];
      game.dwarves[i].seen = (game.dwarves[i].seen && indeep(game.loc)) ||
        (game.dwarves[i].loc === game.loc || game.dwarves[i].oldloc === game.loc);
      if (!game.dwarves[i].seen) continue;
      game.dwarves[i].loc = game.loc;
      if (spottedByPirate(i)) continue;
      ++game.dtotal;
      if (game.dwarves[i].oldloc === game.dwarves[i].loc) {
        ++attack;
        if (game.knfloc >= LOC_NOWHERE) game.knfloc = game.loc;
        if (randrange(1000) < 95 * (game.dflag - 2)) ++stick;
      }
    }
    if (game.dtotal === 0) return true;
    rspeak(game.dtotal === 1 ? DWARF_SINGLE : DWARF_PACK, game.dtotal);
    if (attack === 0) return true;
    if (game.dflag === 2) game.dflag = 3;
    if (attack > 1) {
      rspeak(THROWN_KNIVES, attack);
      rspeak(stick > 1 ? MULTIPLE_HITS : (stick === 1 ? ONE_HIT : NONE_HIT), stick);
    } else {
      rspeak(KNIFE_THROWN);
      rspeak(stick ? GETS_YOU : MISSES_YOU);
    }
    if (stick === 0) return true;
    game.oldlc2 = game.loc;
    return false;
  }

  async function croak() {
    const query = obituaries[game.numdie].q;
    const yesResponse = obituaries[game.numdie].y;
    ++game.numdie;
    if (game.closng) {
      rspeak(DEATH_CLOSING);
      terminate(endgame);
    } else if (!(await yesOrNo(query, yesResponse, arbitrary_messages[OK_MAN])) || game.numdie === NDEATHS) {
      terminate(endgame);
    } else {
      game.objects[WATER].place = game.objects[OIL].place = LOC_NOWHERE;
      if (toting(LAMP)) game.objects[LAMP].prop = LAMP_DARK;
      for (let j = 1; j < NOBJECTS; j++) {
        const i = NOBJECTS - j;
        if (toting(i)) drop(i, i === LAMP ? LOC_START : game.oldlc2);
      }
      game.oldloc = game.loc = game.newloc = LOC_BUILDING;
    }
  }

  function describeLocation() {
    let msg = locations[game.loc].small;
    if (mod(game.locs[game.loc].abbrev, game.abbnum) === 0 || msg == null) msg = locations[game.loc].big;
    if (!forced(game.loc) && isDarkHere()) msg = arbitrary_messages[PITCH_DARK];
    if (toting(BEAR)) rspeak(TAME_BEAR);
    speak(msg);
    if (game.loc === LOC_Y2 && pct(25) && !game.closng) rspeak(SAYS_PLUGH);
  }

  function traveleq(a, b) {
    return travel[a].condtype === travel[b].condtype && travel[a].condarg1 === travel[b].condarg1 &&
      travel[a].condarg2 === travel[b].condarg2 && travel[a].desttype === travel[b].desttype &&
      travel[a].destval === travel[b].destval;
  }

  async function playermove(motion) {
    let travelEntry = tkey[game.loc];
    game.newloc = game.loc;
    if (travelEntry === 0) bug("LOCATION_HAS_NO_TRAVEL_ENTRIES");
    if (motion === NUL) {
      return;
    } else if (motion === BACK) {
      motion = game.oldloc;
      if (forced(motion)) motion = game.oldlc2;
      game.oldlc2 = game.oldloc;
      game.oldloc = game.loc;
      if (cndbit(game.loc, COND_NOBACK)) { rspeak(TWIST_TURN); return; }
      if (motion === game.loc) { rspeak(FORGOT_PATH); return; }
      let teTmp = 0;
      for (;;) {
        const desttype = travel[travelEntry].desttype;
        const scratchloc = travel[travelEntry].destval;
        if (desttype !== dest_goto || scratchloc !== motion) {
          if (desttype === dest_goto) {
            if (forced(scratchloc) && travel[tkey[scratchloc]].destval === motion) teTmp = travelEntry;
          }
          if (!travel[travelEntry].stop) { ++travelEntry; continue; }
          travelEntry = teTmp;
          if (travelEntry === 0) { rspeak(NOT_CONNECTED); return; }
        }
        motion = travel[travelEntry].motion;
        travelEntry = tkey[game.loc];
        break;
      }
    } else if (motion === LOOK) {
      if (game.detail < 3) rspeak(NO_MORE_DETAIL);
      ++game.detail;
      game.wzdark = false;
      game.locs[game.loc].abbrev = 0;
      return;
    } else if (motion === CAVE) {
      rspeak((outside(game.loc) && game.loc !== LOC_GRATE) ? FOLLOW_STREAM : NEED_DETAIL);
      return;
    } else {
      game.oldlc2 = game.oldloc;
      game.oldloc = game.loc;
    }

    for (;;) {
      if (travel[travelEntry].motion === HERE || travel[travelEntry].motion === motion) break;
      if (travel[travelEntry].stop) {
        switch (motion) {
          case EAST: case WEST: case SOUTH: case NORTH: case NE: case NW: case SW: case SE: case UP: case DOWN:
            rspeak(BAD_DIRECTION); break;
          case FORWARD: case LEFT: case RIGHT:
            rspeak(UNSURE_FACING); break;
          case OUTSIDE: case INSIDE:
            rspeak(NO_INOUT_HERE); break;
          case XYZZY: case PLUGH:
            rspeak(NOTHING_HAPPENS); break;
          case CRAWL:
            rspeak(WHICH_WAY); break;
          default:
            rspeak(CANT_APPLY);
        }
        return;
      }
      ++travelEntry;
    }

    L12:
    for (;;) {
      for (;;) {
        const condtype = travel[travelEntry].condtype;
        const condarg1 = travel[travelEntry].condarg1;
        const condarg2 = travel[travelEntry].condarg2;
        if (condtype < cond_not) {
          if (condtype === cond_goto || condtype === cond_pct) {
            if (condarg1 === 0 || pct(condarg1)) break;
          } else if (toting(condarg1) || (condtype === cond_with && at(condarg1))) {
            break;
          }
        } else if (game.objects[condarg1].prop !== condarg2) {
          break;
        }
        let teTmp = travelEntry;
        do {
          if (travel[teTmp].stop) bug("CONDITIONAL_TRAVEL_ENTRY_WITH_NO_ALTERATION");
          ++teTmp;
        } while (traveleq(travelEntry, teTmp));
        travelEntry = teTmp;
      }

      const desttype = travel[travelEntry].desttype;
      game.newloc = travel[travelEntry].destval;
      if (desttype === dest_goto) return;
      if (desttype === dest_speak) {
        rspeak(game.newloc);
        game.newloc = game.loc;
        return;
      }
      switch (game.newloc) {
        case 1:
          game.newloc = (game.loc === LOC_PLOVER) ? LOC_ALCOVE : LOC_PLOVER;
          if (game.holdng > 1 || (game.holdng === 1 && !toting(EMERALD))) {
            game.newloc = game.loc;
            rspeak(MUST_DROP);
          }
          return;
        case 2: {
          drop(EMERALD, game.loc);
          let teTmp = travelEntry;
          do {
            if (travel[teTmp].stop) bug("CONDITIONAL_TRAVEL_ENTRY_WITH_NO_ALTERATION");
            ++teTmp;
          } while (traveleq(travelEntry, teTmp));
          travelEntry = teTmp;
          continue L12;
        }
        case 3:
          if (game.objects[TROLL].prop === TROLL_PAIDONCE) {
            pspeak(TROLL, look, true, TROLL_PAIDONCE);
            game.objects[TROLL].prop = TROLL_UNPAID;
            destroy(TROLL2);
            move(TROLL2 + NOBJECTS, IS_FREE);
            move(TROLL, objects[TROLL].plac);
            move(TROLL + NOBJECTS, objects[TROLL].fixd);
            juggle(CHASM);
            game.newloc = game.loc;
            return;
          } else {
            game.newloc = objects[TROLL].plac + objects[TROLL].fixd - game.loc;
            if (game.objects[TROLL].prop === TROLL_UNPAID) game.objects[TROLL].prop = TROLL_PAIDONCE;
            if (!toting(BEAR)) return;
            stateChange(CHASM, BRIDGE_WRECKED);
            game.objects[TROLL].prop = TROLL_GONE;
            drop(BEAR, game.newloc);
            game.objects[BEAR].fixed = IS_FIXED;
            game.objects[BEAR].prop = BEAR_DEAD;
            game.oldlc2 = game.newloc;
            await croak();
            return;
          }
        default:
          bug("SPECIAL_TRAVEL_500_GT_L_GT_300_EXCEEDS_GOTO_LIST");
      }
    }
  }

  function lampcheck() {
    if (game.objects[LAMP].prop === LAMP_BRIGHT) --game.limit;
    if (game.limit <= WARNTIME) {
      if (here(BATTERY) && game.objects[BATTERY].prop === FRESH_BATTERIES && here(LAMP)) {
        rspeak(REPLACE_BATTERIES);
        game.objects[BATTERY].prop = DEAD_BATTERIES;
        game.limit += BATTERYLIFE;
        game.lmwarn = false;
      } else if (!game.lmwarn && here(LAMP)) {
        game.lmwarn = true;
        if (game.objects[BATTERY].prop === DEAD_BATTERIES) rspeak(MISSING_BATTERIES);
        else if (game.objects[BATTERY].place === LOC_NOWHERE) rspeak(LAMP_DIM);
        else rspeak(GET_BATTERIES);
      }
    }
    if (game.limit === 0) {
      game.limit = -1;
      game.objects[LAMP].prop = LAMP_DARK;
      if (here(LAMP)) rspeak(LAMP_OUT);
    }
  }

  function closecheck() {
    for (let i = 0; i < NTHRESHOLDS; ++i) {
      if (game.turns === turn_thresholds[i].t + 1) {
        game.trnluz += turn_thresholds[i].loss;
        speak(turn_thresholds[i].m);
      }
    }
    if (game.tally === 0 && indeep(game.loc) && game.loc !== LOC_Y2) --game.clock1;
    if (game.clock1 === 0) {
      game.objects[GRATE].prop = GRATE_CLOSED;
      game.objects[FISSURE].prop = UNBRIDGED;
      for (let i = 1; i <= NDWARVES; i++) {
        game.dwarves[i].seen = false;
        game.dwarves[i].loc = LOC_NOWHERE;
      }
      destroy(TROLL);
      move(TROLL + NOBJECTS, IS_FREE);
      move(TROLL2, objects[TROLL].plac);
      move(TROLL2 + NOBJECTS, objects[TROLL].fixd);
      juggle(CHASM);
      if (game.objects[BEAR].prop !== BEAR_DEAD) destroy(BEAR);
      game.objects[CHAIN].prop = CHAIN_HEAP;
      game.objects[CHAIN].fixed = IS_FREE;
      game.objects[AXE].prop = AXE_HERE;
      game.objects[AXE].fixed = IS_FREE;
      rspeak(CAVE_CLOSING);
      game.clock1 = -1;
      game.closng = true;
      return game.closed;
    } else if (game.clock1 < 0) {
      --game.clock2;
    }
    if (game.clock2 === 0) {
      put(BOTTLE, LOC_NE, EMPTY_BOTTLE);
      put(PLANT, LOC_NE, PLANT_THIRSTY);
      put(OYSTER, LOC_NE, STATE_FOUND);
      put(LAMP, LOC_NE, LAMP_DARK);
      put(ROD, LOC_NE, STATE_FOUND);
      put(DWARF, LOC_NE, STATE_FOUND);
      game.loc = LOC_NE;
      game.oldloc = LOC_NE;
      game.newloc = LOC_NE;
      move(GRATE, LOC_SW);
      move(SIGN, LOC_SW);
      game.objects[SIGN].prop = ENDGAME_SIGN;
      put(SNAKE, LOC_SW, SNAKE_CHASED);
      put(BIRD, LOC_SW, BIRD_CAGED);
      put(CAGE, LOC_SW, STATE_FOUND);
      put(ROD2, LOC_SW, STATE_FOUND);
      put(PILLOW, LOC_SW, STATE_FOUND);
      put(MIRROR, LOC_NE, STATE_FOUND);
      game.objects[MIRROR].fixed = LOC_SW;
      for (let i = 1; i < NOBJECTS; i++) if (toting(i)) destroy(i);
      rspeak(CAVE_CLOSED);
      game.closed = true;
      return game.closed;
    }
    lampcheck();
    return false;
  }

  function listobjects() {
    if (!isDarkHere()) {
      ++game.locs[game.loc].abbrev;
      for (let i = game.locs[game.loc].atloc; i !== 0; i = game.link[i]) {
        let obj = i;
        if (obj >= NOBJECTS) obj = obj - NOBJECTS;
        if (obj === STEPS && toting(NUGGET)) continue;
        if (isStashed(obj) || propIsNotFound(obj)) {
          if (game.closed) continue;
          setFound(obj);
          if (obj === RUG) game.objects[RUG].prop = RUG_DRAGON;
          if (obj === CHAIN) game.objects[CHAIN].prop = CHAINING_BEAR;
          if (obj === EGGS) game.seenbigwords = true;
          --game.tally;
        }
        let kk = game.objects[obj].prop;
        if (obj === STEPS) kk = (game.loc === game.objects[STEPS].fixed) ? STEPS_UP : STEPS_DOWN;
        pspeak(obj, look, true, kk);
      }
    }
  }

  function preprocessCommand(command) {
    if (command.word[0].type === MOTION && command.word[0].id === ENTER &&
        (command.word[1].id === STREAM || command.word[1].id === WATER)) {
      if (liqloc(game.loc) === WATER) rspeak(FEET_WET);
      else rspeak(WHERE_QUERY);
      return false;
    }
    if (command.word[0].type === OBJECT) {
      if (command.word[1].type === ACTION) {
        const stage = command.word[0];
        command.word[0] = command.word[1];
        command.word[1] = stage;
      }
      if (command.word[0].id === GRATE) {
        command.word[0].type = MOTION;
        if (game.loc === LOC_START || game.loc === LOC_VALLEY || game.loc === LOC_SLIT) command.word[0].id = DEPRESSION;
        if (game.loc === LOC_COBBLE || game.loc === LOC_DEBRIS || game.loc === LOC_AWKWARD ||
            game.loc === LOC_BIRDCHAMBER || game.loc === LOC_PITTOP) command.word[0].id = ENTRANCE;
      }
      if ((command.word[0].id === WATER || command.word[0].id === OIL) &&
          (command.word[1].id === PLANT || command.word[1].id === DOOR)) {
        if (at(command.word[1].id)) {
          command.word[1] = Object.assign({}, command.word[0]);
          command.word[0].id = POUR;
          command.word[0].type = ACTION;
          command.word[0].raw = "pour";
        }
      }
      if (command.word[0].id === CAGE && command.word[1].id === BIRD && here(CAGE) && here(BIRD)) {
        command.word[0].id = CARRY;
        command.word[0].type = ACTION;
      }
    }
    if (command.word[0].type === NO_WORD_TYPE) command.word[0].type = MOTION;
    command.state = PREPROCESSED;
    return true;
  }

  async function doMove() {
    if (outside(game.newloc) && game.newloc !== 0 && game.closng) {
      rspeak(EXIT_CLOSED);
      game.newloc = game.loc;
      if (!game.panic) game.clock2 = PANICTIME;
      game.panic = true;
    }
    if (game.newloc !== game.loc && !forced(game.loc) && !cndbit(game.loc, COND_NOARRR)) {
      for (let i = 1; i <= NDWARVES - 1; i++) {
        if (game.dwarves[i].oldloc === game.newloc && game.dwarves[i].seen) {
          game.newloc = game.loc;
          rspeak(DWARF_BLOCK);
          break;
        }
      }
    }
    game.loc = game.newloc;
    if (!dwarfmove()) await croak();
    if (game.loc === LOC_NOWHERE) await croak();
    if (!forced(game.loc) && isDarkHere() && game.wzdark && pct(PIT_KILL_PROB)) {
      rspeak(PIT_FALL);
      game.oldlc2 = game.loc;
      await croak();
      return false;
    }
    return true;
  }

  const command = newCommand();   // static in the C original: persists between turns

  async function doCommand() {
    clearCommand(command);
    while (command.state !== EXECUTED) {
      describeLocation();
      if (forced(game.loc)) {
        await playermove(HERE);
        return true;
      }
      listobjects();
      clearCommand(command);
      while (command.state <= GIVEN) {
        if (game.closed) {
          if ((propIsNotFound(OYSTER) || isStashed(OYSTER)) && toting(OYSTER)) pspeak(OYSTER, look, true, 1);
          for (let i = 1; i < NOBJECTS; i++) {
            if (toting(i) && (propIsNotFound(i) || isStashed(i))) stashify(i, game.objects[i].prop);
          }
        }
        game.wzdark = isDarkHere();
        if (game.knfloc > LOC_NOWHERE && game.knfloc !== game.loc) game.knfloc = LOC_NOWHERE;
        while (command.state < PREPROCESSED) {
          await checkhints();
          if (!(await getCommandInput(command))) return false;
          game.foobar = (game.foobar > WORD_EMPTY) ? -game.foobar : WORD_EMPTY;
          ++game.turns;
          preprocessCommand(command);
        }
        if (closecheck()) return true;
        while (command.state === PREPROCESSED) {
          command.state = PROCESSING;
          if (command.word[0].id === WORD_NOT_FOUND) {
            sspeak(DONT_KNOW, command.word[0].raw);
            clearCommand(command);
            continue;
          }
          if (command.word[0].raw.toLowerCase() === "west") {
            if (++game.iwest === 10) rspeak(W_IS_WEST);
          }
          if (command.word[0].raw.toLowerCase() === "go" && command.word[1].id !== WORD_EMPTY) {
            if (++game.igo === 10) rspeak(GO_UNNEEDED);
          }
          switch (command.word[0].type) {
            case MOTION:
              await playermove(command.word[0].id);
              command.state = EXECUTED;
              continue;
            case OBJECT:
              command.part = unknown;
              command.obj = command.word[0].id;
              break;
            case ACTION:
              command.part = command.word[1].type === NUMERIC ? transitive : intransitive;
              command.verb = command.word[0].id;
              break;
            case NUMERIC:
              sspeak(DONT_KNOW, command.word[0].raw);
              clearCommand(command);
              continue;
            default:
              bug("VOCABULARY_TYPE_N_OVER_1000_NOT_BETWEEN_0_AND_3");
          }
          switch (await action(cloneCommand(command))) {
            case GO_TERMINATE:
              command.state = EXECUTED;
              break;
            case GO_MOVE:
              await playermove(NUL);
              command.state = EXECUTED;
              break;
            case GO_WORD2:
              command.word[0] = command.word[1];
              command.word[1] = newWord();
              command.state = PREPROCESSED;
              break;
            case GO_UNKNOWN: {
              const w = command.word[0].raw;
              command.word[0].raw = w.charAt(0).toUpperCase() + w.slice(1);
              sspeak(DO_WHAT, command.word[0].raw);
              command.obj = NO_OBJECT;
              command.state = GIVEN;
              break;
            }
            case GO_CHECKHINT:
              command.state = GIVEN;
              break;
            case GO_DWARFWAKE:
              rspeak(DWARVES_AWAKEN);
              terminate(endgame);
              break;
            case GO_CLEAROBJ:
              clearCommand(command);
              break;
            case GO_TOP:
              break;
            default:
              bug("ACTION_RETURNED_PHASE_CODE_BEYOND_END_OF_SWITCH");
          }
        }
      }
    }
    return true;
  }

  // ---- actions --------------------------------------------------------
  async function attack(cmd) {
    const verb = cmd.verb;
    let obj = cmd.obj;
    if (obj === INTRANSITIVE) {
      let changes = 0;
      if (atdwrf(game.loc) > 0) { obj = DWARF; ++changes; }
      if (here(SNAKE)) { obj = SNAKE; ++changes; }
      if (at(DRAGON) && game.objects[DRAGON].prop === DRAGON_BARS) { obj = DRAGON; ++changes; }
      if (at(TROLL)) { obj = TROLL; ++changes; }
      if (at(OGRE)) { obj = OGRE; ++changes; }
      if (here(BEAR) && game.objects[BEAR].prop === UNTAMED_BEAR) { obj = BEAR; ++changes; }
      if (obj === INTRANSITIVE) {
        if (here(BIRD) && verb !== THROW) { obj = BIRD; ++changes; }
        if (here(VEND) && verb !== THROW) { obj = VEND; ++changes; }
        if (here(CLAM) || here(OYSTER)) { obj = CLAM; ++changes; }
      }
      if (changes >= 2) return GO_UNKNOWN;
    }
    if (obj === BIRD) {
      if (game.closed) rspeak(UNHAPPY_BIRD);
      else { destroy(BIRD); rspeak(BIRD_DEAD); }
      return GO_CLEAROBJ;
    }
    if (obj === VEND) {
      stateChange(VEND, game.objects[VEND].prop === VEND_BLOCKS ? VEND_UNBLOCKS : VEND_BLOCKS);
      return GO_CLEAROBJ;
    }
    if (obj === BEAR) {
      switch (game.objects[BEAR].prop) {
        case UNTAMED_BEAR: rspeak(BEAR_HANDS); break;
        case SITTING_BEAR: rspeak(BEAR_CONFUSED); break;
        case CONTENTED_BEAR: rspeak(BEAR_CONFUSED); break;
        case BEAR_DEAD: rspeak(ALREADY_DEAD); break;
      }
      return GO_CLEAROBJ;
    }
    if (obj === DRAGON && game.objects[DRAGON].prop === DRAGON_BARS) {
      rspeak(BARE_HANDS_QUERY);
      if (!(await silentYesOrNo())) {
        speak(arbitrary_messages[NASTY_DRAGON]);
        return GO_MOVE;
      }
      stateChange(DRAGON, DRAGON_DEAD);
      game.objects[RUG].prop = RUG_FLOOR;
      move(DRAGON + NOBJECTS, IS_FIXED);
      move(RUG + NOBJECTS, IS_FREE);
      move(DRAGON, LOC_SECRET5);
      move(RUG, LOC_SECRET5);
      drop(BLOOD, LOC_SECRET5);
      for (let i = 1; i < NOBJECTS; i++) {
        if (game.objects[i].place === objects[DRAGON].plac || game.objects[i].place === objects[DRAGON].fixd) {
          move(i, LOC_SECRET5);
        }
      }
      game.loc = LOC_SECRET5;
      return GO_MOVE;
    }
    if (obj === OGRE) {
      rspeak(OGRE_DODGE);
      if (atdwrf(game.loc) === 0) return GO_CLEAROBJ;
      rspeak(KNIFE_THROWN);
      destroy(OGRE);
      let dwarves = 0;
      for (let i = 1; i < PIRATE; i++) {
        if (game.dwarves[i].loc === game.loc) {
          ++dwarves;
          game.dwarves[i].loc = LOC_LONGWEST;
          game.dwarves[i].seen = false;
        }
      }
      rspeak(dwarves > 1 ? OGRE_PANIC1 : OGRE_PANIC2);
      return GO_CLEAROBJ;
    }
    switch (obj) {
      case INTRANSITIVE: rspeak(NO_TARGET); break;
      case CLAM: case OYSTER: rspeak(SHELL_IMPERVIOUS); break;
      case SNAKE: rspeak(SNAKE_WARNING); break;
      case DWARF:
        if (game.closed) return GO_DWARFWAKE;
        rspeak(BARE_HANDS_QUERY);
        break;
      case DRAGON: rspeak(ALREADY_DEAD); break;
      case TROLL: rspeak(ROCKY_TROLL); break;
      default: speak(actions[verb].m);
    }
    return GO_CLEAROBJ;
  }

  function bigwords(id) {
    const foobar = Math.abs(game.foobar);
    if (foobar === WORD_EMPTY && (id === FIE || id === FOE || id === FOO || id === FUM)) {
      rspeak(NOTHING_HAPPENS);
      return GO_CLEAROBJ;
    }
    if ((foobar === WORD_EMPTY && id === FEE) || (foobar === FEE && id === FIE) ||
        (foobar === FIE && id === FOE) || (foobar === FOE && id === FOO)) {
      game.foobar = id;
      if (id !== FOO) { rspeak(OK_MAN); return GO_CLEAROBJ; }
      game.foobar = WORD_EMPTY;
      if (game.objects[EGGS].place === objects[EGGS].plac || (toting(EGGS) && game.loc === objects[EGGS].plac)) {
        rspeak(NOTHING_HAPPENS);
        return GO_CLEAROBJ;
      }
      if (game.objects[EGGS].place === LOC_NOWHERE && game.objects[TROLL].place === LOC_NOWHERE &&
          game.objects[TROLL].prop === TROLL_UNPAID) {
        game.objects[TROLL].prop = TROLL_PAIDONCE;
      }
      if (here(EGGS)) pspeak(EGGS, look, true, EGGS_VANISHED);
      else if (game.loc === objects[EGGS].plac) pspeak(EGGS, look, true, EGGS_HERE);
      else pspeak(EGGS, look, true, EGGS_DONE);
      move(EGGS, objects[EGGS].plac);
      return GO_CLEAROBJ;
    }
    if (game.seenbigwords) rspeak(START_OVER);
    else rspeak(WELL_POINTLESS);
    game.foobar = WORD_EMPTY;
    return GO_CLEAROBJ;
  }

  function blast() {
    if (propIsNotFound(ROD2) || !game.closed) {
      rspeak(REQUIRES_DYNAMITE);
    } else {
      if (here(ROD2)) { game.bonus = splatter; rspeak(SPLATTER_MESSAGE); }
      else if (game.loc === LOC_NE) { game.bonus = defeat; rspeak(DEFEAT_MESSAGE); }
      else { game.bonus = victory; rspeak(VICTORY_MESSAGE); }
      terminate(endgame);
    }
  }

  function vbreak(verb, obj) {
    switch (obj) {
      case MIRROR:
        if (game.closed) {
          stateChange(MIRROR, MIRROR_BROKEN);
          return GO_DWARFWAKE;
        }
        rspeak(TOO_FAR);
        break;
      case VASE:
        if (game.objects[VASE].prop === VASE_WHOLE) {
          if (toting(VASE)) drop(VASE, game.loc);
          stateChange(VASE, VASE_BROKEN);
          game.objects[VASE].fixed = IS_FIXED;
          break;
        }
        speak(actions[verb].m);
        break;
      default:
        speak(actions[verb].m);
    }
    return GO_CLEAROBJ;
  }

  function brief() {
    game.abbnum = 10000;
    game.detail = 3;
    rspeak(BRIEF_CONFIRM);
    return GO_CLEAROBJ;
  }

  function vcarry(verb, obj) {
    if (obj === INTRANSITIVE) {
      if (game.locs[game.loc].atloc === NO_OBJECT || game.link[game.locs[game.loc].atloc] !== 0 || atdwrf(game.loc) > 0) {
        return GO_UNKNOWN;
      }
      obj = game.locs[game.loc].atloc;
    }
    if (toting(obj)) {
      speak(actions[verb].m);
      return GO_CLEAROBJ;
    }
    if (obj === MESSAG) {
      rspeak(REMOVE_MESSAGE);
      destroy(MESSAG);
      return GO_CLEAROBJ;
    }
    if (game.objects[obj].fixed !== IS_FREE) {
      switch (obj) {
        case PLANT:
          rspeak((game.objects[PLANT].prop === PLANT_THIRSTY || isStashed(PLANT)) ? DEEP_ROOTS : YOU_JOKING);
          break;
        case BEAR:
          rspeak(game.objects[BEAR].prop === SITTING_BEAR ? BEAR_CHAINED : YOU_JOKING);
          break;
        case CHAIN:
          rspeak(game.objects[BEAR].prop !== UNTAMED_BEAR ? STILL_LOCKED : YOU_JOKING);
          break;
        case RUG:
          rspeak(game.objects[RUG].prop === RUG_HOVER ? RUG_HOVERS : YOU_JOKING);
          break;
        case URN: rspeak(URN_NOBUDGE); break;
        case CAVITY: rspeak(DOUGHNUT_HOLES); break;
        case BLOOD: rspeak(FEW_DROPS); break;
        case SIGN: rspeak(HAND_PASSTHROUGH); break;
        default: rspeak(YOU_JOKING);
      }
      return GO_CLEAROBJ;
    }
    if (obj === WATER || obj === OIL) {
      if (!here(BOTTLE) || liquid() !== obj) {
        if (!toting(BOTTLE)) { rspeak(NO_CONTAINER); return GO_CLEAROBJ; }
        if (game.objects[BOTTLE].prop === EMPTY_BOTTLE) return fill(verb, BOTTLE);
        rspeak(BOTTLE_FULL);
        return GO_CLEAROBJ;
      }
      obj = BOTTLE;
    }
    if (game.holdng >= INVLIMIT) { rspeak(CARRY_LIMIT); return GO_CLEAROBJ; }
    if (obj === BIRD && game.objects[BIRD].prop !== BIRD_CAGED && !isStashed(BIRD)) {
      if (game.objects[BIRD].prop === BIRD_FOREST_UNCAGED) {
        destroy(BIRD);
        rspeak(BIRD_CRAP);
        return GO_CLEAROBJ;
      }
      if (!toting(CAGE)) { rspeak(CANNOT_CARRY); return GO_CLEAROBJ; }
      if (toting(ROD)) { rspeak(BIRD_EVADES); return GO_CLEAROBJ; }
      game.objects[BIRD].prop = BIRD_CAGED;
    }
    if ((obj === BIRD || obj === CAGE) && stateEquals(BIRD, BIRD_CAGED)) {
      carry(BIRD + CAGE - obj, game.loc);
    }
    carry(obj, game.loc);
    if (obj === BOTTLE && liquid() !== NO_OBJECT) game.objects[liquid()].place = CARRIED;
    if (gstone(obj) && !propIsFound(obj)) {
      setFound(obj);
      game.objects[CAVITY].prop = CAVITY_EMPTY;
    }
    rspeak(OK_MAN);
    return GO_CLEAROBJ;
  }

  function chain(verb) {
    if (verb !== LOCK) {
      if (game.objects[BEAR].prop === UNTAMED_BEAR) { rspeak(BEAR_BLOCKS); return GO_CLEAROBJ; }
      if (game.objects[CHAIN].prop === CHAIN_HEAP) { rspeak(ALREADY_UNLOCKED); return GO_CLEAROBJ; }
      game.objects[CHAIN].prop = CHAIN_HEAP;
      game.objects[CHAIN].fixed = IS_FREE;
      if (game.objects[BEAR].prop !== BEAR_DEAD) game.objects[BEAR].prop = CONTENTED_BEAR;
      switch (game.objects[BEAR].prop) {
        case BEAR_DEAD: game.objects[BEAR].fixed = IS_FIXED; break;
        default: game.objects[BEAR].fixed = IS_FREE;
      }
      rspeak(CHAIN_UNLOCKED);
      return GO_CLEAROBJ;
    }
    if (game.objects[CHAIN].prop !== CHAIN_HEAP) { rspeak(ALREADY_LOCKED); return GO_CLEAROBJ; }
    if (game.loc !== objects[CHAIN].plac) { rspeak(NO_LOCKSITE); return GO_CLEAROBJ; }
    game.objects[CHAIN].prop = CHAIN_FIXED;
    if (toting(CHAIN)) drop(CHAIN, game.loc);
    game.objects[CHAIN].fixed = IS_FIXED;
    rspeak(CHAIN_LOCKED);
    return GO_CLEAROBJ;
  }

  function discard(verb, obj) {
    if (obj === ROD && !toting(ROD) && toting(ROD2)) obj = ROD2;
    if (!toting(obj)) { speak(actions[verb].m); return GO_CLEAROBJ; }
    if (gstone(obj) && at(CAVITY) && game.objects[CAVITY].prop !== CAVITY_FULL) {
      rspeak(GEM_FITS);
      game.objects[obj].prop = STATE_IN_CAVITY;
      game.objects[CAVITY].prop = CAVITY_FULL;
      if (here(RUG) && ((obj === EMERALD && game.objects[RUG].prop !== RUG_HOVER) ||
                        (obj === RUBY && game.objects[RUG].prop === RUG_HOVER))) {
        if (obj === RUBY) rspeak(RUG_SETTLES);
        else if (toting(RUG)) rspeak(RUG_WIGGLES);
        else rspeak(RUG_RISES);
        if (!toting(RUG) || obj === RUBY) {
          let k = (game.objects[RUG].prop === RUG_HOVER) ? RUG_FLOOR : RUG_HOVER;
          game.objects[RUG].prop = k;
          if (k === RUG_HOVER) k = objects[SAPPH].plac;
          move(RUG + NOBJECTS, k);
        }
      }
      drop(obj, game.loc);
      return GO_CLEAROBJ;
    }
    if (obj === COINS && here(VEND)) {
      destroy(COINS);
      drop(BATTERY, game.loc);
      pspeak(BATTERY, look, true, FRESH_BATTERIES);
      return GO_CLEAROBJ;
    }
    if (liquid() === obj) obj = BOTTLE;
    if (obj === BOTTLE && liquid() !== NO_OBJECT) game.objects[liquid()].place = LOC_NOWHERE;
    if (obj === BEAR && at(TROLL)) {
      stateChange(TROLL, TROLL_GONE);
      move(TROLL, LOC_NOWHERE);
      move(TROLL + NOBJECTS, IS_FREE);
      move(TROLL2, objects[TROLL].plac);
      move(TROLL2 + NOBJECTS, objects[TROLL].fixd);
      juggle(CHASM);
      drop(obj, game.loc);
      return GO_CLEAROBJ;
    }
    if (obj === VASE) {
      if (game.loc !== objects[PILLOW].plac) {
        stateChange(VASE, at(PILLOW) ? VASE_WHOLE : VASE_DROPPED);
        if (game.objects[VASE].prop !== VASE_WHOLE) game.objects[VASE].fixed = IS_FIXED;
        drop(obj, game.loc);
        return GO_CLEAROBJ;
      }
    }
    if (obj === CAGE && game.objects[BIRD].prop === BIRD_CAGED) drop(BIRD, game.loc);
    if (obj === BIRD) {
      if (at(DRAGON) && game.objects[DRAGON].prop === DRAGON_BARS) {
        rspeak(BIRD_BURNT);
        destroy(BIRD);
        return GO_CLEAROBJ;
      }
      if (here(SNAKE)) {
        rspeak(BIRD_ATTACKS);
        if (game.closed) return GO_DWARFWAKE;
        destroy(SNAKE);
        game.objects[SNAKE].prop = SNAKE_CHASED;
      } else {
        rspeak(OK_MAN);
      }
      game.objects[BIRD].prop = forest(game.loc) ? BIRD_FOREST_UNCAGED : BIRD_UNCAGED;
      drop(obj, game.loc);
      return GO_CLEAROBJ;
    }
    rspeak(OK_MAN);
    drop(obj, game.loc);
    return GO_CLEAROBJ;
  }

  function drink(verb, obj) {
    if (obj === INTRANSITIVE && liqloc(game.loc) !== WATER && (liquid() !== WATER || !here(BOTTLE))) return GO_UNKNOWN;
    if (obj === BLOOD) {
      destroy(BLOOD);
      stateChange(DRAGON, DRAGON_BLOODLESS);
      game.blooded = true;
      return GO_CLEAROBJ;
    }
    if (obj !== INTRANSITIVE && obj !== WATER) { rspeak(RIDICULOUS_ATTEMPT); return GO_CLEAROBJ; }
    if (liquid() === WATER && here(BOTTLE)) {
      game.objects[WATER].place = LOC_NOWHERE;
      stateChange(BOTTLE, EMPTY_BOTTLE);
      return GO_CLEAROBJ;
    }
    speak(actions[verb].m);
    return GO_CLEAROBJ;
  }

  function eat(verb, obj) {
    switch (obj) {
      case INTRANSITIVE:
        if (!here(FOOD)) return GO_UNKNOWN;
      // falls through
      case FOOD:
        destroy(FOOD);
        rspeak(THANKS_DELICIOUS);
        break;
      case BIRD: case SNAKE: case CLAM: case OYSTER: case DWARF: case DRAGON: case TROLL: case BEAR: case OGRE:
        rspeak(LOST_APPETITE);
        break;
      default:
        speak(actions[verb].m);
    }
    return GO_CLEAROBJ;
  }

  function extinguish(verb, obj) {
    if (obj === INTRANSITIVE) {
      if (here(LAMP) && game.objects[LAMP].prop === LAMP_BRIGHT) obj = LAMP;
      if (here(URN) && game.objects[URN].prop === URN_LIT) obj = URN;
      if (obj === INTRANSITIVE) return GO_UNKNOWN;
    }
    switch (obj) {
      case URN:
        if (game.objects[URN].prop !== URN_EMPTY) stateChange(URN, URN_DARK);
        else pspeak(URN, change, true, URN_DARK);
        break;
      case LAMP:
        stateChange(LAMP, LAMP_DARK);
        rspeak(isDarkHere() ? PITCH_DARK : NO_MESSAGE);
        break;
      case DRAGON: case VOLCANO:
        rspeak(BEYOND_POWER);
        break;
      default:
        speak(actions[verb].m);
    }
    return GO_CLEAROBJ;
  }

  function feed(verb, obj) {
    switch (obj) {
      case BIRD: rspeak(BIRD_PINING); break;
      case DRAGON:
        if (game.objects[DRAGON].prop !== DRAGON_BARS) rspeak(RIDICULOUS_ATTEMPT);
        else rspeak(NOTHING_EDIBLE);
        break;
      case SNAKE:
        if (!game.closed && here(BIRD)) { destroy(BIRD); rspeak(BIRD_DEVOURED); }
        else rspeak(NOTHING_EDIBLE);
        break;
      case TROLL: rspeak(TROLL_VICES); break;
      case DWARF:
        if (here(FOOD)) { game.dflag += 2; rspeak(REALLY_MAD); }
        else speak(actions[verb].m);
        break;
      case BEAR:
        if (game.objects[BEAR].prop === BEAR_DEAD) { rspeak(RIDICULOUS_ATTEMPT); break; }
        if (game.objects[BEAR].prop === UNTAMED_BEAR) {
          if (here(FOOD)) {
            destroy(FOOD);
            game.objects[AXE].fixed = IS_FREE;
            game.objects[AXE].prop = AXE_HERE;
            stateChange(BEAR, SITTING_BEAR);
          } else {
            rspeak(NOTHING_EDIBLE);
          }
          break;
        }
        speak(actions[verb].m);
        break;
      case OGRE:
        if (here(FOOD)) rspeak(OGRE_FULL);
        else speak(actions[verb].m);
        break;
      default:
        rspeak(AM_GAME);
    }
    return GO_CLEAROBJ;
  }

  function fill(verb, obj) {
    if (obj === VASE) {
      if (liqloc(game.loc) === NO_OBJECT) { rspeak(FILL_INVALID); return GO_CLEAROBJ; }
      if (!toting(VASE)) { rspeak(ARENT_CARRYING); return GO_CLEAROBJ; }
      rspeak(SHATTER_VASE);
      game.objects[VASE].prop = VASE_BROKEN;
      game.objects[VASE].fixed = IS_FIXED;
      drop(VASE, game.loc);
      return GO_CLEAROBJ;
    }
    if (obj === URN) {
      if (game.objects[URN].prop !== URN_EMPTY) { rspeak(FULL_URN); return GO_CLEAROBJ; }
      if (!here(BOTTLE)) { rspeak(FILL_INVALID); return GO_CLEAROBJ; }
      const k = liquid();
      switch (k) {
        case WATER:
          game.objects[BOTTLE].prop = EMPTY_BOTTLE;
          rspeak(WATER_URN);
          break;
        case OIL:
          game.objects[URN].prop = URN_DARK;
          game.objects[BOTTLE].prop = EMPTY_BOTTLE;
          rspeak(OIL_URN);
          break;
        default:
          rspeak(FILL_INVALID);
          return GO_CLEAROBJ;
      }
      game.objects[k].place = LOC_NOWHERE;
      return GO_CLEAROBJ;
    }
    if (obj !== INTRANSITIVE && obj !== BOTTLE) { speak(actions[verb].m); return GO_CLEAROBJ; }
    if (obj === INTRANSITIVE && !here(BOTTLE)) return GO_UNKNOWN;
    if (here(URN) && game.objects[URN].prop !== URN_EMPTY) { rspeak(URN_NOPOUR); return GO_CLEAROBJ; }
    if (liquid() !== NO_OBJECT) { rspeak(BOTTLE_FULL); return GO_CLEAROBJ; }
    if (liqloc(game.loc) === NO_OBJECT) { rspeak(NO_LIQUID); return GO_CLEAROBJ; }
    stateChange(BOTTLE, liqloc(game.loc) === OIL ? OIL_BOTTLE : WATER_BOTTLE);
    if (toting(BOTTLE)) game.objects[liquid()].place = CARRIED;
    return GO_CLEAROBJ;
  }

  function find(verb, obj) {
    if (toting(obj)) { rspeak(ALREADY_CARRYING); return GO_CLEAROBJ; }
    if (game.closed) { rspeak(NEEDED_NEARBY); return GO_CLEAROBJ; }
    if (at(obj) || (liquid() === obj && at(BOTTLE)) || obj === liqloc(game.loc) || (obj === DWARF && atdwrf(game.loc) > 0)) {
      rspeak(YOU_HAVEIT);
      return GO_CLEAROBJ;
    }
    speak(actions[verb].m);
    return GO_CLEAROBJ;
  }

  function fly(verb, obj) {
    if (obj === INTRANSITIVE) {
      if (!here(RUG)) { rspeak(FLAP_ARMS); return GO_CLEAROBJ; }
      if (game.objects[RUG].prop !== RUG_HOVER) { rspeak(RUG_NOTHING2); return GO_CLEAROBJ; }
      obj = RUG;
    }
    if (obj !== RUG) { speak(actions[verb].m); return GO_CLEAROBJ; }
    if (game.objects[RUG].prop !== RUG_HOVER) { rspeak(RUG_NOTHING1); return GO_CLEAROBJ; }
    if (game.loc === LOC_CLIFF) {
      game.oldlc2 = game.oldloc;
      game.oldloc = game.loc;
      game.newloc = LOC_LEDGE;
      rspeak(RUG_GOES);
    } else if (game.loc === LOC_LEDGE) {
      game.oldlc2 = game.oldloc;
      game.oldloc = game.loc;
      game.newloc = LOC_CLIFF;
      rspeak(RUG_RETURNS);
    } else {
      rspeak(NOTHING_HAPPENS);
    }
    return GO_TERMINATE;
  }

  function inven() {
    let empty = true;
    for (let i = 1; i < NOBJECTS; i++) {
      if (i === BEAR || !toting(i)) continue;
      if (empty) { rspeak(NOW_HOLDING); empty = false; }
      pspeak(i, touch, false, -1);
    }
    if (toting(BEAR)) rspeak(TAME_BEAR);
    if (empty) rspeak(NO_CARRY);
    return GO_CLEAROBJ;
  }

  function light(verb, obj) {
    if (obj === INTRANSITIVE) {
      let selects = 0;
      if (here(LAMP) && game.objects[LAMP].prop === LAMP_DARK && game.limit >= 0) { obj = LAMP; selects++; }
      if (here(URN) && game.objects[URN].prop === URN_DARK) { obj = URN; selects++; }
      if (selects !== 1) return GO_UNKNOWN;
    }
    switch (obj) {
      case URN:
        stateChange(URN, game.objects[URN].prop === URN_EMPTY ? URN_EMPTY : URN_LIT);
        break;
      case LAMP:
        if (game.limit < 0) { rspeak(LAMP_OUT); break; }
        stateChange(LAMP, LAMP_BRIGHT);
        if (game.wzdark) return GO_TOP;
        break;
      default:
        speak(actions[verb].m);
    }
    return GO_CLEAROBJ;
  }

  function listen() {
    let soundlatch = false;
    const sound = locations[game.loc].sound;
    if (sound !== SILENT) {
      rspeak(sound);
      if (!locations[game.loc].loud) rspeak(NO_MESSAGE);
      soundlatch = true;
    }
    for (let i = 1; i < NOBJECTS; i++) {
      if (!here(i) || objects[i].sounds[0] == null || isStashed(i) || propIsNotFound(i)) continue;
      let mi = game.objects[i].prop;
      if (i === BIRD) mi += 3 * (game.blooded ? 1 : 0);
      pspeak(i, hear, true, mi, game.zzword);
      rspeak(NO_MESSAGE);
      if (i === BIRD && mi === BIRD_ENDSTATE) destroy(BIRD);
      soundlatch = true;
    }
    if (!soundlatch) rspeak(ALL_SILENT);
    return GO_CLEAROBJ;
  }

  function lock(verb, obj) {
    if (obj === INTRANSITIVE) {
      if (here(CLAM)) obj = CLAM;
      if (here(OYSTER)) obj = OYSTER;
      if (at(DOOR)) obj = DOOR;
      if (at(GRATE)) obj = GRATE;
      if (here(CHAIN)) obj = CHAIN;
      if (obj === INTRANSITIVE) { rspeak(NOTHING_LOCKED); return GO_CLEAROBJ; }
    }
    switch (obj) {
      case CHAIN:
        if (here(KEYS)) return chain(verb);
        rspeak(NO_KEYS);
        break;
      case GRATE:
        if (here(KEYS)) {
          if (game.closng) {
            rspeak(EXIT_CLOSED);
            if (!game.panic) game.clock2 = PANICTIME;
            game.panic = true;
          } else {
            stateChange(GRATE, verb === LOCK ? GRATE_CLOSED : GRATE_OPEN);
          }
        } else {
          rspeak(NO_KEYS);
        }
        break;
      case CLAM:
        if (verb === LOCK) rspeak(HUH_MAN);
        else if (toting(CLAM)) rspeak(DROP_CLAM);
        else if (!toting(TRIDENT)) rspeak(CLAM_OPENER);
        else {
          destroy(CLAM);
          drop(OYSTER, game.loc);
          drop(PEARL, LOC_CULDESAC);
          rspeak(PEARL_FALLS);
        }
        break;
      case OYSTER:
        if (verb === LOCK) rspeak(HUH_MAN);
        else if (toting(OYSTER)) rspeak(DROP_OYSTER);
        else if (!toting(TRIDENT)) rspeak(OYSTER_OPENER);
        else rspeak(OYSTER_OPENS);
        break;
      case DOOR:
        rspeak(game.objects[DOOR].prop === DOOR_UNRUSTED ? OK_MAN : RUSTY_DOOR);
        break;
      case CAGE: rspeak(NO_LOCK); break;
      case KEYS: rspeak(CANNOT_UNLOCK); break;
      default: speak(actions[verb].m);
    }
    return GO_CLEAROBJ;
  }

  function pour(verb, obj) {
    if (obj === BOTTLE || obj === INTRANSITIVE) obj = liquid();
    if (obj === NO_OBJECT) return GO_UNKNOWN;
    if (!toting(obj)) { speak(actions[verb].m); return GO_CLEAROBJ; }
    if (obj !== OIL && obj !== WATER) { rspeak(CANT_POUR); return GO_CLEAROBJ; }
    if (here(URN) && game.objects[URN].prop === URN_EMPTY) return fill(verb, URN);
    game.objects[BOTTLE].prop = EMPTY_BOTTLE;
    game.objects[obj].place = LOC_NOWHERE;
    if (!(at(PLANT) || at(DOOR))) { rspeak(GROUND_WET); return GO_CLEAROBJ; }
    if (!at(DOOR)) {
      if (obj === WATER) {
        stateChange(PLANT, mod(game.objects[PLANT].prop + 1, 3));
        game.objects[PLANT2].prop = game.objects[PLANT].prop;
        return GO_MOVE;
      }
      rspeak(SHAKING_LEAVES);
      return GO_CLEAROBJ;
    }
    stateChange(DOOR, obj === OIL ? DOOR_UNRUSTED : DOOR_RUSTED);
    return GO_CLEAROBJ;
  }

  async function quit() {
    if (await yesOrNo(arbitrary_messages[REALLY_QUIT], arbitrary_messages[OK_MAN], arbitrary_messages[OK_MAN])) {
      terminate(quitgame);
    }
    return GO_CLEAROBJ;
  }

  async function read(cmd) {
    if (cmd.obj === INTRANSITIVE) {
      let state = 0, resolved = NO_OBJECT;   // 0 none, 1 single, 2 ambiguous
      for (let i = 1; i < NOBJECTS; i++) {
        if (here(i) && objects[i].texts[0] != null && !isStashed(i)) {
          if (state === 0) { state = 1; resolved = i; }
          else if (state === 1) state = 2;
        }
      }
      if (state !== 1 || isDarkHere()) return GO_UNKNOWN;
      cmd.obj = resolved;
    }
    if (isDarkHere()) {
      sspeak(NO_SEE, cmd.word[0].raw);
    } else if (cmd.obj === OYSTER) {
      if (!toting(OYSTER) || !game.closed) {
        rspeak(DONT_UNDERSTAND);
      } else if (!game.clshnt) {
        game.clshnt = await yesOrNo(arbitrary_messages[CLUE_QUERY], arbitrary_messages[WAYOUT_CLUE], arbitrary_messages[OK_MAN]);
      } else {
        pspeak(OYSTER, hear, true, 1);
      }
    } else if (objects[cmd.obj].texts[0] == null || propIsNotFound(cmd.obj)) {
      speak(actions[cmd.verb].m);
    } else {
      pspeak(cmd.obj, study, true, game.objects[cmd.obj].prop);
    }
    return GO_CLEAROBJ;
  }

  function reservoir() {
    if (!at(RESER) && game.loc !== LOC_RESBOTTOM) {
      rspeak(NOTHING_HAPPENS);
      return GO_CLEAROBJ;
    }
    stateChange(RESER, game.objects[RESER].prop === WATERS_PARTED ? WATERS_UNPARTED : WATERS_PARTED);
    if (at(RESER)) return GO_CLEAROBJ;
    game.oldlc2 = game.loc;
    game.newloc = LOC_NOWHERE;
    rspeak(NOT_BRIGHT);
    return GO_TERMINATE;
  }

  function rub(verb, obj) {
    if (obj === URN && game.objects[URN].prop === URN_LIT) {
      destroy(URN);
      drop(AMBER, game.loc);
      game.objects[AMBER].prop = AMBER_IN_ROCK;
      --game.tally;
      drop(CAVITY, game.loc);
      rspeak(URN_GENIES);
    } else if (obj !== LAMP) {
      rspeak(PECULIAR_NOTHING);
    } else {
      speak(actions[verb].m);
    }
    return GO_CLEAROBJ;
  }

  function say(cmd) {
    if (cmd.word[1].type === MOTION && (cmd.word[1].id === XYZZY || cmd.word[1].id === PLUGH || cmd.word[1].id === PLOVER)) {
      return GO_WORD2;
    }
    if (cmd.word[1].type === ACTION && cmd.word[1].id === PART) return reservoir();
    if (cmd.word[1].type === ACTION &&
        (cmd.word[1].id === FEE || cmd.word[1].id === FIE || cmd.word[1].id === FOE ||
         cmd.word[1].id === FOO || cmd.word[1].id === FUM || cmd.word[1].id === PART)) {
      return bigwords(cmd.word[1].id);
    }
    sspeak(OKEY_DOKEY, cmd.word[1].raw);
    return GO_CLEAROBJ;
  }

  function throwSupport(spk) {
    rspeak(spk);
    drop(AXE, game.loc);
    return GO_MOVE;
  }

  async function throwit(cmd) {
    if (!toting(cmd.obj)) { speak(actions[cmd.verb].m); return GO_CLEAROBJ; }
    if (objects[cmd.obj].treasure && at(TROLL)) {
      drop(cmd.obj, LOC_NOWHERE);
      move(TROLL, LOC_NOWHERE);
      move(TROLL + NOBJECTS, IS_FREE);
      drop(TROLL2, objects[TROLL].plac);
      drop(TROLL2 + NOBJECTS, objects[TROLL].fixd);
      juggle(CHASM);
      rspeak(TROLL_SATISFIED);
      return GO_CLEAROBJ;
    }
    if (cmd.obj === FOOD && here(BEAR)) {
      cmd.obj = BEAR;
      return feed(cmd.verb, cmd.obj);
    }
    if (cmd.obj !== AXE) return discard(cmd.verb, cmd.obj);
    if (atdwrf(game.loc) <= 0) {
      if (at(DRAGON) && game.objects[DRAGON].prop === DRAGON_BARS) return throwSupport(DRAGON_SCALES);
      if (at(TROLL)) return throwSupport(TROLL_RETURNS);
      if (at(OGRE)) return throwSupport(OGRE_DODGE);
      if (here(BEAR) && game.objects[BEAR].prop === UNTAMED_BEAR) {
        drop(AXE, game.loc);
        game.objects[AXE].fixed = IS_FIXED;
        juggle(BEAR);
        stateChange(AXE, AXE_LOST);
        return GO_CLEAROBJ;
      }
      cmd.obj = INTRANSITIVE;
      return attack(cmd);
    }
    if (randrange(NDWARVES + 1) < game.dflag) return throwSupport(DWARF_DODGES);
    const i = atdwrf(game.loc);
    game.dwarves[i].seen = false;
    game.dwarves[i].loc = LOC_NOWHERE;
    return throwSupport((++game.dkill === 1) ? DWARF_SMOKE : KILLED_DWARF);
  }

  function wake(verb, obj) {
    if (obj !== DWARF || !game.closed) { speak(actions[verb].m); return GO_CLEAROBJ; }
    rspeak(PROD_DWARF);
    return GO_DWARFWAKE;
  }

  function cInt32(str) {
    let b = BigInt(str);
    const max = (1n << 63n) - 1n, min = -(1n << 63n);
    if (b > max) b = max;
    if (b < min) b = min;
    return Number(BigInt.asIntN(32, b));
  }
  function seed(verb, arg) {
    const s = cInt32(arg);
    speak(actions[verb].m, s);
    setSeed(s);
    --game.turns;
    return GO_TOP;
  }
  function waste(verb, turns) {
    game.limit -= turns;
    speak(actions[verb].m, game.limit);
    return GO_TOP;
  }

  function wave(verb, obj) {
    if (obj !== ROD || !toting(obj) || (!here(BIRD) && (game.closng || !at(FISSURE)))) {
      speak((!toting(obj) && (obj !== ROD || !toting(ROD2))) ? arbitrary_messages[ARENT_CARRYING] : actions[verb].m);
      return GO_CLEAROBJ;
    }
    if (game.objects[BIRD].prop === BIRD_UNCAGED && game.loc === game.objects[STEPS].place && propIsNotFound(JADE)) {
      drop(JADE, game.loc);
      setFound(JADE);
      --game.tally;
      rspeak(NECKLACE_FLY);
      return GO_CLEAROBJ;
    }
    if (game.closed) {
      rspeak(game.objects[BIRD].prop === BIRD_CAGED ? CAGE_FLY : FREE_FLY);
      return GO_DWARFWAKE;
    }
    if (game.closng || !at(FISSURE)) {
      rspeak(game.objects[BIRD].prop === BIRD_CAGED ? CAGE_FLY : FREE_FLY);
      return GO_CLEAROBJ;
    }
    if (here(BIRD)) rspeak(game.objects[BIRD].prop === BIRD_CAGED ? CAGE_FLY : FREE_FLY);
    stateChange(FISSURE, game.objects[FISSURE].prop === BRIDGED ? UNBRIDGED : BRIDGED);
    return GO_CLEAROBJ;
  }

  async function action(cmd) {
    if (actions[cmd.verb].noaction) {
      speak(actions[cmd.verb].m);
      return GO_CLEAROBJ;
    }
    if (cmd.part === unknown) {
      if (here(cmd.obj)) {
        // fall through
      } else if (cmd.obj === DWARF && atdwrf(game.loc) > 0) {
        // fall through
      } else if (!game.closed && ((liquid() === cmd.obj && here(BOTTLE)) || cmd.obj === liqloc(game.loc))) {
        // fall through
      } else if (cmd.obj === OIL && here(URN) && game.objects[URN].prop !== URN_EMPTY) {
        cmd.obj = URN;
      } else if (cmd.obj === PLANT && at(PLANT2) && game.objects[PLANT2].prop !== PLANT_THIRSTY) {
        cmd.obj = PLANT2;
      } else if (cmd.obj === KNIFE && game.knfloc === game.loc) {
        game.knfloc = -1;
        rspeak(KNIVES_VANISH);
        return GO_CLEAROBJ;
      } else if (cmd.obj === ROD && here(ROD2)) {
        cmd.obj = ROD2;
      } else if ((cmd.verb === FIND || cmd.verb === INVENTORY) &&
                 (cmd.word[1].id === WORD_EMPTY || cmd.word[1].id === WORD_NOT_FOUND)) {
        // fall through
      } else {
        sspeak(NO_SEE, cmd.word[0].raw);
        return GO_CLEAROBJ;
      }
      if (cmd.verb !== 0) cmd.part = transitive;
    }

    switch (cmd.part) {
      case intransitive:
      case transitive: {
        if (cmd.part === intransitive) {
          if (cmd.word[1].raw !== "" && cmd.verb !== SAY) return GO_WORD2;
          if (cmd.verb === SAY) cmd.obj = cmd.word[1].raw !== "" ? KEYS : NO_OBJECT;
          if (cmd.obj === NO_OBJECT || cmd.obj === INTRANSITIVE) {
            switch (cmd.verb) {
              case CARRY: return vcarry(cmd.verb, INTRANSITIVE);
              case DROP: return GO_UNKNOWN;
              case SAY: return GO_UNKNOWN;
              case UNLOCK: return lock(cmd.verb, INTRANSITIVE);
              case NOTHING: rspeak(OK_MAN); return GO_CLEAROBJ;
              case LOCK: return lock(cmd.verb, INTRANSITIVE);
              case LIGHT: return light(cmd.verb, INTRANSITIVE);
              case EXTINGUISH: return extinguish(cmd.verb, INTRANSITIVE);
              case WAVE: return GO_UNKNOWN;
              case TAME: return GO_UNKNOWN;
              case GO: speak(actions[cmd.verb].m); return GO_CLEAROBJ;
              case ATTACK: cmd.obj = INTRANSITIVE; return attack(cmd);
              case POUR: return pour(cmd.verb, INTRANSITIVE);
              case EAT: return eat(cmd.verb, INTRANSITIVE);
              case DRINK: return drink(cmd.verb, INTRANSITIVE);
              case RUB: return GO_UNKNOWN;
              case THROW: return GO_UNKNOWN;
              case QUIT: return quit();
              case FIND: return GO_UNKNOWN;
              case INVENTORY: return inven();
              case FEED: return GO_UNKNOWN;
              case FILL: return fill(cmd.verb, INTRANSITIVE);
              case BLAST: blast(); return GO_CLEAROBJ;
              case SCORE: score(scoregame); return GO_CLEAROBJ;
              case FEE: case FIE: case FOE: case FOO: case FUM: return bigwords(cmd.word[0].id);
              case BRIEF: return brief();
              case READ: cmd.obj = INTRANSITIVE; return read(cmd);
              case BREAK: return GO_UNKNOWN;
              case WAKE: return GO_UNKNOWN;
              case SAVE: return suspend();
              case RESUME: return resume();
              case FLY: return fly(cmd.verb, INTRANSITIVE);
              case LISTEN: return listen();
              case PART: return reservoir();
              case SEED: case WASTE: rspeak(NUMERIC_REQUIRED); return GO_TOP;
              default: bug("INTRANSITIVE_ACTION_VERB_EXCEEDS_GOTO_LIST");
            }
          }
        }
        switch (cmd.verb) {
          case CARRY: return vcarry(cmd.verb, cmd.obj);
          case DROP: return discard(cmd.verb, cmd.obj);
          case SAY: return say(cmd);
          case UNLOCK: return lock(cmd.verb, cmd.obj);
          case NOTHING: rspeak(OK_MAN); return GO_CLEAROBJ;
          case LOCK: return lock(cmd.verb, cmd.obj);
          case LIGHT: return light(cmd.verb, cmd.obj);
          case EXTINGUISH: return extinguish(cmd.verb, cmd.obj);
          case WAVE: return wave(cmd.verb, cmd.obj);
          case TAME: speak(actions[cmd.verb].m); return GO_CLEAROBJ;
          case GO: speak(actions[cmd.verb].m); return GO_CLEAROBJ;
          case ATTACK: return attack(cmd);
          case POUR: return pour(cmd.verb, cmd.obj);
          case EAT: return eat(cmd.verb, cmd.obj);
          case DRINK: return drink(cmd.verb, cmd.obj);
          case RUB: return rub(cmd.verb, cmd.obj);
          case THROW: return throwit(cmd);
          case QUIT: speak(actions[cmd.verb].m); return GO_CLEAROBJ;
          case FIND: return find(cmd.verb, cmd.obj);
          case INVENTORY: return find(cmd.verb, cmd.obj);
          case FEED: return feed(cmd.verb, cmd.obj);
          case FILL: return fill(cmd.verb, cmd.obj);
          case BLAST: blast(); return GO_CLEAROBJ;
          case SCORE: speak(actions[cmd.verb].m); return GO_CLEAROBJ;
          case FEE: case FIE: case FOE: case FOO: case FUM: speak(actions[cmd.verb].m); return GO_CLEAROBJ;
          case BRIEF: speak(actions[cmd.verb].m); return GO_CLEAROBJ;
          case READ: return read(cmd);
          case BREAK: return vbreak(cmd.verb, cmd.obj);
          case WAKE: return wake(cmd.verb, cmd.obj);
          case SAVE: speak(actions[cmd.verb].m); return GO_CLEAROBJ;
          case RESUME: speak(actions[cmd.verb].m); return GO_CLEAROBJ;
          case FLY: return fly(cmd.verb, cmd.obj);
          case LISTEN: speak(actions[cmd.verb].m); return GO_CLEAROBJ;
          case PART: return reservoir();
          case SEED: return seed(cmd.verb, cmd.word[1].raw);
          case WASTE: return waste(cmd.verb, cInt32(cmd.word[1].raw));
          default: bug("TRANSITIVE_ACTION_VERB_EXCEEDS_GOTO_LIST");
        }
        break;
      }
      case unknown:
        sspeak(WHAT_DO, cmd.word[0].raw);
        return GO_CHECKHINT;
      default:
        bug("SPEECHPART_NOT_TRANSITIVE_OR_INTRANSITIVE_OR_UNKNOWN");
    }
  }

  // ---- main program ---------------------------------------------------
  async function run() {
    try {
      const seedval = opts.seed != null ? opts.seed : Math.floor(Math.random() * 2147483647);
      initialise(seedval);
      game.novice = await yesOrNo(arbitrary_messages[WELCOME_YOU], arbitrary_messages[CAVE_NEARBY], arbitrary_messages[NO_MESSAGE]);
      if (game.novice) game.limit = NOVICELIMIT;
      for (;;) {
        if (!(await doMove())) continue;
        if (!(await doCommand())) break;
      }
      terminate(quitgame);
    } catch (e) {
      if (!(e instanceof GameExit)) throw e;
    }
  }

  // Test support: build a (possibly absurd) save file, like the C 'cheat' tool.
  function cheatSave(o) {
    initialise(o.seed != null ? o.seed : 1);
    game.saved = 1;
    for (const k of ["numdie", "limit", "saved", "turns"]) if (o[k] != null) game[k] = o[k];
    const sv = savefile();
    if (o.version != null) sv.version = o.version;
    return sv;
  }

  return { run, state: () => game, cheatSave };
}

const Advent = { createAdventure, GameExit, VERSION };

if (typeof module !== 'undefined' && module.exports) module.exports = Advent; else root.Advent = Advent;
})(typeof self !== 'undefined' ? self : this);
