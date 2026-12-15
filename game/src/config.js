// Twinlight Atelier — level catalogue.
// Each difference is a semantic key the scene painter understands; its
// (x, y) is in scene-normalised coordinates (0..1 across one picture) and
// `r` is the click tolerance in the same units. The right-hand picture is
// painted with every key "flipped"; the left is the untouched original.
export const LEVELS = [
  {
    id: 'conservatory', name: 'The Glass Conservatory', place: 'Dawn among the orchids',
    time: 150, theme: 0,
    sky: ['#ffe9c4', '#ffd9a0', '#bfe3d0'], hill: '#7fb069', ground: '#5d9367',
    accent: '#e4572e', roof: '#2a9d8f', wall: '#fff3d6',
    diffs: [
      { key: 'sun',     x: 0.13, y: 0.16, r: 0.075, label: 'sun turns pale' },
      { key: 'cloud',   x: 0.72, y: 0.13, r: 0.080, label: 'a cloud drifts away' },
      { key: 'birds',   x: 0.44, y: 0.18, r: 0.070, label: 'one bird leaves' },
      { key: 'flag',    x: 0.50, y: 0.30, r: 0.065, label: 'pennant changes colour' },
      { key: 'window',  x: 0.36, y: 0.52, r: 0.065, label: 'a window goes dark' },
      { key: 'flowers', x: 0.18, y: 0.86, r: 0.075, label: 'orchids change colour' },
      { key: 'cat',     x: 0.82, y: 0.84, r: 0.070, label: 'the cat slips away' },
    ],
  },
  {
    id: 'harbour', name: 'Harbour Market Morning', place: 'Sails, crates and gulls',
    time: 165, theme: 1,
    sky: ['#cdeffd', '#a8dcf0', '#ffe8c2'], hill: '#5b8e7d', ground: '#d9a05b',
    accent: '#d1495b', roof: '#30638e', wall: '#fdf0d5',
    diffs: [
      { key: 'sun',     x: 0.86, y: 0.15, r: 0.070, label: 'sun turns pale' },
      { key: 'birds',   x: 0.30, y: 0.16, r: 0.070, label: 'one gull leaves' },
      { key: 'sail',    x: 0.24, y: 0.55, r: 0.080, label: 'sail loses its stripe' },
      { key: 'flag',    x: 0.62, y: 0.34, r: 0.060, label: 'pennant changes colour' },
      { key: 'lamp',    x: 0.90, y: 0.58, r: 0.065, label: 'harbour lamp goes out' },
      { key: 'crates',  x: 0.55, y: 0.84, r: 0.075, label: 'a crate vanishes' },
      { key: 'cat',     x: 0.12, y: 0.86, r: 0.065, label: 'the cat slips away' },
      { key: 'flowers', x: 0.76, y: 0.88, r: 0.070, label: 'market blooms change' },
    ],
  },
  {
    id: 'observatory', name: 'The Night Observatory', place: 'Brass, glass and starlight',
    time: 180, theme: 2,
    sky: ['#141b3d', '#232a5e', '#3d348b'], hill: '#2c2a4a', ground: '#232946',
    accent: '#f4d35e', roof: '#8ecae6', wall: '#e8e6df',
    diffs: [
      { key: 'moon',    x: 0.84, y: 0.16, r: 0.075, label: 'moon loses a crater' },
      { key: 'stars',   x: 0.22, y: 0.14, r: 0.080, label: 'a bright star fades' },
      { key: 'comet',   x: 0.52, y: 0.20, r: 0.080, label: 'comet tail shortens' },
      { key: 'window',  x: 0.40, y: 0.55, r: 0.060, label: 'a window goes dark' },
      { key: 'telescope', x: 0.66, y: 0.48, r: 0.080, label: 'telescope tilts' },
      { key: 'lamp',    x: 0.12, y: 0.62, r: 0.060, label: 'path lamp goes out' },
      { key: 'treefruit', x: 0.90, y: 0.70, r: 0.070, label: 'glow-fruit ripens' },
      { key: 'cat',     x: 0.30, y: 0.88, r: 0.065, label: 'the cat slips away' },
      { key: 'flowers', x: 0.58, y: 0.90, r: 0.070, label: 'moonflowers change' },
    ],
  },
  {
    id: 'alpine', name: 'Alpine Tea House', place: 'Snow, steam and pine smoke',
    time: 180, theme: 3,
    sky: ['#dff3ff', '#bfe3ff', '#fff1d6'], hill: '#8fb8d8', ground: '#eef6fb',
    accent: '#c0392b', roof: '#7a4a2b', wall: '#f7ead7',
    diffs: [
      { key: 'sun',     x: 0.14, y: 0.15, r: 0.070, label: 'sun turns pale' },
      { key: 'cloud',   x: 0.68, y: 0.12, r: 0.080, label: 'a cloud drifts away' },
      { key: 'smoke',   x: 0.58, y: 0.30, r: 0.075, label: 'chimney smoke thins' },
      { key: 'window',  x: 0.42, y: 0.58, r: 0.060, label: 'a window goes dark' },
      { key: 'sign',    x: 0.74, y: 0.62, r: 0.065, label: 'tea sign flips' },
      { key: 'treefruit', x: 0.16, y: 0.66, r: 0.075, label: 'pine cones change' },
      { key: 'snowman', x: 0.86, y: 0.84, r: 0.075, label: 'snowman loses scarf' },
      { key: 'cat',     x: 0.34, y: 0.88, r: 0.065, label: 'the cat slips away' },
      { key: 'lamp',    x: 0.06, y: 0.60, r: 0.060, label: 'path lamp goes out' },
    ],
  },
  {
    id: 'caravan', name: 'Desert Caravan Camp', place: 'Dunes at golden hour',
    time: 195, theme: 4,
    sky: ['#ffd9a0', '#ffb26b', '#ff8c69'], hill: '#e0a458', ground: '#eec27f',
    accent: '#9b2226', roof: '#ae2012', wall: '#fff3d6',
    diffs: [
      { key: 'sun',     x: 0.50, y: 0.20, r: 0.080, label: 'sun turns pale' },
      { key: 'birds',   x: 0.18, y: 0.16, r: 0.070, label: 'one bird leaves' },
      { key: 'flag',    x: 0.30, y: 0.40, r: 0.060, label: 'pennant changes colour' },
      { key: 'tentstripe', x: 0.62, y: 0.62, r: 0.085, label: 'tent stripe changes' },
      { key: 'camel',   x: 0.84, y: 0.76, r: 0.085, label: 'camel blanket changes' },
      { key: 'lamp',    x: 0.44, y: 0.78, r: 0.060, label: 'camp lamp goes out' },
      { key: 'crates',  x: 0.14, y: 0.86, r: 0.075, label: 'a crate vanishes' },
      { key: 'flowers', x: 0.70, y: 0.92, r: 0.070, label: 'desert blooms change' },
      { key: 'stars',   x: 0.88, y: 0.12, r: 0.070, label: 'first star fades' },
      { key: 'cat',     x: 0.54, y: 0.90, r: 0.060, label: 'the cat slips away' },
    ],
  },
  {
    id: 'library', name: 'The Moonlit Library', place: 'The final pair of pictures',
    time: 210, theme: 5,
    sky: ['#2b2118', '#3e2f23', '#57412c'], hill: '#4a3524', ground: '#6b4a2f',
    accent: '#e9c46a', roof: '#264653', wall: '#f1e3c6',
    diffs: [
      { key: 'moon',    x: 0.50, y: 0.18, r: 0.075, label: 'moon loses a crater' },
      { key: 'clock',   x: 0.16, y: 0.24, r: 0.070, label: 'clock hands move' },
      { key: 'lamp',    x: 0.86, y: 0.40, r: 0.065, label: 'reading lamp goes out' },
      { key: 'books',   x: 0.24, y: 0.58, r: 0.080, label: 'a book changes spine' },
      { key: 'globe',   x: 0.72, y: 0.66, r: 0.075, label: 'globe turns' },
      { key: 'window',  x: 0.50, y: 0.52, r: 0.070, label: 'a window goes dark' },
      { key: 'flowers', x: 0.10, y: 0.88, r: 0.070, label: 'vase blooms change' },
      { key: 'cat',     x: 0.62, y: 0.88, r: 0.070, label: 'the cat slips away' },
      { key: 'crates',  x: 0.90, y: 0.88, r: 0.070, label: 'a book crate vanishes' },
      { key: 'flag',    x: 0.36, y: 0.36, r: 0.060, label: 'bookmark pennant changes' },
    ],
  },
];

// Scoring: a find pays 100 plus 25 per streak step; mistakes and hints
// cost points (and mistakes also shave seconds), leftover time pays out.
export const SCORE = { find: 100, streakBonus: 25, wrong: -40, hint: -75, timeBonusPerSec: 2 };
export const HINTS_PER_LEVEL = 3;
export const WRONG_TIME_PENALTY = 5; // seconds shaved off the clock
