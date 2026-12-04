// Données en direct, sans clé d'API. Chaque réponse est gardée quelques heures dans le navigateur
// (localStorage) pour aller vite et ménager les services gratuits.
//  - Wikipédia (fr) : photos, résumés, liens       https://fr.wikipedia.org
//  - REST Countries : langues, monnaie, population https://restcountries.com
//  - Open-Meteo : météo actuelle et prévisions     https://open-meteo.com
//  - ExchangeRate-API (open access) : taux du jour https://www.exchangerate-api.com

import { LANGUE, L } from './langue.js';

const HEURE = 3600e3;

async function avecCache(cle, dureeMs, charger) {
  const k = 'glou-v1:' + cle;
  try {
    const brut = localStorage.getItem(k);
    if (brut) {
      const { t, v } = JSON.parse(brut);
      if (Date.now() - t < dureeMs) return { valeur: v, quand: t };
    }
  } catch { /* stockage indisponible */ }
  const v = await charger();
  try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), v })); } catch { /* plein */ }
  return { valeur: v, quand: Date.now() };
}

async function json(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}

// Taux de change : base USD. { rates: { CAD: 1.38, ... }, maj: 'date du fournisseur' }
export function taux() {
  return avecCache('taux', 6 * HEURE, async () => {
    const d = await json('https://open.er-api.com/v6/latest/USD');
    if (d.result !== 'success') throw new Error('taux indisponibles');
    return { rates: d.rates, maj: d.time_last_update_utc };
  });
}

// Fiches pays : { FR: { capitale, population, langues, monnaies:[{code,nom,symbole}], fuseaux, conduite, indicatif } }
export function pays(codes) {
  const Lg = new Intl.DisplayNames([LANGUE], { type: 'language' }), M = new Intl.DisplayNames([LANGUE], { type: 'currency' });
  const fr = (f, c, secours) => { try { return f.of(c) || secours; } catch { return secours; } };
  return avecCache(`pays-${LANGUE}:` + codes.length, 7 * 24 * HEURE, async () => {
    const champs = 'cca2,capital,population,languages,currencies,timezones,car,idd,translations';
    // L'API restcountries.com redirige désormais sans en-tête CORS (inutilisable depuis un navigateur) :
    // on lit la base ouverte mledoze/countries (la même source), servie par jsDelivr.
    void champs;
    const tous = await json('https://cdn.jsdelivr.net/gh/mledoze/countries@master/countries.json');
    const liste = tous.filter(p => codes.includes(p.cca2));
    const out = {};
    for (const p of liste) {
      out[p.cca2] = {
        nomFr: p.translations?.fra?.common,
        capitale: (p.capital || []).join(', '),
        population: p.population,
        langues: Object.entries(p.languages || {}).map(([c, n]) => fr(Lg, c, n)),
        monnaies: Object.entries(p.currencies || {}).map(([code, m]) => ({ code, nom: fr(M, code, m.name), symbole: m.symbol })),
        fuseaux: p.timezones || [],
        conduite: p.car?.side,
        indicatif: p.idd?.root ? p.idd.root + ((p.idd.suffixes || []).length === 1 ? p.idd.suffixes[0] : '') : '',
      };
    }
    return out;
  });
}

// Photos principales de toutes les cartes en une seule requête : { 'Titre': { img, url } }
export function photos(titres) {
  return avecCache('photos:' + titres.length, 3 * 24 * HEURE, async () => {
    const out = {};
    for (let i = 0; i < titres.length; i += 50) {
      const lot = titres.slice(i, i + 50);
      const url = 'https://fr.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1'
        + '&prop=pageimages|info&inprop=url&piprop=thumbnail&pithumbsize=900&pilimit=50&titles='
        + encodeURIComponent(lot.join('|'));
      const d = await json(url);
      const alias = {};
      for (const n of d.query?.normalized || []) alias[n.to] = n.from;
      for (const r of d.query?.redirects || []) alias[r.to] = alias[r.from] || r.from;
      for (const p of Object.values(d.query?.pages || {})) {
        const origine = alias[p.title] || p.title;
        if (p.missing !== undefined) continue;
        out[origine] = { img: p.thumbnail?.source || null, url: p.fullurl };
      }
    }
    return out;
  });
}

// Résumé d'un article : { titre, texte, img, url }
// Les titres sont ceux de Wikipédia en français. En anglais ou en vietnamien, on suit le lien interlangue
// vers l'article équivalent ; s'il n'existe pas, on garde le résumé français.
async function resumeSur(wiki, titre) {
  const d = await json(`https://${wiki}.wikipedia.org/api/rest_v1/page/summary/` + encodeURIComponent(titre.replace(/ /g, '_')));
  return {
    titre: d.title, texte: d.extract || '', langue: wiki,
    img: d.thumbnail?.source || null,
    url: d.content_urls?.desktop?.page || `https://${wiki}.wikipedia.org/wiki/` + encodeURIComponent(titre),
  };
}
export async function titreTraduit(titre) {
  if (LANGUE === 'fr') return titre;
  const { valeur } = await avecCache(`lien-${LANGUE}:` + titre, 14 * 24 * HEURE, async () => {
    const d = await json(`https://fr.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=langlinks&lllang=${LANGUE}&titles=` + encodeURIComponent(titre));
    const p = Object.values(d.query?.pages || {})[0];
    return p?.langlinks?.[0]?.['*'] || null;
  });
  return valeur;
}
export async function resume(titre) {
  const { valeur } = await avecCache(`resume3-${LANGUE}:` + titre, 3 * 24 * HEURE, async () => {
    if (LANGUE !== 'fr') {
      try { const t = await titreTraduit(titre); if (t) return await resumeSur(LANGUE, t); } catch { /* on retombe sur le français */ }
    }
    return resumeSur('fr', titre);
  });
  return valeur;
}

// Météo actuelle de toutes les destinations en une requête : [{ t, code, jour }]
export function meteoToutes(dests) {
  return avecCache('meteo-toutes:' + dests.length, HEURE, async () => {
    const lat = dests.map(d => d.lat).join(','), lon = dests.map(d => d.lon).join(',');
    const d = await json(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&timezone=auto`);
    const liste = Array.isArray(d) ? d : [d];
    const out = {};
    dests.forEach((dest, i) => {
      const c = liste[i]?.current;
      if (c) out[dest.id] = { t: Math.round(c.temperature_2m), code: c.weather_code, jour: c.is_day, heure: c.time };
    });
    return out;
  });
}

// Prévisions sur 7 jours d'une destination
export async function meteo7(d) {
  const { valeur } = await avecCache('meteo7:' + d.id, 3 * HEURE, async () => {
    const r = await json(`https://api.open-meteo.com/v1/forecast?latitude=${d.lat}&longitude=${d.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7`);
    return r.daily.time.map((jour, i) => ({
      jour, code: r.daily.weather_code[i], max: Math.round(r.daily.temperature_2m_max[i]),
      min: Math.round(r.daily.temperature_2m_min[i]), pluie: r.daily.precipitation_probability_max?.[i],
    }));
  });
  return valeur;
}

// Codes météo de l'OMM (utilisés par Open-Meteo)
export function temps(code) {
  if (code === 0) return ['☀️', L('Ciel dégagé', 'Clear sky', 'Trời quang')];
  if (code <= 2) return ['🌤️', L('Peu nuageux', 'Partly cloudy', 'Ít mây')];
  if (code === 3) return ['☁️', L('Couvert', 'Overcast', 'Nhiều mây')];
  if (code <= 48) return ['🌫️', L('Brouillard', 'Fog', 'Sương mù')];
  if (code <= 57) return ['🌦️', L('Bruine', 'Drizzle', 'Mưa phùn')];
  if (code <= 67) return ['🌧️', L('Pluie', 'Rain', 'Mưa')];
  if (code <= 77) return ['❄️', L('Neige', 'Snow', 'Tuyết')];
  if (code <= 82) return ['🌦️', L('Averses', 'Showers', 'Mưa rào')];
  if (code <= 86) return ['🌨️', L('Averses de neige', 'Snow showers', 'Mưa tuyết')];
  return ['⛈️', L('Orages', 'Thunderstorms', 'Dông')];
}
