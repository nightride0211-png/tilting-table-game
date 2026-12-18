// characters.js — the duelists and the house around them: Madame Vesper the
// fox croupier, Wren Halloway the player, the 12 named rivals who own the
// 36 tables of the atlas, and the tables themselves.

export const VESPER = {
  name: 'Madame Vesper',
  short: 'VESPER',
  role: 'Fox croupier of the Tilting Table',
  species: 'fox',
  coat: '#1f5c40',
  trim: '#c9a227',
};

export const WREN = {
  name: 'Wren Halloway',
  short: 'WREN',
  role: 'You — last duelist before the vault shuts',
  species: 'human',
  coat: '#274b73',
  trim: '#e8b64c',
};

// 12 rivals. The first five stand in the rival row on the cover; all twelve
// own tables in the atlas and appear on the results ledger.
export const RIVALS = [
  { name: 'Bram the Counter', role: 'counts your candles', wins: 3, species: 'badger', colour: '#6b5136', hat: 'cap' },
  { name: 'Sister Odile',     role: 'never blinks',        wins: 5, species: 'owl',    colour: '#7a5c8f', hat: 'veil' },
  { name: 'Pell the Dealer',  role: 'deals from the middle', wins: 2, species: 'cat',  colour: '#b06a2c', hat: 'visor' },
  { name: 'Mother Ursa',      role: 'plays the long game', wins: 7, species: 'bear',   colour: '#5d4037', hat: 'shawl' },
  { name: 'Corvin Quill',     role: 'writes your obituary', wins: 4, species: 'raven', colour: '#2c3550', hat: 'tophat' },
  { name: 'Tamsin Vale',      role: 'rotates every turn',  wins: 6, species: 'human',  colour: '#8f3b4d', hat: 'bun' },
  { name: 'Old Fenwick',      role: 'guards the low edge', wins: 1, species: 'toad',   colour: '#4c6b3c', hat: 'flatcap' },
  { name: 'Lady Marrow',      role: 'bets on your mistakes', wins: 8, species: 'human', colour: '#4a2c5a', hat: 'plume' },
  { name: 'Joss Tallow',      role: 'melts wax, melts plans', wins: 2, species: 'hound', colour: '#8a6d3b', hat: 'bandana' },
  { name: 'Ines the Ledger',  role: 'audits every duel',   wins: 9, species: 'cat',    colour: '#33555e', hat: 'spectacles' },
  { name: 'Captain Rook',     role: 'attacks head-on',     wins: 5, species: 'raven',  colour: '#37474f', hat: 'tricorn' },
  { name: 'Pru Candlewick',   role: 'wins by candlelight', wins: 3, species: 'mouse',  colour: '#a1887f', hat: 'bow' },
];

// 36 named tables in 4 parlours of 9. Each has an owner from the rival list,
// a felt colour, and a star rating / lock state for the atlas screen.
const PARLOURS = [
  { name: 'Candle Parlour', felts: ['#14532f', '#1b5e3b', '#0f5132'] },
  { name: 'Vault Parlour',  felts: ['#3d2c5a', '#4a2c5a', '#2c3550'] },
  { name: 'Orchard Parlour', felts: ['#2e5e2e', '#556b2f', '#1f5c40'] },
  { name: 'Tide Parlour',   felts: ['#14425e', '#1d4e6b', '#274b73'] },
];

const TABLE_NAMES = [
  'First Candle', 'Low Edge', 'Brass Needle', 'Wax & Velvet', 'The Counter\u2019s Seat',
  'Odile\u2019s Perch', 'Middle Deal', 'Long Game', 'Quill\u2019s Corner',
  'Vault Door', 'Keyhole', 'Ledger Nine', 'Marrow\u2019s Bet', 'Tallow Room',
  'Audit Table', 'Rook\u2019s Charge', 'Candlewick', 'Foxhole',
  'Orchard Wall', 'Thistledown', 'Rooted Stance', 'Fenwick\u2019s Bog', 'Honeycomb',
  'Willow Shade', 'Amber Varnish', 'Stag\u2019s Leap', 'Mossback',
  'Tidepool', 'Stormglass', 'Saltwater', 'Moonlit Felt', 'Undertow',
  'Belfry', 'Nightjar', 'Leviathan\u2019s Rim', 'The Tilting Table',
];

export const TABLES = TABLE_NAMES.map((name, i) => {
  const parlour = PARLOURS[Math.floor(i / 9)];
  return {
    index: i,
    name,
    parlour: parlour.name,
    felt: parlour.felts[i % 3],
    owner: RIVALS[i % RIVALS.length],
    stars: i < 14 ? 3 : i < 24 ? (i % 3) + 1 : 0,
    locked: i >= 24,
    hands: 6 + (i % 7),
  };
});

// Vesper's spoken lines. Every line names her move and its payoff, the way
// the cover speech label does — readable intent, never a surprise.
export const VESPER_LINES = {
  summon: (card) => `I summon ${card.kind.name} — ATK ${card.kind.atk}.`,
  rotate: (suitName, bonus) => `I turn it back — ${suitName} trump, +${bonus} to me.`,
  attack: (name, dmg) => `${name} strikes — ${dmg} life, darling.`,
  direct: (dmg) => `No guard? Then ${dmg} straight to you.`,
  trap: (name, dmg) => `My ${name} fires — ${dmg} back at you.`,
  hurt: (dmg) => `Hmph. ${dmg} off my ledger.`,
  win: 'The vault shuts, and the key is mine.',
  lose: 'Impossible… the table turned for you.',
};

export const WREN_LINES = {
  summon: (card) => `Stand up, ${card.kind.name}!`,
  rotate: (suitName) => `Turn the table — ${suitName} trump!`,
  attack: (name) => `${name}, strike!`,
};
