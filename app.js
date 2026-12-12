import { DESTINATIONS, INTERETS, REGIONS, DEPARTS, PASSEPORTS, DEVISES, STATUTS_VISA, visaPour, MOIS, MOIS_COURT, VIGILANCE, EAU } from './donnees.js';
import { LANGUE, LANGUES, LOCALE, L, changerLangue } from './langue.js';
const NB = DESTINATIONS.length;
import * as src from './sources.js';
import { Mascotte, svgGlou } from './mascotte.js';
import { PAGE } from './textes-page.js';

// ---------- Outils ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const drapeau = iso => String.fromCodePoint(...[...iso].map(c => 127397 + c.charCodeAt(0)));
const parId = Object.fromEntries(DESTINATIONS.map(d => [d.id, d]));
const nombre = n => new Intl.NumberFormat(LOCALE).format(n);
const wikiLien = (t, wiki = 'fr') => `https://${wiki}.wikipedia.org/wiki/` + encodeURIComponent(t.replace(/ /g, '_'));
const DP = L(' : ', ': ', ': '); // deux-points : espace avant en français seulement
const heures = h => new Intl.NumberFormat(LOCALE, { maximumFractionDigits: h < 10 ? 1 : 0 }).format(h);

// ---------- État (mémorisé dans le navigateur) ----------
const DEFAUT = { passeport: 'CA', depart: 'montreal', devise: 'CAD', mois: new Date().getMonth(), jours: 10, budget: 100,
  interets: [], filtres: [], valise: [], comparer: [], tampons: [] };
let etat;
try { etat = { ...DEFAUT, ...JSON.parse(localStorage.getItem('glou-etat') || '{}') }; } catch { etat = { ...DEFAUT }; }
const sauver = () => { try { localStorage.setItem('glou-etat', JSON.stringify(etat)); } catch { /* privé */ } };

const live = { rates: null, ratesMaj: null, pays: {}, photos: {}, meteo: {}, meteoQuand: null, erreurs: [] };

// ---------- Argent ----------
const tauxDe = cur => live.rates?.[cur] ?? DEVISES[cur]?.secours ?? null;
function argent(usd, cur = etat.devise) {
  let v = usd * tauxDe(cur);
  v = cur === 'VND' ? Math.round(v / 10000) * 10000 : v > 1000 ? Math.round(v / 10) * 10 : Math.round(v);
  return new Intl.NumberFormat(LOCALE, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(v);
}

// ---------- Trajet ----------
function km(a, b) {
  const R = 6371, r = x => x * Math.PI / 180;
  const dLat = r(b.lat - a.lat), dLon = r(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
function trajet(d) {
  const k = km(DEPARTS[etat.depart], d);
  if (k < 400) return { km: k, h: 0, prix: 0, texte: L('Train ou voiture', 'Train or car', 'Tàu hỏa hoặc ô tô') };
  let h = k / 800 + .8;
  if (k > 7500) h += 2; // escale probable
  const prix = Math.round((140 + k * .085) / 50) * 50; // aller-retour, ordre de grandeur en USD
  return { km: k, h, prix, texte: L(`≈ ${heures(h)} h de vol`, `≈ ${heures(h)} h flight`, `≈ ${heures(h)} giờ bay`) };
}

// ---------- Calcul du classement ----------
const POIDS = { interets: .36, budget: .2, saison: .16, visa: .1, vol: .1, securite: .08 };
const FILTRES = [
  { id: 'visa', label: L('Sans visa à demander', 'No visa to apply for', 'Không phải xin thị thực'), emoji: '🛂', ok: e => ['H', 'L', 'A'].includes(e.v.code) },
  { id: 'budget', label: L('Dans mon budget', 'Within my budget', 'Vừa túi tiền'), emoji: '💰', ok: e => etat.budget >= e.d.budget[0] },
  { id: 'saison', label: L('Bonne saison', 'Good season', 'Đúng mùa đẹp'), emoji: '🌞', ok: e => e.d.mois[etat.mois] !== '-' },
  { id: 'vol', label: L('Moins de 8 h de vol', 'Under 8 h of flying', 'Bay dưới 8 giờ'), emoji: '✈️', ok: e => e.vol.h <= 8 },
  { id: 'fr', label: L('On y parle français', 'French is spoken', 'Có nói tiếng Pháp'), emoji: '🥐', ok: e => e.d.fr >= 1 },
  { id: 'prudence', label: L('Sans zone à éviter', 'No areas to avoid', 'Không có vùng cần tránh'), emoji: '🛟', ok: e => e.d.vig < 3 },
];

function evaluer(d) {
  const v = visaPour(d.id, etat.passeport);
  const vol = trajet(d);
  const s = {};
  const idx = etat.interets.map(id => INTERETS.findIndex(i => i.id === id));
  s.interets = idx.length ? idx.reduce((a, i) => a + d.int[i], 0) / idx.length / 5 : d.int.reduce((a, b) => a + b, 0) / (d.int.length * 5);
  const [r, c] = d.budget, B = etat.budget;
  s.budget = B >= c ? 1 : B >= r ? .65 + .35 * (B - r) / (c - r) : .65 * Math.pow(B / r, 2.2);
  const m = d.mois[etat.mois];
  s.saison = m === 'B' ? 1 : m === 'o' ? .6 : .15;
  s.visa = v.facilite;
  s.vol = vol.h === 0 ? 1 : Math.max(.15, 1 - vol.km / 17000) * (1 - Math.min(.5, (vol.h * 2) / (etat.jours * 24) * 3));
  s.securite = { 1: 1, 2: .82, 3: .5, 4: .1 }[d.vig];
  const score = Object.entries(POIDS).reduce((a, [k, w]) => a + w * s[k], 0);
  const e = { d, v, vol, s, score, match: Math.round(score * 100) };
  e.visible = etat.filtres.every(f => FILTRES.find(x => x.id === f).ok(e));
  return e;
}
const classement = () => DESTINATIONS.map(evaluer).sort((a, b) => b.score - a.score);

function raisons(e) {
  const out = [];
  const choisis = etat.interets.map(id => INTERETS.findIndex(i => i.id === id)).filter(i => e.d.int[i] >= 4)
    .sort((a, b) => e.d.int[b] - e.d.int[a]).slice(0, 2);
  (choisis.length ? choisis : e.d.int.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]))
    .forEach(i => out.push(['bon', `${INTERETS[i].emoji} ${INTERETS[i].label}`]));
  const m = e.d.mois[etat.mois];
  if (m === 'B') out.push(['bon', L(`🌞 Idéal en ${MOIS[etat.mois]}`, `🌞 Ideal in ${MOIS[etat.mois]}`, `🌞 Lý tưởng vào ${MOIS[etat.mois]}`)]);
  else if (m === '-') out.push(['mauvais', L(`🌧️ Pas idéal en ${MOIS[etat.mois]}`, `🌧️ Not ideal in ${MOIS[etat.mois]}`, `🌧️ Không lý tưởng vào ${MOIS[etat.mois]}`)]);
  if (e.s.budget >= .99) out.push(['bon', L('💰 Dans ton budget', '💰 Within your budget', '💰 Vừa túi tiền')]);
  else if (e.s.budget < .5) out.push(['mauvais', L('💸 Au-dessus de ton budget', '💸 Over your budget', '💸 Vượt ngân sách')]);
  if (e.d.fr >= 1) out.push(['bon', L('🥐 Francophone', '🥐 French-speaking', '🥐 Nói tiếng Pháp')]);
  return out.slice(0, 4);
}

// ---------- Rendu : profil ----------
function rendreProfil() {
  $('[data-passeports]').innerHTML = PASSEPORTS.map(p => `
    <button type="button" class="passeport ${p.id === etat.passeport ? 'actif' : ''}" data-passeport="${p.id}" aria-pressed="${p.id === etat.passeport}">
      <span class="pp-drapeau">${p.drapeau}</span><span>${p.nom}</span></button>`).join('');
  $('[data-depart]').innerHTML = Object.entries(DEPARTS).map(([id, v]) => `<option value="${id}" ${id === etat.depart ? 'selected' : ''}>${v.nom}</option>`).join('');
  $('[data-devise]').innerHTML = Object.entries(DEVISES).map(([id, v]) => `<option value="${id}" ${id === etat.devise ? 'selected' : ''}>${id} — ${v.nom}</option>`).join('');
  $('[data-mois]').innerHTML = MOIS.map((m, i) => `<option value="${i}" ${i === etat.mois ? 'selected' : ''}>${L('En ' + m, 'In ' + m, 'Vào ' + m)}</option>`).join('');
  $('[data-jours]').value = etat.jours;
  $('[data-budget]').value = etat.budget;
  $('[data-interets]').innerHTML = INTERETS.map(i => `
    <button type="button" class="puce ${etat.interets.includes(i.id) ? 'actif' : ''}" data-interet="${i.id}" aria-pressed="${etat.interets.includes(i.id)}">${i.emoji} ${i.label}</button>`).join('');
  $('[data-filtres]').innerHTML = FILTRES.map(f => `
    <button type="button" class="puce filtre ${etat.filtres.includes(f.id) ? 'actif' : ''}" data-filtre="${f.id}" aria-pressed="${etat.filtres.includes(f.id)}">${f.emoji} ${f.label}</button>`).join('');
  rendreValeurs();
}
function rendreValeurs() {
  $('[data-jours-val]').textContent = L(`${etat.jours} jours`, `${etat.jours} days`, `${etat.jours} ngày`);
  const niveau = etat.budget < 50 ? L('sac à dos', 'backpacker', 'phượt') : etat.budget < 110 ? L('futé', 'savvy', 'tiết kiệm') : etat.budget < 200 ? L('confort', 'comfort', 'thoải mái') : L('grand luxe', 'luxury', 'sang trọng');
  $('[data-budget-val]').textContent = `${argent(etat.budget)} (${niveau})`;
}

// ---------- Rendu : cartes ----------
function photoDe(d) { return live.photos[d.photo]?.img || null; }
function imageHtml(d, classe = '') {
  const img = photoDe(d);
  return img
    ? `<img class="${classe}" src="${esc(img)}" alt="${esc(d.photo)}, ${esc(d.nom)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'sans-photo',textContent:'${drapeau(d.iso)}'}))">`
    : `<span class="sans-photo ${classe}" aria-hidden="true">${drapeau(d.iso)}</span>`;
}
function meteoHtml(d) {
  const m = live.meteo[d.id];
  if (!m) return '';
  const [ic, txt] = src.temps(m.code);
  return `<span class="meteo" title="${L('Maintenant à', 'Now in', 'Hiện tại ở')} ${esc(d.ville)}${DP}${txt}">${m.jour === 0 && m.code <= 2 ? '🌙' : ic} ${m.t}°</span>`;
}
function carteHtml(e, rang, grand = false) {
  const { d, v, vol } = e;
  const total = [d.budget[0] * etat.jours, d.budget[1] * etat.jours];
  const dansValise = etat.valise.includes(d.id), compare = etat.comparer.includes(d.id);
  return `
  <li class="carte ${grand ? 'grand' : ''} ${rang <= 3 ? 'medaille-' + rang : ''}" style="--c:${REGIONS[d.region].couleur}">
    <div class="carte-photo">
      ${imageHtml(d)}
      <span class="rang" aria-label="${L('Rang', 'Rank', 'Hạng')} ${rang}">${rang <= 3 ? ['🥇', '🥈', '🥉'][rang - 1] : '#' + rang}</span>
      <span class="match" title="${L('Correspondance avec ton profil', 'Match with your profile', 'Mức phù hợp với hồ sơ của bạn')}"><strong>${e.match}</strong> %</span>
      ${meteoHtml(d)}
      ${etat.tampons.includes(d.id) ? '<span class="tampon-mini" title="' + L('Déjà tamponné dans ton passeport', 'Already stamped in your passport', 'Đã đóng dấu trong hộ chiếu') + '">🛂</span>' : ''}
    </div>
    <div class="carte-corps">
      <h3><span class="drapeau">${drapeau(d.iso)}</span> ${esc(d.nom)}</h3>
      <p class="lieu">${esc(d.ville)} · ${REGIONS[d.region].nom}</p>
      <p class="pitch">${esc(d.pitch)}</p>
      <ul class="raisons">${raisons(e).map(([c, t]) => `<li class="${c}">${t}</li>`).join('')}</ul>
      <dl class="chiffres">
        <div><dt>${L('Sur place', 'On site', 'Tại chỗ')} (${etat.jours} ${L('j', 'd', 'ngày')})</dt><dd>${argent(total[0])} – ${argent(total[1])}</dd></div>
        <div><dt>${L('Trajet', 'Getting there', 'Di chuyển')}</dt><dd>${vol.h ? `${vol.texte.replace('≈ ', '')} · ≈ ${argent(vol.prix)}` : vol.texte}</dd></div>
        <div><dt>Visa ${PASSEPORTS.find(p => p.id === etat.passeport).drapeau}</dt><dd><span class="pill ${v.classe}">${v.emoji} ${v.label}</span></dd></div>
      </dl>
      <div class="actions">
        <button class="btn btn-or petit" data-fiche="${d.id}">${L('Voir la fiche', 'See details', 'Xem chi tiết')}</button>
        <button class="icone ${dansValise ? 'actif' : ''}" data-valise="${d.id}" aria-pressed="${dansValise}" title="${dansValise ? L('Retirer de ma valise', 'Remove from my suitcase', 'Bỏ khỏi vali') : L('Ajouter à ma valise', 'Add to my suitcase', 'Thêm vào vali')}">${dansValise ? '❤️' : '♡'}</button>
        <button class="icone ${compare ? 'actif' : ''}" data-comparer="${d.id}" aria-pressed="${compare}" title="${L('Comparer', 'Compare', 'So sánh')}">⇄</button>
      </div>
    </div>
  </li>`;
}

let combien = 12;
function rendreClassement() {
  const tous = classement();
  const liste = tous.filter(e => e.visible);
  const caches = tous.length - liste.length;
  const p = PASSEPORTS.find(x => x.id === etat.passeport);
  $('[data-resume-classement]').innerHTML = liste.length
    ? (() => {
      const pour = etat.interets.map(i => INTERETS.find(x => x.id === i).label.toLowerCase()).join(', ');
      return L(`Passeport ${p.drapeau} ${p.nom}, départ de ${DEPARTS[etat.depart].nom}, ${etat.jours} jours en ${MOIS[etat.mois]}${pour ? ', pour : ' + pour : ''}.`,
        `${p.drapeau} ${p.nom} passport, leaving from ${DEPARTS[etat.depart].nom}, ${etat.jours} days in ${MOIS[etat.mois]}${pour ? ', for: ' + pour : ''}.`,
        `Hộ chiếu ${p.drapeau} ${p.nom}, khởi hành từ ${DEPARTS[etat.depart].nom}, ${etat.jours} ngày vào ${MOIS[etat.mois]}${pour ? ', cho: ' + pour : ''}.`);
    })()
      + (caches ? ` <span class="note">${L(`${caches} destination${caches > 1 ? 's' : ''} masquée${caches > 1 ? 's' : ''} par tes exigences.`, `${caches} destination${caches > 1 ? 's' : ''} hidden by your requirements.`, `${caches} điểm đến bị ẩn do yêu cầu của bạn.`)}</span>` : '')
    : '';
  if (!liste.length) {
    $('[data-podium]').innerHTML = `<div class="vide">${svgGlou()}<p>${L('Oups, aucune destination ne passe toutes tes exigences. Retire un filtre ou augmente un peu le budget !', 'Oops, no destination meets all your requirements. Remove a filter or raise your budget a little!', 'Ôi, không điểm đến nào đáp ứng hết yêu cầu của bạn. Hãy bỏ bớt một bộ lọc hoặc tăng ngân sách một chút nhé!')}</p></div>`;
    $('[data-grille]').innerHTML = ''; $('[data-voir-plus]').hidden = true; return;
  }
  $('[data-podium]').innerHTML = `<ol class="podium-liste">${liste.slice(0, 3).map((e, i) => carteHtml(e, i + 1, true)).join('')}</ol>`;
  $('[data-grille]').innerHTML = liste.slice(3, combien).map((e, i) => carteHtml(e, i + 4)).join('');
  $('[data-voir-plus]').hidden = liste.length <= combien;
  $('[data-voir-plus]').textContent = L(`Voir les ${liste.length - combien} autres destinations`, `See the other ${liste.length - combien} destinations`, `Xem ${liste.length - combien} điểm đến khác`);
}

// ---------- Palmarès ----------
let ongletActif = 'budget';
function palmaresListe() {
  const m = MOIS[etat.mois];
  const base = [
    { id: 'budget', emoji: '💰', label: L('Petit budget', 'Low budget', 'Ít tiền'), val: e => -e.d.budget[0], aff: e => L(`dès ${argent(e.d.budget[0])} / jour`, `from ${argent(e.d.budget[0])} / day`, `từ ${argent(e.d.budget[0])} / ngày`) },
    { id: 'visa', emoji: '🛂', label: L('Sans visa pour toi', 'Visa-free for you', 'Miễn thị thực cho bạn'), filtre: e => ['H', 'L', 'A'].includes(e.v.code), val: e => e.score, aff: e => `${e.v.emoji} ${e.v.label}` },
    { id: 'saison', emoji: '🌞', label: L(`Parfait en ${m}`, `Perfect in ${m}`, `Tuyệt vời vào ${m}`), filtre: e => e.d.mois[etat.mois] === 'B', val: e => e.score, aff: e => L(`${e.match} % pour toi`, `${e.match}% for you`, `${e.match}% hợp với bạn`) },
    { id: 'vol', emoji: '✈️', label: L('Au plus près', 'Closest', 'Gần nhất'), val: e => -e.vol.km, aff: e => `${nombre(e.vol.km)} km · ${e.vol.texte}` },
    { id: 'chaud', emoji: '🌡️', label: L('Chaud en ce moment', 'Warm right now', 'Đang ấm áp'), filtre: e => live.meteo[e.d.id], val: e => live.meteo[e.d.id].t, aff: e => `${src.temps(live.meteo[e.d.id].code)[0]} ${live.meteo[e.d.id].t} °C ${L('à', 'in', 'ở')} ${e.d.ville}` },
    { id: 'fr', emoji: '🥐', label: L('En français', 'In French', 'Bằng tiếng Pháp'), filtre: e => e.d.fr >= 1, val: e => e.d.fr * 10 + e.score, aff: e => e.d.fr === 2 ? L('Langue officielle', 'Official language', 'Ngôn ngữ chính thức') : L('Très répandu', 'Widely spoken', 'Rất phổ biến') },
  ];
  const parInteret = INTERETS.map((it, i) => ({ id: 'int-' + it.id, emoji: it.emoji, label: it.label,
    val: e => e.d.int[i] * 10 + e.s.saison * 2 + e.score, aff: e => '★'.repeat(e.d.int[i]) + '☆'.repeat(5 - e.d.int[i]) }));
  return [...base.slice(0, 1), ...parInteret.slice(0, 4), ...base.slice(1), ...parInteret.slice(4)];
}
function rendrePalmares() {
  const themes = palmaresListe();
  if (!themes.find(t => t.id === ongletActif)) ongletActif = themes[0].id;
  $('[data-onglets]').innerHTML = themes.map(t => `<button role="tab" class="onglet ${t.id === ongletActif ? 'actif' : ''}" aria-selected="${t.id === ongletActif}" data-onglet="${t.id}">${t.emoji} ${t.label}</button>`).join('');
  const t = themes.find(x => x.id === ongletActif);
  const liste = classement().filter(e => e.d.vig < 4 && (!t.filtre || t.filtre(e))).sort((a, b) => t.val(b) - t.val(a)).slice(0, 10);
  if (!liste.length) { $('[data-palmares]').innerHTML = `<p class="vide-petit">${L('Rien pour l’instant ici (les données en direct arrivent peut-être encore).', 'Nothing here yet (the live data may still be loading).', 'Chưa có gì ở đây (dữ liệu trực tiếp có thể vẫn đang tải).')}</p>`; return; }
  const vals = liste.map(t.val), max = Math.max(...vals), min = Math.min(...vals);
  $('[data-palmares]').innerHTML = `<ol class="top10">${liste.map((e, i) => {
    const largeur = max === min ? 100 : 25 + 75 * (t.val(e) - min) / (max - min);
    return `<li style="--c:${REGIONS[e.d.region].couleur}">
      <span class="top-rang">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>
      <span class="top-vignette">${imageHtml(e.d)}</span>
      <button class="top-nom" data-fiche="${e.d.id}">${drapeau(e.d.iso)} ${esc(e.d.nom)}</button>
      <span class="top-barre"><span style="width:${largeur}%"></span></span>
      <span class="top-val">${t.aff(e)}</span>
    </li>`;
  }).join('')}</ol>`;
}

// ---------- Comparateur ----------
function rendreComparateur() {
  const n = etat.comparer.length;
  const pastille = $('[data-nb-comparer]');
  pastille.hidden = !n; pastille.textContent = n;
  if (!n) {
    $('[data-comparateur]').innerHTML = `<p class="vide-petit">${L('Aucune destination à comparer pour l’instant. Clique sur ⇄ sur une carte.', 'Nothing to compare yet. Click ⇄ on a card.', 'Chưa có điểm đến nào để so sánh. Hãy bấm ⇄ trên một thẻ.')}</p>`;
    return;
  }
  const es = etat.comparer.map(id => evaluer(parId[id]));
  const meilleur = (f, plusGrand = true) => { const v = es.map(f); const b = plusGrand ? Math.max(...v) : Math.min(...v); return v.map(x => x === b && es.length > 1); };
  const lignes = [
    [L('Correspondance', 'Match', 'Mức phù hợp'), es.map(e => `<strong>${e.match} %</strong>`), meilleur(e => e.match)],
    [L(`Sur place (${etat.jours} j)`, `On site (${etat.jours} d)`, `Tại chỗ (${etat.jours} ngày)`), es.map(e => `${argent(e.d.budget[0] * etat.jours)} – ${argent(e.d.budget[1] * etat.jours)}`), meilleur(e => e.d.budget[0], false)],
    [L('Vol aller-retour', 'Round-trip flight', 'Vé máy bay khứ hồi'), es.map(e => e.vol.h ? `≈ ${argent(e.vol.prix)}<br><small>${e.vol.texte}</small>` : e.vol.texte), meilleur(e => e.vol.km, false)],
    [L('Visa', 'Visa', 'Thị thực'), es.map(e => `<span class="pill ${e.v.classe}">${e.v.emoji} ${e.v.label}</span>`), meilleur(e => e.v.facilite)],
    [L(`En ${MOIS[etat.mois]}`, `In ${MOIS[etat.mois]}`, `Vào ${MOIS[etat.mois]}`), es.map(e => ({ B: L('🌞 Idéal', '🌞 Ideal', '🌞 Lý tưởng'), o: L('🙂 Possible', '🙂 Fine', '🙂 Được'), '-': L('🌧️ À éviter', '🌧️ Avoid', '🌧️ Nên tránh') })[e.d.mois[etat.mois]]), meilleur(e => e.s.saison)],
    [L('Météo maintenant', 'Weather now', 'Thời tiết hiện tại'), es.map(e => meteoHtml(e.d) || '—'), es.map(() => false)],
    ...INTERETS.map((it, i) => [`${it.emoji} ${it.label}`, es.map(e => `<span class="etoiles-note" aria-label="${e.d.int[i]} / 5">${'★'.repeat(e.d.int[i])}<span>${'★'.repeat(5 - e.d.int[i])}</span></span>`), meilleur(e => e.d.int[i])]),
    [L('Vigilance', 'Safety', 'An ninh'), es.map(e => `<span class="pill ${VIGILANCE[e.d.vig].classe}">${VIGILANCE[e.d.vig].label}</span>`), meilleur(e => e.d.vig, false)],
    [L('Français', 'French', 'Tiếng Pháp'), es.map(e => [L('Peu parlé', 'Rarely spoken', 'Ít dùng'), L('Très répandu', 'Widely spoken', 'Rất phổ biến'), L('Langue officielle', 'Official language', 'Ngôn ngữ chính thức')][e.d.fr]), meilleur(e => e.d.fr)],
    [L('Eau du robinet', 'Tap water', 'Nước máy'), es.map(e => `${EAU[e.d.eau].emoji} ${EAU[e.d.eau].label}`), meilleur(e => ({ oui: 2, selon: 1, non: 0 })[e.d.eau])],
    [L('Urgences', 'Emergencies', 'Khẩn cấp'), es.map(e => esc(e.d.urgence)), es.map(() => false)],
  ];
  $('[data-comparateur]').innerHTML = `<div class="table-defile"><table class="comparer">
    <thead><tr><th></th>${es.map(e => `<th scope="col"><div class="comp-tete">${imageHtml(e.d)}<span>${drapeau(e.d.iso)} ${esc(e.d.nom)}</span>
      <span class="comp-actions"><button class="lien" data-fiche="${e.d.id}">${L('Fiche', 'Details', 'Chi tiết')}</button> · <button class="lien" data-comparer="${e.d.id}">${L('Retirer', 'Remove', 'Bỏ')}</button></span></div></th>`).join('')}</tr></thead>
    <tbody>${lignes.map(([t, vals, best]) => `<tr><th scope="row">${t}</th>${vals.map((v, i) => `<td class="${best[i] ? 'meilleur' : ''}">${v}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

// ---------- Lexique ----------
function rendreLexique() {
  const mots = {
    fr: [
      ['🛂', 'Visa', 'Permission d’entrer dans un pays, collée dans le passeport ou envoyée par courriel (e-visa). Certains s’obtiennent à l’aéroport d’arrivée.'],
      ['📲', 'Autorisation électronique', 'eTA, ESTA, ETA, K-ETA, NZeTA… Ce n’est pas un visa : un formulaire en ligne, payé quelques dollars, souvent accepté en quelques minutes.'],
      ['🇪🇺', 'Espace Schengen', '29 pays européens sans contrôle aux frontières entre eux. Pour les visiteurs : 90 jours maximum sur toute période de 180 jours, tous pays Schengen confondus.'],
      ['📅', 'Haute et basse saison', 'La haute saison combine beau temps, foule et prix élevés. Les « saisons intermédiaires » sont souvent le meilleur compromis.'],
      ['🎒', 'Routard ou confort ?', 'Le budget routard : auberges, cuisine de rue, transports publics. Le budget confort : hôtel 3 étoiles, restaurants, quelques excursions.'],
      ['🔌', 'Prises électriques', 'Il existe une quinzaine de types de prises (A à O). Glou indique lesquelles dans chaque fiche : prévoyez un adaptateur universel.'],
      ['🩺', 'Assurance voyage', 'Indispensable : une hospitalisation à l’étranger peut coûter des dizaines de milliers de dollars. Vérifiez aussi les vaccins recommandés.'],
      ['💸', 'Pourboire', 'Obligatoire en Amérique du Nord, mal vu au Japon : chaque pays a sa règle. Glou te la donne dans chaque fiche.'],
    ],
    en: [
      ['🛂', 'Visa', 'Permission to enter a country, stuck in your passport or sent by email (e-Visa). Some are issued at the arrival airport.'],
      ['📲', 'Electronic authorization', 'eTA, ESTA, ETA, K-ETA, NZeTA… It isn’t a visa: just an online form that costs a few dollars and is often approved within minutes.'],
      ['🇪🇺', 'Schengen Area', '29 European countries with no border checks between them. For visitors: 90 days maximum in any 180-day period, across all Schengen countries combined.'],
      ['📅', 'High and low season', 'High season means good weather, crowds and high prices. The “shoulder seasons” are often the best compromise.'],
      ['🎒', 'Backpacker or comfort?', 'Backpacker budget: hostels, street food, public transport. Comfort budget: 3-star hotel, restaurants, a few tours.'],
      ['🔌', 'Power plugs', 'There are about fifteen plug types (A to O). Glou lists them on each country page: bring a universal adapter.'],
      ['🩺', 'Travel insurance', 'A must: a hospital stay abroad can cost tens of thousands of dollars. Also check the recommended vaccines.'],
      ['💸', 'Tipping', 'Expected in North America, frowned upon in Japan: every country has its own rule. Glou gives it to you on each country page.'],
    ],
    vi: [
      ['🛂', 'Thị thực (visa)', 'Giấy phép nhập cảnh một nước, dán vào hộ chiếu hoặc gửi qua email (thị thực điện tử). Một số nước cấp ngay tại sân bay.'],
      ['📲', 'Cấp phép điện tử', 'eTA, ESTA, ETA, K-ETA, NZeTA… Đây không phải thị thực: chỉ là mẫu đơn trực tuyến, vài đô la, thường được duyệt trong vài phút.'],
      ['🇪🇺', 'Khối Schengen', '29 nước châu Âu không kiểm soát biên giới với nhau. Với du khách: tối đa 90 ngày trong mỗi 180 ngày, tính chung tất cả các nước Schengen.'],
      ['📅', 'Mùa cao điểm và thấp điểm', 'Mùa cao điểm có thời tiết đẹp, đông người và giá cao. Mùa giao thời thường là lựa chọn hợp lý nhất.'],
      ['🎒', 'Phượt hay thoải mái?', 'Ngân sách phượt: nhà nghỉ tập thể, đồ ăn đường phố, phương tiện công cộng. Ngân sách thoải mái: khách sạn 3 sao, nhà hàng, vài tour tham quan.'],
      ['🔌', 'Ổ cắm điện', 'Có khoảng mười lăm loại ổ cắm (A đến O). Glou ghi rõ loại nào trong từng trang: hãy mang theo bộ chuyển đổi đa năng.'],
      ['🩺', 'Bảo hiểm du lịch', 'Không thể thiếu: nằm viện ở nước ngoài có thể tốn hàng chục nghìn đô la. Hãy kiểm tra cả các loại vắc-xin được khuyến nghị.'],
      ['💸', 'Tiền boa', 'Bắt buộc ở Bắc Mỹ, bị coi là thất lễ ở Nhật: mỗi nước một quy tắc. Glou ghi rõ trong từng trang.'],
    ],
  }[LANGUE];
  $('[data-lexique]').innerHTML = mots.map(([e, t, x]) => `<article class="mot"><span class="mot-emoji">${e}</span><h3>${t}</h3><p>${x}</p></article>`).join('');
}

// ---------- Fiche détaillée ----------
const fiche = $('[data-dlg-fiche]');
let ficheCourante = null;
async function ouvrirFiche(id, { historique = true, garderDefilement = false } = {}) {
  const d = parId[id]; if (!d) return;
  ficheCourante = id;
  const defilement = fiche.scrollTop;
  const e = evaluer(d);
  const p = PASSEPORTS.find(x => x.id === etat.passeport);
  const info = live.pays[d.iso];
  const nouveauTampon = !etat.tampons.includes(id);
  if (nouveauTampon) { etat.tampons.push(id); sauver(); majCompteurs(); }
  const monnaie = info?.monnaies?.[0];
  const conv = monnaie && live.rates?.[monnaie.code] && monnaie.code !== etat.devise
    ? `1 ${etat.devise} = ${new Intl.NumberFormat(LOCALE, { maximumFractionDigits: monnaie.code === 'VND' || live.rates[monnaie.code] / tauxDe(etat.devise) > 100 ? 0 : 2 }).format(live.rates[monnaie.code] / tauxDe(etat.devise))} ${monnaie.code}` : null;
  const tot = [d.budget[0] * etat.jours + e.vol.prix, d.budget[1] * etat.jours + e.vol.prix];
  const lienOfficiel = p.lien(d);

  fiche.innerHTML = `
  <article class="fiche-contenu" style="--c:${REGIONS[d.region].couleur}">
    <header class="fiche-banniere">
      ${imageHtml(d, 'banniere-img')}
      <div class="fiche-voile"></div>
      <button class="fermer" data-fermer aria-label="${L('Fermer la fiche', 'Close', 'Đóng')}">✕</button>
      <div class="fiche-titre">
        <p class="lieu">${REGIONS[d.region].nom} · ${esc(d.ville)}</p>
        <h2 id="fiche-titre"><span class="drapeau">${drapeau(d.iso)}</span> ${esc(d.nom)}</h2>
        <p class="fiche-badges"><span class="match"><strong>${e.match}</strong> ${L('% pour toi', '% for you', '% hợp với bạn')}</span>${meteoHtml(d)}
          <button class="icone ${etat.valise.includes(id) ? 'actif' : ''}" data-valise="${id}" title="${L('Ma valise', 'My suitcase', 'Vali của tôi')}">${etat.valise.includes(id) ? '❤️' : '♡'}</button>
          <button class="icone ${etat.comparer.includes(id) ? 'actif' : ''}" data-comparer="${id}" title="${L('Comparer', 'Compare', 'So sánh')}">⇄</button>
          <button class="icone" data-partager="${id}" title="${L('Copier le lien de cette fiche', 'Copy the link to this page', 'Sao chép liên kết trang này')}">🔗</button></p>
      </div>
      ${nouveauTampon ? `<div class="tampon-anime" aria-hidden="true"><span>${drapeau(d.iso)}</span>${esc(d.nom)}<small>${new Date().toLocaleDateString(LOCALE)}</small></div>` : ''}
    </header>

    <div class="fiche-corps">
      <section class="f-bloc f-large">
        <h3>${L('Pourquoi y aller ?', 'Why go?', 'Vì sao nên đến?')}</h3>
        <p class="f-pitch">${esc(d.pitch)}</p>
        <div class="f-wiki" data-wiki-pays><p class="charge">${L('Glou feuillette l’encyclopédie…', 'Glou is leafing through the encyclopedia…', 'Glou đang lật bách khoa toàn thư…')}</p></div>
      </section>

      <section class="f-bloc f-large">
        <h3>${L('Les incontournables', 'Must-sees', 'Không thể bỏ lỡ')}</h3>
        <div class="galerie" data-galerie>${[d.photo, ...d.lieux].map(() => '<div class="g-carte charge-boite"></div>').join('')}</div>
      </section>

      <section class="f-bloc">
        <h3>${L(`Ton budget pour ${etat.jours} jours`, `Your budget for ${etat.jours} days`, `Ngân sách cho ${etat.jours} ngày`)}</h3>
        <table class="budget">
          <tr><th></th><th>${L('Routard', 'Backpacker', 'Phượt')} 🎒</th><th>${L('Confort', 'Comfort', 'Thoải mái')} 🛎️</th></tr>
          <tr><td>${L('Par jour', 'Per day', 'Mỗi ngày')}</td><td>${argent(d.budget[0])}</td><td>${argent(d.budget[1])}</td></tr>
          <tr><td>${L('Sur place', 'On site', 'Tại chỗ')}</td><td>${argent(d.budget[0] * etat.jours)}</td><td>${argent(d.budget[1] * etat.jours)}</td></tr>
          <tr><td>${L('Vol A/R ≈', 'Round trip ≈', 'Vé khứ hồi ≈')}</td><td colspan="2">${e.vol.h ? argent(e.vol.prix) + ` <small>(${nombre(e.vol.km)} km ${L('depuis', 'from', 'từ')} ${DEPARTS[etat.depart].nom})</small>` : e.vol.texte}</td></tr>
          <tr class="total"><td>${L('Total ≈', 'Total ≈', 'Tổng ≈')}</td><td>${argent(tot[0])}</td><td>${argent(tot[1])}</td></tr>
        </table>
        <p class="aide">${conv ? `💱 ${L('Taux du jour', 'Today’s rate', 'Tỷ giá hôm nay')}${DP}<strong>${conv}</strong> (${esc(monnaie.nom)}).` : ''} ${L('Le prix du vol est un ordre de grandeur calculé selon la distance : il varie beaucoup selon la date.', 'The flight price is a rough estimate based on distance: it varies a lot with the date.', 'Giá vé máy bay chỉ là ước tính theo khoảng cách: thay đổi nhiều tùy ngày bay.')}</p>
      </section>

      <section class="f-bloc">
        <h3>${L(`Visa avec un passeport ${p.drapeau} ${p.nom}`, `Visa with a ${p.drapeau} ${p.nom} passport`, `Thị thực với hộ chiếu ${p.drapeau} ${p.nom}`)}</h3>
        <p><span class="pill grand ${e.v.classe}">${e.v.emoji} ${e.v.label}</span></p>
        <p>${esc(e.v.texte)}</p>
        ${e.v.note ? `<p class="note-visa">📌 ${esc(e.v.note)}</p>` : ''}
        <p><a class="lien-officiel" href="${esc(lienOfficiel)}" target="_blank" rel="noopener">${L('Vérifier sur', 'Check on', 'Kiểm tra tại')} ${esc(p.source)} ↗</a></p>
        <details class="autres-passeports"><summary>${L('Et avec les autres passeports ?', 'And with the other passports?', 'Còn với các hộ chiếu khác?')}</summary>
          <ul>${PASSEPORTS.map(pp => { const vv = visaPour(id, pp.id); return `<li>${pp.drapeau} ${pp.nom}${DP}<span class="pill ${vv.classe}">${vv.emoji} ${vv.label}</span></li>`; }).join('')}</ul>
        </details>
      </section>

      <section class="f-bloc f-large">
        <h3>${L('Quand partir ?', 'When to go?', 'Khi nào nên đi?')}</h3>
        <ol class="calendrier">${MOIS.map((m, i) => `<li class="m-${{ B: 'ideal', o: 'possible', '-': 'eviter' }[d.mois[i]]} ${i === etat.mois ? 'choisi' : ''}" title="${m}${DP}${{ B: L('idéal', 'ideal', 'lý tưởng'), o: L('possible', 'fine', 'được'), '-': L('à éviter', 'avoid', 'nên tránh') }[d.mois[i]]}"><span>${MOIS_COURT[i]}</span></li>`).join('')}</ol>
        <p class="legende"><span class="m-ideal">${L('Idéal', 'Ideal', 'Lý tưởng')}</span><span class="m-possible">${L('Possible', 'Fine', 'Được')}</span><span class="m-eviter">${L('À éviter', 'Avoid', 'Nên tránh')}</span> · ${L('ton mois est encadré.', 'your month is outlined.', 'tháng của bạn được đóng khung.')}</p>
        <h4>${L('Météo des 7 prochains jours à', '7-day forecast for', 'Thời tiết 7 ngày tới ở')} ${esc(d.ville)} <small>(${L('en direct', 'live', 'trực tiếp')})</small></h4>
        <div class="previsions" data-previsions><p class="charge">${L('Glou regarde le ciel…', 'Glou is looking at the sky…', 'Glou đang ngắm bầu trời…')}</p></div>
      </section>

      <section class="f-bloc f-large savoir">
        <h3>${L('Savoir-vivre : ce que Glou te conseille', 'Etiquette: Glou’s advice', 'Phép lịch sự: lời khuyên của Glou')}</h3>
        <div class="faire-eviter">
          <div class="col-faire"><h4>✅ ${L('À faire', 'Do', 'Nên làm')}</h4><ul>${d.faire.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div class="col-eviter"><h4>❌ ${L('À éviter', 'Don’t', 'Nên tránh')}</h4><ul>${d.eviter.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        </div>
      </section>

      <section class="f-bloc">
        <h3>${L('Infos express', 'Quick facts', 'Thông tin nhanh')}</h3>
        <dl class="infos">
          ${info ? `
          <div><dt>${L('Capitale', 'Capital', 'Thủ đô')}</dt><dd>${esc(info.capitale)}</dd></div>
          ${info.population ? `<div><dt>${L('Population', 'Population', 'Dân số')}</dt><dd>${nombre(info.population)}</dd></div>` : ''}
          <div><dt>${L('Langues', 'Languages', 'Ngôn ngữ')}</dt><dd>${esc(info.langues.join(', '))}</dd></div>
          <div><dt>${L('Monnaie', 'Currency', 'Tiền tệ')}</dt><dd>${esc(info.monnaies.map(m => `${m.nom} (${m.symbole || m.code})`).join(', '))}</dd></div>
          ${info.fuseaux.length ? `<div><dt>${info.fuseaux.length > 1 ? L('Fuseaux', 'Time zones', 'Múi giờ') : L('Fuseau', 'Time zone', 'Múi giờ')}</dt><dd>${esc(info.fuseaux.length > 3 ? info.fuseaux[0] + ' … ' + info.fuseaux.at(-1) : info.fuseaux.join(', '))}</dd></div>` : ''}
          ${info.conduite ? `<div><dt>${L('On roule à', 'Drive on the', 'Lái xe bên')}</dt><dd>${info.conduite === 'left' ? L('gauche', 'left', 'trái') + ' ⬅️' : L('droite', 'right', 'phải') + ' ➡️'}</dd></div>` : ''}
          <div><dt>${L('Indicatif', 'Dialing code', 'Mã điện thoại')}</dt><dd>${esc(info.indicatif)}</dd></div>` : `<div><dt>${L('Fiche pays', 'Country facts', 'Thông tin quốc gia')}</dt><dd>${L('en chargement ou indisponible', 'loading or unavailable', 'đang tải hoặc không có')}</dd></div>`}
          <div><dt>${L('Prises', 'Plugs', 'Ổ cắm')}</dt><dd>${L('Type', 'Type', 'Loại')} ${esc(d.prise)}</dd></div>
          <div><dt>${L('Pourboire', 'Tipping', 'Tiền boa')}</dt><dd>${esc(d.pourboire)}</dd></div>
          <div><dt>${L('Eau du robinet', 'Tap water', 'Nước máy')}</dt><dd>${EAU[d.eau].emoji} ${EAU[d.eau].label}</dd></div>
          <div><dt>${L('Urgences', 'Emergencies', 'Khẩn cấp')}</dt><dd>☎️ ${esc(d.urgence)}</dd></div>
        </dl>
      </section>

      <section class="f-bloc">
        <h3>${L('Culture et saveurs', 'Culture and flavours', 'Văn hóa và hương vị')}</h3>
        ${d.mot ? `<p class="mot-local"><span>${L('Dis-le comme un local', 'Say it like a local', 'Nói như người bản xứ')}</span><strong>${esc(d.mot[0])}</strong>${d.mot[1] !== d.mot[0] ? `<em>${esc(d.mot[1])}</em>` : ""}</p>` : ''}
        <h4>${L('À goûter absolument', 'Must-try food', 'Nhất định phải nếm')}</h4>
        <ul class="plats">${d.plats.map(pl => `<li><a href="https://${LANGUE}.wikipedia.org/w/index.php?search=${encodeURIComponent(pl)}" target="_blank" rel="noopener">🍽️ ${esc(pl)}</a></li>`).join('')}</ul>
        <h4>${L('Les conseils de Glou', 'Glou’s tips', 'Mẹo của Glou')}</h4>
        <ul class="astuces">${d.astuces.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
      </section>

      <section class="f-bloc">
        <h3>${L('Ce qui t’attend', 'What awaits you', 'Điều đang chờ bạn')}</h3>
        <ul class="barres">${INTERETS.map((it, i) => `<li class="${etat.interets.includes(it.id) ? 'moi' : ''}"><span>${it.emoji} ${it.label}</span><span class="barre"><span style="width:${d.int[i] * 20}%"></span></span><b>${d.int[i]}/5</b></li>`).join('')}</ul>
        <p><span class="pill ${VIGILANCE[d.vig].classe}">🛟 ${VIGILANCE[d.vig].label}</span> <small>(${L('indicatif', 'for guidance only', 'chỉ để tham khảo')})</small></p>
      </section>

      <section class="f-bloc f-large">
        <h3>${L('Liens utiles', 'Useful links', 'Liên kết hữu ích')}</h3>
        <ul class="liens">
          <li><a href="https://${LANGUE}.wikivoyage.org/w/index.php?search=${encodeURIComponent(d.nom)}" target="_blank" rel="noopener">🧭 ${L('Guide Wikivoyage', 'Wikivoyage guide', 'Cẩm nang Wikivoyage')}</a></li>
          <li><a href="${wikiLien(d.wiki)}" target="_blank" rel="noopener" data-lien-wiki>📖 ${L('Wikipédia', 'Wikipedia', 'Wikipedia')}</a></li>
          <li><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.ville + ', ' + d.nom)}" target="_blank" rel="noopener">🗺️ ${L('Carte', 'Map', 'Bản đồ')}</a></li>
          <li><a href="https://www.google.com/travel/flights?q=${encodeURIComponent(L(`Vols de ${DEPARTS[etat.depart].nom} à ${d.ville}`, `Flights from ${DEPARTS[etat.depart].nom} to ${d.ville}`, `Chuyến bay từ ${DEPARTS[etat.depart].nom} đến ${d.ville}`))}&hl=${LANGUE}" target="_blank" rel="noopener">✈️ ${L('Chercher un vol', 'Find a flight', 'Tìm chuyến bay')}</a></li>
          <li><a href="${esc(lienOfficiel)}" target="_blank" rel="noopener">🏛️ ${L('Conseils officiels aux voyageurs', 'Official travel advice', 'Khuyến cáo du lịch chính thức')}</a></li>
        </ul>
      </section>
    </div>
  </article>`;
  if (!fiche.open) fiche.showModal();
  fiche.scrollTop = garderDefilement ? defilement : 0;
  if (historique) history.replaceState(null, '', '#fiche=' + id);
  if (nouveauTampon) { glou?.manger(); glou?.dire(L(`Coup de tampon ! ${d.nom} entre dans ton passeport de rêve (${etat.tampons.length}/${NB}).${d.mot ? ` Ici, on dit « ${d.mot[0]} ».` : ''}`,
    `Stamp! ${d.nom} goes into your dream passport (${etat.tampons.length}/${NB}).${d.mot ? ` Here, people say “${d.mot[0]}”.` : ''}`,
    `Cộp dấu! ${d.nom} đã vào hộ chiếu mơ ước của bạn (${etat.tampons.length}/${NB}).${d.mot ? ` Ở đây người ta nói “${d.mot[0]}”.` : ''}`), { humeur: 'saute' }); }

  // Contenus en direct
  src.resume(d.wiki).then(r => {
    const z = $('[data-wiki-pays]', fiche); if (!z) return;
    const enFr = r.langue === 'fr' && LANGUE !== 'fr';
    z.innerHTML = `<p${enFr ? ' lang="fr"' : ''}>${esc(r.texte)}</p><p class="source">${L('Source', 'Source', 'Nguồn')}${DP}<a href="${esc(r.url)}" target="_blank" rel="noopener">${L(`Wikipédia, « ${esc(r.titre)} »`, `Wikipedia, “${esc(r.titre)}”`, `Wikipedia, “${esc(r.titre)}”`)} ↗</a>${enFr ? ` <small>${L('', '(article available in French only)', '(bài viết chỉ có bằng tiếng Pháp)')}</small>` : ''}</p>`;
    const lw = $('[data-lien-wiki]', fiche); if (lw) lw.href = r.url;
  }).catch(() => { const z = $('[data-wiki-pays]', fiche); if (z) z.innerHTML = `<p class="source"><a href="${wikiLien(d.wiki)}" target="_blank" rel="noopener">${L('Lire l’article Wikipédia', 'Read the Wikipedia article', 'Đọc bài trên Wikipedia')} ↗</a></p>`; });

  Promise.allSettled([d.photo, ...d.lieux].map(t => src.resume(t))).then(res => {
    const g = $('[data-galerie]', fiche); if (!g) return;
    g.innerHTML = res.map((r, i) => {
      const t = [d.photo, ...d.lieux][i];
      if (r.status !== 'fulfilled') return `<a class="g-carte" href="${wikiLien(t)}" target="_blank" rel="noopener"><span class="sans-photo">${drapeau(d.iso)}</span><span class="g-texte"><strong>${esc(t)}</strong></span></a>`;
      const v = r.value;
      const court = v.texte.length > 190 ? v.texte.slice(0, v.texte.lastIndexOf(' ', 190)) + '…' : v.texte;
      return `<a class="g-carte" href="${esc(v.url)}" target="_blank" rel="noopener">
        ${v.img ? `<img src="${esc(v.img)}" alt="${esc(v.titre)}" loading="lazy" onerror="this.remove()">` : `<span class="sans-photo">${drapeau(d.iso)}</span>`}
        <span class="g-texte"><strong>${esc(v.titre)}</strong><span>${esc(court)}</span></span></a>`;
    }).join('');
  });

  src.meteo7(d).then(jours => {
    const z = $('[data-previsions]', fiche); if (!z) return;
    z.innerHTML = jours.map(j => {
      const [ic, txt] = src.temps(j.code);
      const date = new Date(j.jour + 'T12:00');
      return `<div class="jour" title="${txt}"><span>${date.toLocaleDateString(LOCALE, { weekday: 'short' })}</span><b>${ic}</b><span>${j.max}° <small>${j.min}°</small></span>${j.pluie != null ? `<small>💧${j.pluie} %</small>` : ''}</div>`;
    }).join('');
  }).catch(() => { const z = $('[data-previsions]', fiche); if (z) z.innerHTML = `<p class="charge">${L('Météo indisponible pour le moment.', 'Weather unavailable for now.', 'Hiện chưa có dữ liệu thời tiết.')}</p>`; });
}
fiche.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
fiche.addEventListener('click', ev => { if (ev.target === fiche || ev.target.closest('[data-fermer]')) fiche.close(); });

// ---------- Quiz ----------
const quiz = $('[data-dlg-quiz]');
const QUESTIONS = [
  { q: L('Ferme les yeux. Tu te vois où ?', 'Close your eyes. Where do you see yourself?', 'Nhắm mắt lại. Bạn thấy mình ở đâu?'), multi: true, cle: 'interets', options: [
    ['plage', L('🏖️ Les pieds dans le sable', '🏖️ Toes in the sand', '🏖️ Chân trần trên cát')], ['nature', L('🏔️ En haut d’une montagne', '🏔️ On top of a mountain', '🏔️ Trên đỉnh núi')], ['culture', L('🏛️ Dans un temple ou un musée', '🏛️ In a temple or a museum', '🏛️ Trong đền chùa hay bảo tàng')],
    ['gastro', L('🍜 Attablé dans un marché', '🍜 Eating at a market stall', '🍜 Ngồi ăn ở chợ')], ['aventure', L('🧗 En pleine aventure', '🧗 In the middle of an adventure', '🧗 Giữa một cuộc phiêu lưu')], ['ville', L('🌆 Dans une ville qui bouge', '🌆 In a lively city', '🌆 Ở một thành phố sôi động')], ['detente', L('🧘 Dans un hamac', '🧘 In a hammock', '🧘 Nằm võng')]] },
  { q: L('Tu voyages avec qui ?', 'Who are you travelling with?', 'Bạn đi cùng ai?'), cle: 'famille', options: [['solo', L('🙋 Seul ou entre amis', '🙋 Solo or with friends', '🙋 Một mình hoặc với bạn bè')], ['couple', L('💑 En amoureux', '💑 As a couple', '💑 Cùng người yêu')], ['famille', L('👨‍👩‍👧 En famille, avec les enfants', '👨‍👩‍👧 As a family, with kids', '👨‍👩‍👧 Cả gia đình, có trẻ nhỏ')]] },
  { q: L('Côté budget, tu es plutôt…', 'Budget-wise, you’re more…', 'Về ngân sách, bạn thuộc kiểu…'), cle: 'budget', options: [[45, L('🎒 Sac à dos et cuisine de rue', '🎒 Backpack and street food', '🎒 Ba lô và đồ ăn đường phố')], [100, L('🙂 Futé mais confortable', '🙂 Savvy but comfortable', '🙂 Tiết kiệm mà vẫn thoải mái')], [180, L('🛎️ Confort avant tout', '🛎️ Comfort first', '🛎️ Thoải mái là trên hết')], [320, L('💎 On ne compte pas', '💎 Money is no object', '💎 Không tính toán')]] },
  { q: L('Tu pars quand ?', 'When are you leaving?', 'Khi nào bạn đi?'), cle: 'mois', options: MOIS.map((m, i) => [i, m[0].toUpperCase() + m.slice(1)]), grille: true },
  { q: L('Pour combien de temps ?', 'For how long?', 'Đi bao lâu?'), cle: 'jours', options: [[5, L('⚡ Une escapade (5 jours)', '⚡ A getaway (5 days)', '⚡ Chuyến đi ngắn (5 ngày)')], [10, L('🗓️ 10 jours', '🗓️ 10 days', '🗓️ 10 ngày')], [16, L('🌍 Deux semaines et plus', '🌍 Two weeks or more', '🌍 Hai tuần trở lên')], [28, L('🎒 Un mois ou plus', '🎒 A month or more', '🎒 Một tháng trở lên')]] },
  { q: L('La paperasse, ça te dérange ?', 'Does paperwork bother you?', 'Bạn có ngại giấy tờ không?'), cle: 'visa', options: [['non', L('😎 Pas du tout', '😎 Not at all', '😎 Không hề')], ['oui', L('🙈 Je préfère éviter les visas', '🙈 I’d rather avoid visas', '🙈 Mình muốn tránh thị thực')]] },
];
let reponses = {}, etape = 0;
function rendreQuiz() {
  const Q = QUESTIONS[etape];
  const choisis = reponses[Q.cle] || (Q.multi ? [] : null);
  quiz.innerHTML = `
    <div class="quiz-contenu">
      <button class="fermer" data-fermer-quiz aria-label="${L('Fermer le quiz', 'Close the quiz', 'Đóng câu đố')}">✕</button>
      <div class="quiz-glou">${svgGlou()}</div>
      <p class="quiz-etape">${L(`Question ${etape + 1} sur ${QUESTIONS.length}`, `Question ${etape + 1} of ${QUESTIONS.length}`, `Câu ${etape + 1} / ${QUESTIONS.length}`)}</p>
      <div class="quiz-progres"><span style="width:${(etape / QUESTIONS.length) * 100}%"></span></div>
      <h2>${Q.q}</h2>
      ${Q.multi ? `<p class="aide">${L('Plusieurs réponses possibles.', 'Pick as many as you like.', 'Có thể chọn nhiều đáp án.')}</p>` : ''}
      <div class="quiz-options ${Q.grille ? 'grille-mois' : ''}">
        ${Q.options.map(([v, t]) => `<button class="quiz-option ${Q.multi ? (choisis.includes(v) ? 'actif' : '') : choisis === v ? 'actif' : ''}" data-rep="${esc(String(v))}">${t}</button>`).join('')}
      </div>
      <div class="quiz-nav">
        ${etape ? `<button class="btn btn-fantome-clair" data-quiz-prec>← ${L('Retour', 'Back', 'Quay lại')}</button>` : '<span></span>'}
        ${Q.multi ? `<button class="btn btn-or" data-quiz-suiv ${choisis.length ? '' : 'disabled'}>${L('Suivant', 'Next', 'Tiếp')} →</button>` : ''}
      </div>
    </div>`;
}
function ouvrirQuiz() { reponses = {}; etape = 0; rendreQuiz(); quiz.showModal(); }
quiz.addEventListener('click', ev => {
  if (ev.target === quiz || ev.target.closest('[data-fermer-quiz]')) return quiz.close();
  const Q = QUESTIONS[etape];
  const b = ev.target.closest('[data-rep]');
  if (b) {
    const brut = b.dataset.rep;
    const v = typeof Q.options[0][0] === 'number' ? Number(brut) : brut;
    if (Q.multi) {
      const l = reponses[Q.cle] || [];
      reponses[Q.cle] = l.includes(v) ? l.filter(x => x !== v) : [...l, v];
      rendreQuiz();
    } else { reponses[Q.cle] = v; suivant(); }
    return;
  }
  if (ev.target.closest('[data-quiz-suiv]')) suivant();
  if (ev.target.closest('[data-quiz-prec]')) { etape--; rendreQuiz(); }
});
function suivant() {
  if (etape < QUESTIONS.length - 1) { etape++; rendreQuiz(); return; }
  etat.interets = [...(reponses.interets || [])];
  if (reponses.famille === 'famille') etat.interets.push('famille');
  if (reponses.famille === 'couple' && !etat.interets.includes('detente')) etat.interets.push('detente');
  etat.budget = reponses.budget; etat.mois = reponses.mois; etat.jours = reponses.jours;
  etat.filtres = reponses.visa === 'oui' ? ['visa'] : [];
  quiz.close(); toutRendre();
  const top = classement().filter(e => e.visible)[0];
  $('#classement').scrollIntoView({ behavior: 'smooth' });
  if (top) glou?.dire(L(`Verdict de Glou : ${top.d.nom} ${drapeau(top.d.iso)}, à ${top.match} % ! Regarde le podium.`, `Glou’s verdict: ${top.d.nom} ${drapeau(top.d.iso)}, a ${top.match}% match! Check out the podium.`, `Glou phán: ${top.d.nom} ${drapeau(top.d.iso)}, hợp ${top.match}%! Xem bục vinh quang nhé.`), { humeur: 'saute', actions: [{ label: L('Voir la fiche', 'See details', 'Xem chi tiết'), fn: () => ouvrirFiche(top.d.id) }] });
}

// ---------- Valise et passeport de rêve ----------
const valise = $('[data-dlg-valise]');
function ouvrirValise() {
  const favoris = etat.valise.map(id => evaluer(parId[id])).sort((a, b) => b.score - a.score);
  valise.innerHTML = `
    <div class="valise-contenu">
      <button class="fermer" data-fermer-valise aria-label="${L('Fermer', 'Close', 'Đóng')}">✕</button>
      <h2>🧳 ${L('Ma valise', 'My suitcase', 'Vali của tôi')}</h2>
      ${favoris.length ? `<ul class="favoris">${favoris.map(e => `<li><span class="fav-img">${imageHtml(e.d)}</span>
        <button class="lien fav-nom" data-fiche="${e.d.id}">${drapeau(e.d.iso)} ${esc(e.d.nom)}</button><span class="match"><strong>${e.match}</strong> %</span>
        <button class="icone actif" data-valise="${e.d.id}" title="${L('Retirer', 'Remove', 'Bỏ')}">❤️</button></li>`).join('')}</ul>
        <p><button class="btn btn-choco petit" data-tout-comparer>⇄ ${L('Comparer mes 3 favoris', 'Compare my top 3', 'So sánh 3 nơi yêu thích')}</button></p>`
        : `<p class="vide-petit">${L('Ta valise est vide. Clique sur ♡ pour garder une destination.', 'Your suitcase is empty. Click ♡ to save a destination.', 'Vali đang trống. Bấm ♡ để lưu một điểm đến.')}</p>`}
      <h2>🛂 ${L('Mon passeport de rêve', 'My dream passport', 'Hộ chiếu mơ ước')} <small>${etat.tampons.length}/${NB}</small></h2>
      <p class="aide">${L(`Chaque fiche ouverte ajoute un tampon. Visite les ${NB} pour devenir Grand explorateur !`, `Every page you open adds a stamp. Visit all ${NB} to become a Great Explorer!`, `Mỗi trang bạn mở được thêm một con dấu. Ghé đủ ${NB} nơi để thành Nhà thám hiểm vĩ đại!`)}</p>
      <ul class="tampons">${DESTINATIONS.map((d, i) => {
        const ok = etat.tampons.includes(d.id);
        return `<li class="${ok ? 'tamponne' : ''}" style="--c:${REGIONS[d.region].couleur};--r:${(i * 37 % 15) - 7}deg">${ok ? `<button data-fiche="${d.id}" title="${esc(d.nom)}">${drapeau(d.iso)}<small>${esc(d.nom)}</small></button>` : '<span>?</span>'}</li>`;
      }).join('')}</ul>
      ${etat.tampons.length >= NB ? `<p class="bravo">🏆 ${L('Grand explorateur : tu as fait le tour du monde de Glou !', 'Great Explorer: you’ve been all around Glou’s world!', 'Nhà thám hiểm vĩ đại: bạn đã đi khắp thế giới của Glou!')}</p>` : ''}
    </div>`;
  if (!valise.open) valise.showModal();
}
valise.addEventListener('click', ev => {
  if (ev.target === valise || ev.target.closest('[data-fermer-valise]')) return valise.close();
  if (ev.target.closest('[data-tout-comparer]')) {
    etat.comparer = etat.valise.map(id => evaluer(parId[id])).sort((a, b) => b.score - a.score).slice(0, 3).map(e => e.d.id);
    sauver(); valise.close(); rendreComparateur(); $('#comparer').scrollIntoView({ behavior: 'smooth' });
  }
});

// ---------- Compteurs, toasts ----------
function majCompteurs() {
  $('[data-nb-valise]').textContent = etat.valise.length;
  $('[data-nb-tampons]').textContent = etat.tampons.length;
  $('[data-nb-total]').textContent = NB;
  $$('[data-nb-dest]').forEach(el => { el.textContent = NB; });
  $$('[data-nb-conseils]').forEach(el => { el.textContent = Math.floor(DESTINATIONS.reduce((a, d) => a + d.faire.length + d.eviter.length, 0) / 10) * 10 + '+'; });
}
let minuteToast;
function toast(t) {
  const el = $('[data-toast]'); el.textContent = t; el.classList.add('visible');
  clearTimeout(minuteToast); minuteToast = setTimeout(() => el.classList.remove('visible'), 2600);
}

function toutRendre() {
  sauver(); rendreProfil(); rendreClassement(); rendrePalmares(); rendreComparateur(); majCompteurs();
}
function rafraichirResultats() { sauver(); rendreValeurs(); rendreClassement(); rendrePalmares(); rendreComparateur(); }

// ---------- Événements ----------
document.addEventListener('click', ev => {
  const t = ev.target;
  const pp = t.closest('[data-passeport]');
  if (pp) {
    const p = PASSEPORTS.find(x => x.id === pp.dataset.passeport);
    etat.passeport = p.id; etat.depart = p.depart; etat.devise = p.devise;
    toutRendre();
    const sansVisa = DESTINATIONS.filter(d => ['L', 'A'].includes(visaPour(d.id, p.id).code)).length;
    glou?.dire(L(`Avec un passeport ${p.nom}, ${sansVisa} destinations sur ${NB} t’ouvrent leurs portes sans visa à demander.`, `With a ${p.nom} passport, ${sansVisa} of the ${NB} destinations welcome you without a visa application.`, `Với hộ chiếu ${p.nom}, ${sansVisa}/${NB} điểm đến mở cửa đón bạn mà không cần xin thị thực.`), { humeur: 'salue' });
    return;
  }
  const it = t.closest('[data-interet]');
  if (it) { const id = it.dataset.interet; etat.interets = etat.interets.includes(id) ? etat.interets.filter(x => x !== id) : [...etat.interets, id]; rendreProfil(); rafraichirResultats(); return; }
  const fl = t.closest('[data-filtre]');
  if (fl) { const id = fl.dataset.filtre; etat.filtres = etat.filtres.includes(id) ? etat.filtres.filter(x => x !== id) : [...etat.filtres, id]; rendreProfil(); rafraichirResultats(); return; }
  const fi = t.closest('[data-fiche]');
  if (fi) { if (valise.open) valise.close(); ouvrirFiche(fi.dataset.fiche); return; }
  const va = t.closest('[data-valise]');
  if (va) {
    const id = va.dataset.valise, d = parId[id];
    const avait = etat.valise.includes(id);
    etat.valise = avait ? etat.valise.filter(x => x !== id) : [...etat.valise, id];
    sauver(); majCompteurs(); rendreClassement();
    toast(avait ? L(`${d.nom} sort de ta valise.`, `${d.nom} is out of your suitcase.`, `Đã bỏ ${d.nom} khỏi vali.`) : L(`❤️ ${d.nom} est dans ta valise !`, `❤️ ${d.nom} is in your suitcase!`, `❤️ ${d.nom} đã vào vali!`));
    if (fiche.open) { va.classList.toggle('actif', !avait); va.textContent = avait ? '♡' : '❤️'; }
    if (valise.open) ouvrirValise();
    return;
  }
  const co = t.closest('[data-comparer]');
  if (co) {
    const id = co.dataset.comparer, d = parId[id];
    if (etat.comparer.includes(id)) { etat.comparer = etat.comparer.filter(x => x !== id); toast(L(`${d.nom} retiré du comparateur.`, `${d.nom} removed from the comparison.`, `Đã bỏ ${d.nom} khỏi bảng so sánh.`)); }
    else {
      if (etat.comparer.length >= 3) { const sorti = etat.comparer.shift(); toast(L(`Maximum 3 : ${parId[sorti].nom} laisse sa place à ${d.nom}.`, `3 max: ${parId[sorti].nom} makes room for ${d.nom}.`, `Tối đa 3: ${parId[sorti].nom} nhường chỗ cho ${d.nom}.`)); }
      else toast(L(`⇄ ${d.nom} ajouté au comparateur.`, `⇄ ${d.nom} added to the comparison.`, `⇄ Đã thêm ${d.nom} vào bảng so sánh.`));
      etat.comparer.push(id);
    }
    sauver(); rendreClassement(); rendreComparateur();
    if (fiche.open) co.classList.toggle('actif', etat.comparer.includes(id));
    return;
  }
  const pa = t.closest('[data-partager]');
  if (pa) {
    const url = location.href.split('#')[0] + '#fiche=' + pa.dataset.partager;
    navigator.clipboard?.writeText(url).then(() => toast(L('🔗 Lien copié : tu peux le partager !', '🔗 Link copied: share away!', '🔗 Đã sao chép liên kết: chia sẻ thôi!')), () => toast(url));
    return;
  }
  const on = t.closest('[data-onglet]');
  if (on) { ongletActif = on.dataset.onglet; rendrePalmares(); return; }
  if (t.closest('[data-voir-plus]')) { combien += 12; rendreClassement(); return; }
  if (t.closest('[data-ouvrir-quiz]')) { ouvrirQuiz(); return; }
  if (t.closest('[data-ouvrir-valise]')) { ouvrirValise(); return; }
  if (t.closest('[data-surprise]')) { surprise(); return; }
});
$('[data-depart]').addEventListener('change', ev => { etat.depart = ev.target.value; rafraichirResultats(); });
$('[data-devise]').addEventListener('change', ev => { etat.devise = ev.target.value; rafraichirResultats(); });
$('[data-mois]').addEventListener('change', ev => { etat.mois = Number(ev.target.value); rafraichirResultats(); });
$('[data-jours]').addEventListener('input', ev => { etat.jours = Number(ev.target.value); rafraichirResultats(); });
$('[data-budget]').addEventListener('input', ev => { etat.budget = Number(ev.target.value); rafraichirResultats(); });

// « Surprends-moi » ne propose jamais un pays où tout voyage est déconseillé.
const SURES = DESTINATIONS.filter(d => d.vig < 4);
function surprise() {
  const top = classement().filter(e => e.visible && e.d.vig < 4).slice(0, 12);
  const e = top[Math.floor(Math.random() * top.length)] || evaluer(SURES[Math.floor(Math.random() * SURES.length)]);
  ouvrirFiche(e.d.id);
}

// ---------- Glou ----------
let glou = null;
$('[data-glou-hero]').innerHTML = svgGlou();
$('[data-glou-mini]').innerHTML = svgGlou();
const zone = $('[data-glou]');
glou = new Mascotte(zone);
setTimeout(() => {
  glou.montrer();
  const revenu = etat.tampons.length > 0;
  glou.dire(revenu
    ? L(`Re-salut ! Ton passeport de rêve a déjà ${etat.tampons.length} tampon${etat.tampons.length > 1 ? 's' : ''}. On continue l’exploration ?`, `Hi again! Your dream passport already has ${etat.tampons.length} stamp${etat.tampons.length > 1 ? 's' : ''}. Shall we keep exploring?`, `Chào lại nhé! Hộ chiếu mơ ước của bạn đã có ${etat.tampons.length} con dấu. Mình khám phá tiếp chứ?`)
    : L('Salut, moi c’est Glou ! Dis-moi ce qui te fait rêver et je te trouve la destination parfaite.', 'Hi, I’m Glou! Tell me what you dream of and I’ll find you the perfect destination.', 'Chào bạn, mình là Glou! Kể mình nghe bạn mơ ước điều gì, mình sẽ tìm điểm đến hoàn hảo cho bạn.'),
  { actions: [{ label: L('🎲 Le quiz', '🎲 The quiz', '🎲 Câu đố'), fn: ouvrirQuiz }, { label: L('✨ Surprends-moi', '✨ Surprise me', '✨ Gây bất ngờ đi'), fn: surprise }] });
}, 900);
zone.addEventListener('click', ev => {
  if (!ev.target.closest('.glou-corps')) return;
  const idees = [
    () => glou.dire(L('Qu’est-ce qu’on fait ?', 'What shall we do?', 'Mình làm gì đây?'), { actions: [{ label: L('🎲 Le quiz', '🎲 The quiz', '🎲 Câu đố'), fn: ouvrirQuiz }, { label: L('✨ Surprise', '✨ Surprise', '✨ Bất ngờ'), fn: surprise }, { label: L('🧳 Ma valise', '🧳 My suitcase', '🧳 Vali của tôi'), fn: ouvrirValise }] }),
    () => { const d = DESTINATIONS[Math.floor(Math.random() * NB)]; const conseil = Math.random() < .5 ? `✅ ${L('à faire', 'do', 'nên làm')}${DP}${d.faire[0]}` : `❌ ${L('à éviter', 'don’t', 'nên tránh')}${DP}${d.eviter[0]}`; glou.dire(`${L('Savoir-vivre', 'Etiquette', 'Phép lịch sự')} ${drapeau(d.iso)} ${d.nom}, ${conseil}`, { actions: [{ label: L('Voir la fiche', 'See details', 'Xem chi tiết'), fn: () => ouvrirFiche(d.id) }] }); },
    () => { const d = DESTINATIONS.filter(x => x.mot)[Math.floor(Math.random() * DESTINATIONS.filter(x => x.mot).length)]; glou.dire(L(`Petit mot du jour : « ${d.mot[0]} » (${d.mot[1]}), ${drapeau(d.iso)} ${d.nom}.`, `Word of the day: “${d.mot[0]}” (${d.mot[1]}), ${drapeau(d.iso)} ${d.nom}.`, `Từ của ngày: “${d.mot[0]}” (${d.mot[1]}), ${drapeau(d.iso)} ${d.nom}.`), { humeur: 'saute' }); },
  ];
  idees[Math.floor(Math.random() * idees.length)]();
});

// ---------- Données en direct ----------
function majDirect() {
  const bouts = [];
  if (live.rates) {
    const c = etat.devise === 'USD' ? 'EUR' : etat.devise;
    bouts.push(`💱 1 USD = ${new Intl.NumberFormat(LOCALE, { maximumFractionDigits: c === 'VND' ? 0 : 2 }).format(live.rates[c])} ${c}`);
  }
  if (live.meteoQuand) bouts.push(`🌦️ ${L('météo de', 'weather at', 'thời tiết lúc')} ${new Date(live.meteoQuand).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' })}`);
  const nbPhotos = Object.values(live.photos).filter(p => p.img).length;
  if (nbPhotos) bouts.push(L(`📸 ${nbPhotos} photos Wikipédia`, `📸 ${nbPhotos} Wikipedia photos`, `📸 ${nbPhotos} ảnh Wikipedia`));
  if (Object.keys(live.pays).length) bouts.push(L(`🌐 ${Object.keys(live.pays).length} fiches pays`, `🌐 ${Object.keys(live.pays).length} country profiles`, `🌐 ${Object.keys(live.pays).length} hồ sơ quốc gia`));
  const el = $('[data-direct]');
  el.innerHTML = (bouts.length ? `<span class="point-direct"></span> ${L('En direct', 'Live', 'Trực tiếp')} · ${bouts.join(' · ')}` : '')
    + (live.erreurs.length ? ` <span class="hors-ligne">⚠️ ${live.erreurs.join(', ')} ${L(`indisponible${live.erreurs.length > 1 ? 's' : ''} : valeurs de secours.`, 'unavailable: using fallback values.', 'không khả dụng: dùng giá trị dự phòng.')}</span>` : '');
}

function chargerEnDirect() {
  src.taux().then(({ valeur }) => { live.rates = valeur.rates; live.ratesMaj = valeur.maj; rafraichirResultats(); majDirect(); })
    .catch(() => { live.erreurs.push(L('taux de change', 'exchange rates', 'tỷ giá')); majDirect(); });
  src.photos(DESTINATIONS.map(d => d.photo)).then(({ valeur }) => { live.photos = valeur; rendreClassement(); rendrePalmares(); rendreComparateur(); majDirect(); })
    .catch(() => { live.erreurs.push(L('photos', 'photos', 'ảnh')); majDirect(); });
  src.meteoToutes(DESTINATIONS).then(({ valeur, quand }) => { live.meteo = valeur; live.meteoQuand = quand; rendreClassement(); rendrePalmares(); rendreComparateur(); majDirect(); })
    .catch(() => { live.erreurs.push(L('météo', 'weather', 'thời tiết')); majDirect(); });
  src.pays(DESTINATIONS.map(d => d.iso)).then(({ valeur }) => { live.pays = valeur; majDirect(); if (fiche.open && ficheCourante) ouvrirFiche(ficheCourante, { historique: false, garderDefilement: true }); })
    .catch(() => { live.erreurs.push(L('fiches pays', 'country profiles', 'hồ sơ quốc gia')); majDirect(); });
}

// ---------- Langue de la page ----------
function appliquerLangue() {
  document.documentElement.lang = LOCALE;
  const P = PAGE[LANGUE];
  if (P) {
    document.title = P.titre;
    $('meta[name="description"]')?.setAttribute('content', P.description);
    $$('[data-t]').forEach(el => { if (P[el.dataset.t]) el.innerHTML = P[el.dataset.t]; });
    $$('[data-t-aria]').forEach(el => { if (P[el.dataset.tAria]) el.setAttribute('aria-label', P[el.dataset.tAria]); });
  }
  $('[data-langues]').innerHTML = LANGUES.map(l => `<button type="button" class="langue ${l.id === LANGUE ? 'actif' : ''}" data-langue="${l.id}" lang="${l.locale}" title="${l.nom}" aria-pressed="${l.id === LANGUE}">${l.court}</button>`).join('');
  $('[data-langues]').addEventListener('click', ev => { const b = ev.target.closest('[data-langue]'); if (b) changerLangue(b.dataset.langue); });
}

// ---------- Démarrage ----------
appliquerLangue();
rendreLexique();
toutRendre();
chargerEnDirect();
const ouvrirDepuisAdresse = () => { const m = location.hash.match(/^#fiche=([a-z]+)/); if (m && parId[m[1]]) ouvrirFiche(m[1], { historique: false }); };
ouvrirDepuisAdresse();
addEventListener('hashchange', ouvrirDepuisAdresse);
