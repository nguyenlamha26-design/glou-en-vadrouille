// Traduction complète (en) : fiches des 112 pays et notes de visa. Chargée par donnees.js.
import d1 from './en-1.js';
import d2 from './en-2.js';
import d3 from './en-3.js';
import d4, { VISAS as visas4 } from './en-4.js';
import visas from './en-visas.js';

export const DEST = { ...d1, ...d2, ...d3, ...d4 };
export const VISAS = { ...visas, ...visas4 };
