// Traduction complète (vi) : fiches des 162 pays et notes de visa. Chargée par donnees.js.
import d1 from './vi-1.js';
import d2 from './vi-2.js';
import d3 from './vi-3.js';
import d4, { VISAS as visas4 } from './vi-4.js';
import d5, { VISAS as visas5 } from './vi-5.js';
import d6, { VISAS as visas6 } from './vi-6.js';
import visas from './vi-visas.js';

export const DEST = { ...d1, ...d2, ...d3, ...d4, ...d5, ...d6 };
export const VISAS = { ...visas, ...visas4, ...visas5, ...visas6 };
