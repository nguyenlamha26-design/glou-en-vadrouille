// Traduction complète (vi) : fiches des 82 pays et notes de visa. Chargée par donnees.js.
import d1 from './vi-1.js';
import d2 from './vi-2.js';
import d3 from './vi-3.js';
import visas from './vi-visas.js';

export const DEST = { ...d1, ...d2, ...d3 };
export const VISAS = visas;
