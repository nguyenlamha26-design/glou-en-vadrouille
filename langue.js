// Langue du site : français, anglais ou vietnamien.
// Ordre de priorité : ?lang= dans l'adresse, puis le choix mémorisé, puis la langue du navigateur.
// Changer de langue recharge la page (tout le contenu est alors servi dans la nouvelle langue).

export const LANGUES = [
  { id: 'fr', nom: 'Français', court: 'FR', locale: 'fr-CA' },
  { id: 'en', nom: 'English', court: 'EN', locale: 'en-CA' },
  { id: 'vi', nom: 'Tiếng Việt', court: 'VI', locale: 'vi-VN' },
];
const IDS = LANGUES.map(l => l.id);

function choisir() {
  const url = new URLSearchParams(location.search).get('lang');
  if (IDS.includes(url)) { try { localStorage.setItem('glou-langue', url); } catch { /* privé */ } return url; }
  try { const m = localStorage.getItem('glou-langue'); if (IDS.includes(m)) return m; } catch { /* privé */ }
  const nav = (navigator.languages || [navigator.language || 'fr']).map(x => x.slice(0, 2).toLowerCase()).find(x => IDS.includes(x));
  return nav || 'fr';
}

export const LANGUE = choisir();
export const LOCALE = LANGUES.find(l => l.id === LANGUE).locale;

// L('français', 'English', 'tiếng Việt') : renvoie le texte dans la langue du site.
export const L = (fr, en, vi) => ({ fr, en, vi })[LANGUE] ?? fr;

export function changerLangue(id) {
  if (!IDS.includes(id) || id === LANGUE) return;
  try { localStorage.setItem('glou-langue', id); } catch { /* privé */ }
  const u = new URL(location.href);
  u.searchParams.set('lang', id);
  location.href = u.toString();
}
