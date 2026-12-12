// Traduction complète (vi) : fiches des 200 destinations et notes de visa. Chargée par donnees.js.
import d1 from './vi-1.js';
import d2 from './vi-2.js';
import d3 from './vi-3.js';
import d4, { VISAS as visas4 } from './vi-4.js';
import d5, { VISAS as visas5 } from './vi-5.js';
import d6, { VISAS as visas6 } from './vi-6.js';
import d7, { VISAS as visas7 } from './vi-7.js';
import d8, { VISAS as visas8 } from './vi-8.js';
import visas from './vi-visas.js';

export const DEST = { ...d1, ...d2, ...d3, ...d4, ...d5, ...d6, ...d7, ...d8 };
export const VISAS = { ...visas, ...visas4, ...visas5, ...visas6, ...visas7, ...visas8 };
