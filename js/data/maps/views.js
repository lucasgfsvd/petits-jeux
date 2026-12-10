// The two maps of the geography game and the parts of them a round can show.
// A view lists the places it must show whole; the map then fills the screen
// around them (js/mechanics/geo/map.js), so a smaller view is a zoom: its
// places look bigger and smaller ones become big enough to ask.
// insets: shapes drawn apart in a frame (and touched anywhere in it).
import { EUROPE } from './europe.js';
import { US } from './us.js';

export const MAPS = {
  eu: {
    data: EUROPE,
    insets: [],
    views: {
      all: ['IS', 'NO', 'FI', 'PT', 'ES', 'GR', 'UA'],
      west: ['ES', 'PT', 'FR', 'GB', 'IE', 'BE', 'NL', 'CH', 'IT'],
      south: ['ES', 'PT', 'FR', 'IT', 'GR'],
      north: ['IS', 'NO', 'SE', 'FI', 'DK', 'EE', 'LV', 'LT'],
      east: ['PL', 'UA', 'BY', 'RO', 'BG', 'HU', 'CZ', 'SK', 'AT', 'GR', 'RS', 'HR', 'BA'],
      middle: ['NL', 'BE', 'LU', 'CH', 'AT', 'CZ', 'DK'],
    },
  },
  us: {
    data: US,
    insets: ['AK', 'HI'],
    views: {
      all: [],
      west: ['WA', 'OR', 'CA', 'NV', 'ID', 'MT', 'WY', 'UT', 'CO', 'AZ', 'NM'],
      middle: ['ND', 'SD', 'NE', 'KS', 'OK', 'TX', 'MN', 'IA', 'MO', 'AR', 'LA'],
      east: ['WI', 'MI', 'IL', 'IN', 'OH', 'KY', 'TN', 'MS', 'AL', 'GA', 'FL', 'SC', 'NC', 'VA', 'WV', 'PA', 'NY'],
      northeast: ['ME', 'NH', 'VT', 'MA', 'RI', 'CT', 'NY', 'NJ', 'PA', 'DE', 'MD'],
    },
  },
};

// Per level: the views a round may show (Europe and the US take turns) and
// how deep inside a place a fingertip must fit (px on screen) for it to be
// asked; smaller places still answer to a touch, they are just not asked.
export const LEVELS = [
  { eu: ['west', 'east'], us: ['all'], depth: 30 },
  { eu: ['all', 'north', 'west', 'south'], us: ['all'], depth: 26 },
  { eu: ['west', 'north', 'south', 'east'], us: ['west', 'all', 'middle', 'east'], depth: 22 },
  { eu: ['west', 'north', 'east', 'south'], us: ['west', 'middle', 'east', 'all'], depth: 20 },
  { eu: ['middle', 'west', 'north', 'east'], us: ['northeast', 'west', 'middle', 'east'], depth: 18 },
  { eu: ['middle', 'east', 'north', 'west', 'south'], us: ['northeast', 'east', 'middle', 'west'], depth: 16 },
];
