// cards.js — every card kind in THE TILTING TABLE: suits, monsters, traps,
// charms and the named combos. 72 kinds in all (36 monsters, 18 traps,
// 18 charms), each with a suit told by colour AND shape, a wax cost and,
// for monsters, attack / guard numbers big enough to read at thumbnail size.

// Order around the table rim: each 90° turn brings the next suit under the
// brass needle (spades → hearts → clubs → diamonds → spades…).
export const SUITS = [
  { id: 'spades',   glyph: '♠', name: 'SPADES',   colour: '#3d5a99', dark: '#1d2c52', pale: '#cfdcff' },
  { id: 'hearts',   glyph: '♥', name: 'HEARTS',   colour: '#e5484d', dark: '#8f1f2e', pale: '#ffd9d4' },
  { id: 'clubs',    glyph: '♣', name: 'CLUBS',    colour: '#2e9e62', dark: '#14532f', pale: '#c9f2d8' },
  { id: 'diamonds', glyph: '♦', name: 'DIAMONDS', colour: '#e8862e', dark: '#8a4a12', pale: '#ffe3bd' },
];

export function suitById(id) {
  return SUITS.find((s) => s.id === id) || SUITS[0];
}

// The next suit the brass needle will point at when the table turns 90°.
export function nextSuit(id) {
  const i = SUITS.findIndex((s) => s.id === id);
  return SUITS[(i + 1) % SUITS.length].id;
}

// Monster kinds: [name, suit, cost, atk, guard, creature, flavour]
const MONSTER_ROWS = [
  ['Brassback Tortoise', 'clubs',    3, 1200, 2100, 'tortoise', 'Its shell is a locked strongbox.'],
  ['Lantern Moth',       'hearts',   2, 1400,  800, 'moth',     'It eats candlelight and glows.'],
  ['Candle Knight',      'hearts',   4, 1900, 1500, 'knight',   'His plume is a real flame.'],
  ['Vault Serpent',      'spades',   5, 2400, 1700, 'serpent',  'It coils around other people\u2019s gold.'],
  ['Ledger Owl',         'spades',   3, 1500, 1400, 'owl',      'It remembers every debt.'],
  ['Thistledown Stag',   'clubs',    4, 2000, 1300, 'stag',     'Antlers full of stolen ribbons.'],
  ['Copperclaw Crab',    'diamonds', 3, 1600, 1900, 'crab',     'It pinches coins in half.'],
  ['Velvet Foxhound',    'hearts',   3, 1700, 1100, 'hound',    'Bred to chase foxes. Awkward here.'],
  ['Clockwork Heron',    'spades',   4, 2100, 1200, 'heron',    'It strikes on the hour, exactly.'],
  ['Ember Badger',       'diamonds', 2, 1300, 1200, 'badger',   'Do not corner it near the curtains.'],
  ['Porcelain Mare',     'hearts',   5, 2600, 1600, 'mare',     'Cracked, gilded, and furious.'],
  ['Mossback Toad',      'clubs',    2, 1000, 1800, 'toad',     'A garden that hops.'],
  ['Gilded Raven',       'spades',   3, 1800,  900, 'raven',    'It trades secrets for shiny things.'],
  ['Saltwater Eel',      'spades',   3, 1750, 1000, 'eel',      'The table tilts; it does not.'],
  ['Honeycomb Bear',     'clubs',    5, 2500, 2000, 'bear',     'Sweet tooth, sour temper.'],
  ['Paper Crane',        'hearts',   1,  900,  700, 'crane',    'Folded from a losing hand.'],
  ['Ironwood Boar',      'clubs',    4, 2200, 1400, 'boar',     'Tusks like table legs.'],
  ['Moonmoth Duchess',   'spades',   4, 2050, 1350, 'moth',     'She attends every midnight duel.'],
  ['Saffron Cat',        'diamonds', 2, 1450,  950, 'cat',      'Nine lives, all of them smug.'],
  ['Belfry Bat',         'spades',   2, 1350,  850, 'bat',      'It rings when the vault shuts.'],
  ['Amber Scorpion',     'diamonds', 4, 2150, 1250, 'scorpion', 'Preserved, not dead.'],
  ['Willow Dryad',       'clubs',    4, 1950, 1750, 'dryad',    'She roots loose cards in place.'],
  ['Cinder Phoenix',     'hearts',   6, 3000, 1900, 'phoenix',  'Reborn from a burnt deck.'],
  ['Tidepool Leviathan', 'spades',   6, 2950, 2200, 'leviathan','Small pool. Enormous tenant.'],
  ['Brass Trumpeter',    'diamonds', 3, 1650, 1150, 'trumpeter','Announces every rotation.'],
  ['Felt Golem',         'clubs',    5, 2300, 2600, 'golem',    'Made of a thousand lost tables.'],
  ['Ivory Walrus',       'hearts',   4, 1850, 2050, 'walrus',   'Tusks polished for the duel.'],
  ['Nightjar Piper',     'spades',   3, 1550, 1050, 'piper',    'His tune makes cards slide.'],
  ['Rubyback Beetle',    'diamonds', 2, 1250, 1600, 'beetle',   'A jewel that bites.'],
  ['Stormglass Squid',   'spades',   4, 2250, 1100, 'squid',    'Forecast: ink, then trouble.'],
  ['Orchard Warden',     'clubs',    3, 1700, 1650, 'warden',   'No loose card leaves his orchard.'],
  ['Velvet Mantis',      'diamonds', 3, 1900,  800, 'mantis',   'It bows, then strikes.'],
  ['Hearth Salamander',  'hearts',   3, 1800, 1300, 'salamander','Lives in the candle stubs.'],
  ['Granite Ram',        'diamonds', 4, 2100, 1800, 'ram',      'It charges the table edge.'],
  ['Silkspinner Widow',  'spades',   4, 2000, 1450, 'spider',   'She webs the brass tray shut.'],
  ['Golden Hart',        'hearts',   6, 2850, 2100, 'stag',     'The vault\u2019s oldest guardian.'],
];

// Trap kinds: [name, suit, cost, damage, flavour] — set face-down; they fire
// when the other duelist attacks.
const TRAP_ROWS = [
  ['Sliding Drawer',    'clubs',    1, 500, 'The drawer was never locked.'],
  ['Wax Snare',         'hearts',   1, 450, 'Melted, then set hard.'],
  ['Needle\u2019s Revenge', 'spades', 2, 700, 'The brass needle points back.'],
  ['Tilted Floor',      'diamonds', 1, 400, 'Mind the low edge.'],
  ['Foxhole',           'clubs',    2, 650, 'Vesper dug it herself.'],
  ['Candleback',        'hearts',   1, 550, 'The flame leans the other way.'],
  ['Ledger Trap',       'spades',   2, 600, 'Page 9: you owe 600.'],
  ['Coin Avalanche',    'diamonds', 2, 750, 'Small change, big noise.'],
  ['Velvet Noose',      'hearts',   2, 680, 'Soft, then suddenly not.'],
  ['Brass Tray Slam',   'diamonds', 1, 480, 'Locked cards bite.'],
  ['Undertow Felt',     'spades',   1, 520, 'The felt pulls like a tide.'],
  ['Keyhole Gust',      'clubs',    1, 420, 'The vault breathes out.'],
  ['Mirror Table',      'spades',   3, 900, 'Your attack, returned.'],
  ['Spilled Ink',       'spades',   1, 460, 'The contract is ruined.'],
  ['Thorn Cushion',     'clubs',    2, 620, 'Sit. Regret.'],
  ['Chandelier Drop',   'diamonds', 3, 950, 'It was loose for years.'],
  ['Heartstring Snag',  'hearts',   2, 640, 'Tugged at the wrong moment.'],
  ['Loose-Card Landslide', 'clubs', 2, 720, 'Everything slides at once.'],
];

// Charm kinds: [name, suit, cost, atkBonus, flavour] — played onto one of
// your monsters, or for a small life gain when the field is empty.
const CHARM_ROWS = [
  ['Trump Polish',      'diamonds', 1, 400, 'Shines the needle bright.'],
  ['Candle Blessing',   'hearts',   1, 350, 'Warm wax, warm heart.'],
  ['Needlepoint',       'spades',   1, 450, 'Exactly on the suit.'],
  ['Felt Boots',       'clubs',    1, 300, 'Loose cards cannot slip.'],
  ['Brass Spectacles',  'spades',   2, 500, 'See the slide coming.'],
  ['Vault Key Charm',   'diamonds', 2, 550, 'It almost fits the lock.'],
  ['Second Wind',       'hearts',   2, 500, 'Breathe. Turn again.'],
  ['Rooted Stance',     'clubs',    1, 380, 'Planted like an orchard.'],
  ['Gilded Edge',       'diamonds', 2, 600, 'Every card cuts deeper.'],
  ['Moonlit Felt',      'spades',   1, 420, 'Blue light, sharp eyes.'],
  ['Hearth Song',       'hearts',   1, 360, 'The candles hum along.'],
  ['Table Leg Wedge',   'clubs',    1, 340, 'One degree of tilt, held.'],
  ['Foxglove Draught',  'hearts',   2, 580, 'Vesper\u2019s own recipe.'],
  ['Compass Rose',      'spades',   2, 520, 'All four suits at once.'],
  ['Amber Varnish',     'diamonds', 1, 390, 'Preserves a good hand.'],
  ['Thistledown Cloak', 'clubs',    2, 540, 'Soft armour, hard lessons.'],
  ['Streak Ribbon',     'hearts',   1, 410, 'Tied for every win in a row.'],
  ['Low-Edge Magnet',   'diamonds', 2, 560, 'Loose cards slide to you.'],
];

function buildKinds() {
  const kinds = [];
  MONSTER_ROWS.forEach(([name, suit, cost, atk, guard, creature, flavour], i) => {
    kinds.push({ id: 'm' + i, type: 'monster', name, suit, cost, atk, guard, creature, flavour });
  });
  TRAP_ROWS.forEach(([name, suit, cost, damage, flavour], i) => {
    kinds.push({ id: 't' + i, type: 'trap', name, suit, cost, atk: damage, guard: 0, creature: 'trap', flavour });
  });
  CHARM_ROWS.forEach(([name, suit, cost, bonus, flavour], i) => {
    kinds.push({ id: 'c' + i, type: 'charm', name, suit, cost, atk: bonus, guard: 0, creature: 'charm', flavour });
  });
  return kinds;
}

export const CARD_KINDS = buildKinds();
export const MONSTERS = CARD_KINDS.filter((k) => k.type === 'monster');
export const TRAPS = CARD_KINDS.filter((k) => k.type === 'trap');
export const CHARMS = CARD_KINDS.filter((k) => k.type === 'charm');

export function kindByName(name) {
  return CARD_KINDS.find((k) => k.name === name);
}

// 18 named combos. A combo fires when its condition is true on your field;
// the codex lists them all and the duel log names them when they land.
export const COMBOS = [
  { name: 'Heart Pair',        need: '2 ♥ monsters',        payoff: '+300 ATK each',        suit: 'hearts' },
  { name: 'Spade Pair',        need: '2 ♠ monsters',        payoff: '+300 ATK each',        suit: 'spades' },
  { name: 'Diamond Pair',      need: '2 ♦ monsters',        payoff: '+300 ATK each',        suit: 'diamonds' },
  { name: 'Club Pair',         need: '2 ♣ monsters',        payoff: '+300 ATK each',        suit: 'clubs' },
  { name: 'Trump Trio',        need: '3 trump-suit monsters', payoff: '+600 ATK, draw 1',  suit: 'hearts' },
  { name: 'Full Table',        need: '3 monsters standing', payoff: '+200 ATK each',        suit: 'clubs' },
  { name: 'Candle Court',      need: 'Knight + Moth',       payoff: 'Knight +700 ATK',      suit: 'hearts' },
  { name: 'Vault Guard',       need: 'Tortoise + Serpent',  payoff: 'both +500 guard',      suit: 'spades' },
  { name: 'Orchard Wall',      need: 'Dryad + Warden',      payoff: 'loose cards stay put', suit: 'clubs' },
  { name: 'Coin Pinch',        need: 'Crab + Beetle',       payoff: 'steal 400 life',       suit: 'diamonds' },
  { name: 'Night Watch',       need: 'Owl + Bat',           payoff: 'peek at her hand',    suit: 'spades' },
  { name: 'Ember Court',       need: 'Phoenix + Salamander', payoff: '+800 ATK, burn 1 candle', suit: 'hearts' },
  { name: 'Tide Turners',      need: 'Eel + Squid',         payoff: 'rotate costs no candle', suit: 'spades' },
  { name: 'Gilded Hunt',       need: 'Hart + Hound',        payoff: 'direct attack +500',   suit: 'hearts' },
  { name: 'Trap Garden',       need: '3 traps set',         payoff: 'traps deal +200',      suit: 'clubs' },
  { name: 'Brass Tray Lock',   need: '2 cards on the tray', payoff: 'nothing slides away',  suit: 'diamonds' },
  { name: 'Streak ×3',         need: 'win 3 clashes in a row', payoff: 'score ×3 popup',    suit: 'diamonds' },
  { name: 'Last Candle',       need: 'win with 1 candle left', payoff: 'vault key + score ×2', suit: 'hearts' },
];

// A duel deck: every monster once would be 36 cards; a playable deck is a
// shuffled 30-card slice weighted toward monsters, with traps and charms.
export function buildDeck(rng) {
  const deck = [];
  const monsters = [...MONSTERS];
  shuffle(monsters, rng);
  deck.push(...monsters.slice(0, 18));
  const traps = [...TRAPS];
  shuffle(traps, rng);
  deck.push(...traps.slice(0, 6));
  const charms = [...CHARMS];
  shuffle(charms, rng);
  deck.push(...charms.slice(0, 6));
  shuffle(deck, rng);
  return deck.map((kind, i) => ({ uid: kind.id + '-' + i, kind, bonus: 0, born: 0 }));
}

export function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Effective attack: printed ATK + charm bonuses + trump bonus when the
// brass needle points at this monster's suit + suit-pair combo bonus.
export const TRUMP_BONUS = 400;

export function effectiveAtk(card, trumpSuit, field) {
  if (!card || card.kind.type !== 'monster') return 0;
  let atk = card.kind.atk + (card.bonus || 0);
  if (card.kind.suit === trumpSuit) atk += TRUMP_BONUS;
  const sameSuit = (field || []).filter((c) => c && c.kind.suit === card.kind.suit).length;
  if (sameSuit >= 2) atk += 300;
  if (sameSuit >= 3) atk += 300;
  return atk;
}

export function cardLabel(card) {
  const s = suitById(card.kind.suit);
  return `${card.kind.name} ${s.glyph} ATK ${card.kind.atk}`;
}
