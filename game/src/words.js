// words.js — the compound-word dictionary of Word Forge.
// Every entry is [first part, second part, tier]: a real English compound word
// made by joining the two parts. Tier 1 is everyday, tier 2 familiar, tier 3 rare.
// The dictionary is the game's only word list: a forge succeeds exactly when the
// two chosen tiles spell one of these rows.
export const COMPOUNDS = [
  // Tier 1 — everyday compounds.
  ['SUN', 'FLOWER', 1], ['SUN', 'SHINE', 1], ['SUN', 'SET', 1], ['SUN', 'RISE', 1],
  ['SUN', 'BEAM', 1], ['SUN', 'BURN', 1], ['SUN', 'LIGHT', 1], ['SUN', 'GLASSES', 1],
  ['MOON', 'LIGHT', 1], ['MOON', 'BEAM', 1], ['MOON', 'CAKE', 1],
  ['STAR', 'FISH', 1], ['STAR', 'SHIP', 1], ['STAR', 'LIGHT', 1],
  ['SEA', 'HORSE', 1], ['SEA', 'SHELL', 1], ['SEA', 'SHORE', 1], ['SEA', 'SIDE', 1],
  ['SEA', 'FOOD', 1], ['SEA', 'PORT', 1], ['SEA', 'WEED', 1],
  ['RAIN', 'BOW', 1], ['RAIN', 'COAT', 1], ['RAIN', 'DROP', 1], ['RAIN', 'FALL', 1],
  ['RAIN', 'STORM', 1], ['SNOW', 'MAN', 1], ['SNOW', 'FLAKE', 1], ['SNOW', 'BALL', 1],
  ['SNOW', 'STORM', 1], ['SNOW', 'BOARD', 1],
  ['FIRE', 'FLY', 1], ['FIRE', 'WORKS', 1], ['FIRE', 'PLACE', 1], ['FIRE', 'MAN', 1],
  ['FIRE', 'WOOD', 1], ['FIRE', 'HOUSE', 1],
  ['BUTTER', 'FLY', 1], ['BUTTER', 'CUP', 1],
  ['HONEY', 'MOON', 1], ['HONEY', 'BEE', 1], ['HONEY', 'COMB', 1],
  ['LADY', 'BUG', 1], ['LADY', 'BIRD', 1], ['DRAGON', 'FLY', 1],
  ['POP', 'CORN', 1], ['CUP', 'CAKE', 1], ['PAN', 'CAKE', 1], ['HOT', 'DOG', 1],
  ['FOOT', 'BALL', 1], ['FOOT', 'PRINT', 1], ['FOOT', 'STEP', 1],
  ['BASKET', 'BALL', 1], ['BASE', 'BALL', 1],
  ['HAND', 'SHAKE', 1], ['HAND', 'MADE', 1],
  ['BOOK', 'MARK', 1], ['BOOK', 'WORM', 1], ['BOOK', 'SHOP', 1], ['BOOK', 'CASE', 1],
  ['KEY', 'BOARD', 1], ['KEY', 'CHAIN', 1], ['KEY', 'HOLE', 1], ['NOTE', 'BOOK', 1],
  ['TOOTH', 'BRUSH', 1], ['TOOTH', 'PASTE', 1], ['HAIR', 'CUT', 1], ['HAIR', 'BRUSH', 1],
  ['EYE', 'BALL', 1], ['EYE', 'BROW', 1], ['EYE', 'LASH', 1],
  ['EAR', 'RING', 1], ['EAR', 'DRUM', 1],
  ['BACK', 'PACK', 1], ['BACK', 'BONE', 1], ['BACK', 'YARD', 1], ['BACK', 'GROUND', 1],
  ['BACK', 'STAGE', 1], ['PLAY', 'GROUND', 1], ['PLAY', 'ROOM', 1], ['PLAY', 'TIME', 1],
  ['PLAY', 'HOUSE', 1], ['DAY', 'DREAM', 1], ['DAY', 'LIGHT', 1], ['DAY', 'BREAK', 1],
  ['NIGHT', 'MARE', 1], ['NIGHT', 'FALL', 1], ['NIGHT', 'LIGHT', 1],
  ['BIRTH', 'DAY', 1], ['BIRTH', 'PLACE', 1], ['BED', 'ROOM', 1], ['BED', 'TIME', 1],
  ['BATH', 'ROOM', 1], ['BATH', 'TUB', 1], ['BATH', 'ROBE', 1],
  ['DOG', 'HOUSE', 1], ['CAT', 'FISH', 1],
  // Tier 2 — familiar compounds.
  ['WATER', 'FALL', 2], ['WATER', 'MELON', 2], ['WATER', 'PROOF', 2], ['WATER', 'COLOR', 2],
  ['WATER', 'FRONT', 2], ['WATER', 'LINE', 2], ['WATER', 'MARK', 2], ['WATER', 'WAY', 2],
  ['WATER', 'WORKS', 2], ['THUNDER', 'STORM', 2], ['THUNDER', 'BOLT', 2], ['THUNDER', 'CLAP', 2],
  ['LIGHT', 'HOUSE', 2], ['LIGHT', 'NING', 2], ['LIGHT', 'WEIGHT', 2],
  ['CROSS', 'ROAD', 2], ['CROSS', 'BOW', 2], ['CROSS', 'WORD', 2], ['CROSS', 'FIRE', 2],
  ['CROSS', 'WALK', 2], ['CROSS', 'OVER', 2],
  ['OVER', 'LOOK', 2], ['OVER', 'COAT', 2], ['OVER', 'BOARD', 2], ['OVER', 'FLOW', 2],
  ['OVER', 'TAKE', 2], ['OVER', 'TIME', 2], ['OVER', 'HEAD', 2], ['OVER', 'DRIVE', 2],
  ['OVER', 'PASS', 2], ['UNDER', 'GROUND', 2], ['UNDER', 'WEAR', 2], ['UNDER', 'DOG', 2],
  ['UNDER', 'STAND', 2], ['UNDER', 'LINE', 2], ['UNDER', 'PASS', 2], ['UNDER', 'TOW', 2],
  ['UNDER', 'TAKE', 2], ['UNDER', 'GO', 2],
  ['OUT', 'DOOR', 2], ['OUT', 'LAW', 2], ['OUT', 'BREAK', 2], ['OUT', 'COME', 2],
  ['OUT', 'CAST', 2], ['OUT', 'LINE', 2], ['OUT', 'RUN', 2], ['OUT', 'SIDE', 2],
  ['OUT', 'BACK', 2], ['OUT', 'LET', 2], ['OUT', 'POST', 2], ['OUT', 'SET', 2],
  ['IN', 'SIDE', 2], ['IN', 'DOOR', 2], ['IN', 'COME', 2], ['IN', 'LAW', 2],
  ['IN', 'PUT', 2], ['IN', 'LAND', 2], ['IN', 'BOX', 2], ['IN', 'TAKE', 2],
  ['IN', 'SIGHT', 2], ['UP', 'STAIRS', 2], ['UP', 'TOWN', 2], ['UP', 'BEAT', 2],
  ['UP', 'LOAD', 2], ['UP', 'GRADE', 2], ['UP', 'KEEP', 2], ['UP', 'SET', 2],
  ['UP', 'ROAR', 2], ['UP', 'FRONT', 2],
  ['DOWN', 'STAIRS', 2], ['DOWN', 'TOWN', 2], ['DOWN', 'FALL', 2], ['DOWN', 'LOAD', 2],
  ['DOWN', 'CAST', 2], ['DOWN', 'POUR', 2], ['DOWN', 'RIGHT', 2], ['DOWN', 'BEAT', 2],
  ['DOWN', 'STREAM', 2], ['SIDE', 'WALK', 2], ['SIDE', 'LINE', 2], ['SIDE', 'STEP', 2],
  ['SIDE', 'KICK', 2], ['SIDE', 'WAYS', 2], ['SIDE', 'BAR', 2], ['SIDE', 'SHOW', 2],
  ['SIDE', 'TRACK', 2], ['HEAD', 'LINE', 2], ['HEAD', 'PHONE', 2], ['HEAD', 'ACHE', 2],
  ['HEAD', 'LIGHT', 2], ['HEAD', 'QUARTERS', 2], ['HEAD', 'START', 2], ['HEAD', 'STAND', 2],
  ['HEAD', 'STRONG', 2], ['HEAD', 'WAY', 2], ['HEAD', 'BAND', 2],
  ['HEART', 'BEAT', 2], ['HEART', 'ACHE', 2], ['HEART', 'BREAK', 2], ['HEART', 'FELT', 2],
  ['HEART', 'LAND', 2], ['SWEET', 'HEART', 2], ['SWEET', 'PEA', 2], ['SWEET', 'SHOP', 2],
  ['SWEET', 'TOOTH', 2], ['HOME', 'WORK', 2], ['HOME', 'LAND', 2], ['HOME', 'MADE', 2],
  ['HOME', 'TOWN', 2], ['HOME', 'SICK', 2], ['HOME', 'WARD', 2], ['HOME', 'BASE', 2],
  ['CARE', 'FREE', 2], ['CARE', 'FUL', 2], ['CARE', 'LESS', 2], ['CARE', 'TAKER', 2],
  ['CARE', 'WORN', 2], ['LIFE', 'BOAT', 2], ['LIFE', 'TIME', 2], ['LIFE', 'GUARD', 2],
  ['LIFE', 'STYLE', 2], ['LIFE', 'LINE', 2], ['LIFE', 'LONG', 2],
  ['TIME', 'LINE', 2], ['TIME', 'TABLE', 2], ['TIME', 'KEEPER', 2], ['TIME', 'LESS', 2],
  ['TIME', 'OUT', 2], ['TIME', 'LY', 2],
  ['WORK', 'SHOP', 2], ['WORK', 'PLACE', 2], ['WORK', 'BOOK', 2], ['WORK', 'FORCE', 2],
  ['WORK', 'LOAD', 2], ['WORK', 'OUT', 2], ['WORK', 'MAN', 2], ['WORK', 'HORSE', 2],
  ['WORK', 'DAY', 2], ['WORK', 'ROOM', 2],
  ['CHECK', 'POINT', 2], ['CHECK', 'OUT', 2], ['CHECK', 'BOOK', 2], ['CHECK', 'LIST', 2],
  ['CHECK', 'MARK', 2], ['CHECK', 'MATE', 2], ['CHECK', 'UP', 2],
  ['AIR', 'PORT', 2], ['AIR', 'PLANE', 2], ['AIR', 'LINE', 2], ['AIR', 'MAIL', 2],
  ['AIR', 'SHIP', 2], ['AIR', 'BAG', 2], ['AIR', 'FIELD', 2], ['AIR', 'WAVE', 2],
  ['AIR', 'TIGHT', 2], ['BLACK', 'BIRD', 2], ['BLACK', 'BOARD', 2], ['BLACK', 'BERRY', 2],
  ['BLACK', 'SMITH', 2], ['BLACK', 'OUT', 2], ['BLACK', 'JACK', 2], ['BLACK', 'LIST', 2],
  ['BLACK', 'MAIL', 2], ['BLACK', 'TOP', 2],
  ['WHITE', 'BOARD', 2], ['WHITE', 'CAP', 2], ['WHITE', 'HOUSE', 2], ['WHITE', 'OUT', 2],
  ['WHITE', 'WASH', 2], ['GREEN', 'HOUSE', 2], ['GREEN', 'BACK', 2], ['GREEN', 'LIGHT', 2],
  ['GREEN', 'ROOM', 2], ['RED', 'HEAD', 2], ['RED', 'WOOD', 2], ['RED', 'TAPE', 2],
  ['RED', 'WING', 2], ['BLUE', 'BERRY', 2], ['BLUE', 'BIRD', 2], ['BLUE', 'PRINT', 2],
  ['BLUE', 'GRASS', 2], ['BLUE', 'JAY', 2], ['BLUE', 'BELL', 2],
  ['GOLD', 'FISH', 2], ['GOLD', 'SMITH', 2], ['GOLD', 'EN', 2], ['GOLD', 'MINE', 2],
  ['GOLD', 'RUSH', 2], ['SILVER', 'WARE', 2], ['SILVER', 'FISH', 2],
  ['IRON', 'MAN', 2], ['IRON', 'CLAD', 2], ['IRON', 'WORK', 2],
  ['EARTH', 'QUAKE', 2], ['EARTH', 'WORM', 2], ['EARTH', 'WORK', 2],
  ['GRASS', 'HOPPER', 2], ['WIND', 'MILL', 2], ['WIND', 'PIPE', 2], ['WIND', 'SHIELD', 2],
  ['WIND', 'STORM', 2], ['WIND', 'FALL', 2], ['WIND', 'BREAK', 2],
  ['MOON', 'SHINE', 2], ['MOON', 'STONE', 2], ['MOON', 'WALK', 2],
  ['STAR', 'GAZER', 2], ['STAR', 'DUST', 2], ['STAR', 'BOARD', 2],
  ['SUN', 'SCREEN', 2], ['SUN', 'STROKE', 2], ['HEDGE', 'HOG', 2],
  ['BUTTER', 'SCOTCH', 2],
  // Tier 3 — rare compounds, worth the most.
  ['OVER', 'SHADOW', 3], ['OVER', 'GROW', 3], ['OUT', 'SMART', 3], ['OUT', 'SHINE', 3],
  ['OUT', 'GROW', 3], ['OUT', 'LAST', 3], ['OUT', 'LIVE', 3], ['OUT', 'RAGE', 3],
  ['OUT', 'REACH', 3], ['OUT', 'NUMBER', 3], ['OUT', 'BOARD', 3],
  ['IN', 'FLUX', 3], ['IN', 'STANT', 3], ['IN', 'STEP', 3], ['IN', 'VENT', 3],
  ['IN', 'DEED', 3], ['UP', 'RISING', 3], ['DOWN', 'SIZE', 3], ['DOWN', 'WARD', 3],
  ['HEART', 'WARMING', 3],
  ['HOME', 'STRETCH', 3], ['CARE', 'TAKING', 3], ['LIFE', 'WORK', 3],
  ['AIR', 'BORNE', 3], ['AIR', 'LESS', 3],
  ['BLACK', 'WOOD', 3], ['WHITE', 'WOOD', 3], ['GREEN', 'WOOD', 3], ['IRON', 'WOOD', 3],
  ['GOLD', 'FINCH', 3], ['SILVER', 'LINING', 3], ['COPPER', 'HEAD', 3],
  ['TIN', 'FOIL', 3], ['STEEL', 'WORK', 3],
];

/** Map "FIRST+SECOND" -> tier, for O(1) forge checks. Duplicate rows collapse. */
export const COMPOUND_TIER = new Map();
for (const [a, b, tier] of COMPOUNDS) COMPOUND_TIER.set(`${a}+${b}`, tier);

/** Every distinct part that can appear on a tile. */
export const ALL_PARTS = [...new Set(COMPOUNDS.flatMap(([a, b]) => [a, b]))];

/** Compounds grouped by tier, for tier-weighted dealing. */
export const BY_TIER = [1, 2, 3].map((tier) => COMPOUNDS.filter(([, , t]) => t === tier));

/** Tier bonus added to a forged word's letter points. */
export const TIER_BONUS = { 1: 0, 2: 25, 3: 50 };

/** Points for forging `word` (tier t) at streak multiplier m, hot tile h. */
export function forgePoints(word, tier, multiplier, hot) {
  let points = word.length * 10 + TIER_BONUS[tier];
  points = Math.round(points * multiplier);
  if (hot) points *= 2;
  return points;
}
