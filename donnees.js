import { DESTINATIONS_PLUS, VISAS_PLUS } from './donnees-plus.js';
import { DESTINATIONS_PLUS2, VISAS_PLUS2 } from './donnees-plus2.js';
import { DESTINATIONS_PLUS3, VISAS_PLUS3 } from './donnees-plus3.js';
import { DESTINATIONS_PLUS4, VISAS_PLUS4 } from './donnees-plus4.js';
import { DESTINATIONS_PLUS5, VISAS_PLUS5 } from './donnees-plus5.js';
import { DESTINATIONS_PLUS6, VISAS_PLUS6 } from './donnees-plus6.js';
import { DESTINATIONS_PLUS7, VISAS_PLUS7 } from './donnees-plus7.js';
import { SAVOIR_VIVRE } from './savoir-vivre.js';
import { LANGUE, L } from './langue.js';

// Traductions (anglais, vietnamien) des fiches et des notes de visa : traductions/en.js et traductions/vi.js.
const TRAD = LANGUE === 'fr' ? null : await import(`./traductions/${LANGUE}.js`);

// Glou en vadrouille : toutes les données écrites à la main (le reste arrive en direct, voir sources.js).
// Budgets en dollars américains par jour et par personne (hébergement, repas, transports locaux, activités) :
// [routard, confort]. Ils sont convertis en direct dans la devise du visiteur.
// int : notes de 1 à 5 dans l'ordre des INTERETS ci-dessous.
// mois : 12 lettres de janvier à décembre. B = idéal, o = possible, - = à éviter.
// fr : 2 = on y parle français, 1 = français très répandu, 0 = peu parlé.
// vig : vigilance indicative. 1 = normale, 2 = prudence, 3 = certaines régions à éviter, 4 = tout voyage déconseillé.
// photo et lieux : titres d'articles de Wikipédia en français (photos et résumés chargés en direct).

export const INTERETS = [
  { id: 'plage', label: L('Plages', 'Beaches', 'Biển'), emoji: '🏖️' },
  { id: 'nature', label: L('Nature et rando', 'Nature & hiking', 'Thiên nhiên & leo núi'), emoji: '🏔️' },
  { id: 'culture', label: L('Culture et histoire', 'Culture & history', 'Văn hóa & lịch sử'), emoji: '🏛️' },
  { id: 'gastro', label: L('Gastronomie', 'Food', 'Ẩm thực'), emoji: '🍜' },
  { id: 'aventure', label: L('Aventure', 'Adventure', 'Phiêu lưu'), emoji: '🧗' },
  { id: 'ville', label: L('Villes et sorties', 'Cities & nightlife', 'Thành phố & vui chơi'), emoji: '🌆' },
  { id: 'famille', label: L('En famille', 'Family', 'Gia đình'), emoji: '👨‍👩‍👧' },
  { id: 'detente', label: L('Détente', 'Relaxation', 'Thư giãn'), emoji: '🧘' },
];

export const REGIONS = {
  europe: { nom: L('Europe', 'Europe', 'Châu Âu'), couleur: '#6E9BE8' },
  afrique: { nom: L('Afrique et Moyen-Orient', 'Africa & Middle East', 'Châu Phi & Trung Đông'), couleur: '#E8843A' },
  asie: { nom: L('Asie et Océanie', 'Asia & Oceania', 'Châu Á & Châu Đại Dương'), couleur: '#F0607E' },
  ameriques: { nom: L('Amériques', 'Americas', 'Châu Mỹ'), couleur: '#4FB286' },
};

export const DEPARTS = {
  montreal: { nom: L('Montréal', 'Montreal', 'Montréal'), lat: 45.5017, lon: -73.5673 },
  quebec: { nom: L('Québec', 'Quebec City', 'Thành phố Québec'), lat: 46.8139, lon: -71.208 },
  toronto: { nom: 'Toronto', lat: 43.6532, lon: -79.3832 },
  vancouver: { nom: 'Vancouver', lat: 49.2827, lon: -123.1207 },
  paris: { nom: 'Paris', lat: 48.8566, lon: 2.3522 },
  lyon: { nom: 'Lyon', lat: 45.764, lon: 4.8357 },
  bruxelles: { nom: L('Bruxelles', 'Brussels', 'Bruxelles'), lat: 50.8503, lon: 4.3517 },
  geneve: { nom: L('Genève', 'Geneva', 'Genève'), lat: 46.2044, lon: 6.1432 },
  newyork: { nom: 'New York', lat: 40.7128, lon: -74.006 },
  hcm: { nom: L('Hô Chi Minh-Ville', 'Ho Chi Minh City', 'TP. Hồ Chí Minh'), lat: 10.8231, lon: 106.6297 },
  hanoi: { nom: L('Hanoï', 'Hanoi', 'Hà Nội'), lat: 21.0278, lon: 105.8342 },
};

// Ordre des passeports = ordre des lettres dans VISAS.
export const PASSEPORTS = [
  { id: 'CA', nom: L('Canada', 'Canada', 'Canada'), drapeau: '🇨🇦', devise: 'CAD', depart: 'montreal', chez: 'canada',
    lien: d => LANGUE === 'fr' ? (d.slugCA ? `https://voyage.gc.ca/destinations/${d.slugCA}` : 'https://voyage.gc.ca/') : (d.slugCA ? `https://travel.gc.ca/destinations/${d.slugCA}` : 'https://travel.gc.ca/'), source: L('Voyage.gc.ca (gouvernement du Canada)', 'Travel.gc.ca (Government of Canada)', 'Travel.gc.ca (Chính phủ Canada)') },
  { id: 'FR', nom: L('France', 'France', 'Pháp'), drapeau: '🇫🇷', devise: 'EUR', depart: 'paris', chez: 'france',
    lien: d => d.slugFR ? `https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/conseils-par-pays-destination/${d.slugFR}/` : 'https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/', source: 'France Diplomatie' },
  { id: 'BE', nom: L('Belgique', 'Belgium', 'Bỉ'), drapeau: '🇧🇪', devise: 'EUR', depart: 'bruxelles', chez: null,
    lien: () => 'https://diplomatie.belgium.be/fr/pays', source: L('SPF Affaires étrangères (Belgique)', 'FPS Foreign Affairs (Belgium)', 'Bộ Ngoại giao Bỉ') },
  { id: 'CH', nom: L('Suisse', 'Switzerland', 'Thụy Sĩ'), drapeau: '🇨🇭', devise: 'CHF', depart: 'geneve', chez: 'suisse',
    lien: () => 'https://www.eda.admin.ch/eda/fr/dfae/representations-et-conseils-pour-les-voyages.html', source: L('DFAE (Suisse)', 'FDFA (Switzerland)', 'Bộ Ngoại giao Thụy Sĩ') },
  { id: 'US', nom: L('États-Unis', 'United States', 'Hoa Kỳ'), drapeau: '🇺🇸', devise: 'USD', depart: 'newyork', chez: 'etatsunis',
    lien: () => 'https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages.html', source: 'U.S. Department of State' },
  { id: 'VN', nom: L('Vietnam', 'Vietnam', 'Việt Nam'), drapeau: '🇻🇳', devise: 'VND', depart: 'hcm', chez: 'vietnam',
    lien: () => 'https://lanhsuvietnam.gov.vn/', source: L('Département consulaire du Vietnam', 'Consular Department of Vietnam', 'Cục Lãnh sự Việt Nam') },
];

export const DEVISES = {
  CAD: { nom: L('dollar canadien', 'Canadian dollar', 'đô la Canada'), secours: 1.38 },
  EUR: { nom: L('euro', 'euro', 'euro'), secours: 0.86 },
  CHF: { nom: L('franc suisse', 'Swiss franc', 'franc Thụy Sĩ'), secours: 0.80 },
  USD: { nom: L('dollar américain', 'US dollar', 'đô la Mỹ'), secours: 1 },
  VND: { nom: L('dong vietnamien', 'Vietnamese dong', 'đồng Việt Nam'), secours: 26000 },
};

// H = chez toi, L = sans visa, A = autorisation électronique, R = visa à l'arrivée / e-VOA,
// E = e-visa à demander avant le départ, V = visa à l'ambassade, ? = à vérifier.
export const STATUTS_VISA = {
  H: { label: L('Chez toi', 'Home country', 'Nước của bạn'), emoji: '🏠', facilite: 1, classe: 'ok',
    texte: L('C’est ton pays : ta pièce d’identité suffit.', 'It’s your own country: your ID is all you need.', 'Đây là nước của bạn: chỉ cần giấy tờ tùy thân.') },
  L: { label: L('Sans visa', 'Visa-free', 'Miễn thị thực'), emoji: '✅', facilite: 1, classe: 'ok',
    texte: L('Aucun visa pour un séjour touristique court. Ton passeport doit en général être valide 6 mois après le retour.', 'No visa needed for a short tourist stay. Your passport usually has to be valid for 6 months after your return.', 'Không cần thị thực cho chuyến du lịch ngắn ngày. Hộ chiếu thường phải còn hạn 6 tháng sau ngày về.') },
  A: { label: L('Autorisation en ligne', 'Online authorization', 'Cấp phép trực tuyến'), emoji: '📲', facilite: .85, classe: 'ok',
    texte: L('Pas de visa, mais une autorisation électronique à demander en ligne avant le départ (rapide, quelques dollars).', 'No visa, but an electronic travel authorization to apply for online before you leave (quick, a few dollars).', 'Không cần thị thực, nhưng phải xin giấy phép điện tử trực tuyến trước khi đi (nhanh, vài đô la).') },
  R: { label: L('Visa à l’arrivée', 'Visa on arrival', 'Thị thực khi đến'), emoji: '🛬', facilite: .7, classe: 'moyen',
    texte: L('Visa obtenu à l’arrivée ou en ligne juste avant (e-VOA), contre des frais.', 'Visa issued on arrival, or online just before (e-VOA), for a fee.', 'Thị thực cấp khi đến nơi hoặc trực tuyến ngay trước chuyến đi (e-VOA), có tính phí.') },
  E: { label: L('e-visa', 'e-Visa', 'Thị thực điện tử'), emoji: '💻', facilite: .6, classe: 'moyen',
    texte: L('Visa électronique à demander en ligne avant le départ : comptez quelques jours.', 'Electronic visa to apply for online before you leave: allow a few days.', 'Thị thực điện tử xin trực tuyến trước khi đi: cần vài ngày.') },
  V: { label: L('Visa requis', 'Visa required', 'Cần thị thực'), emoji: '📮', facilite: .25, classe: 'dur',
    texte: L('Visa à demander à l’ambassade ou au consulat avant le départ : prévoyez plusieurs semaines.', 'Visa to apply for at the embassy or consulate before you leave: allow several weeks.', 'Phải xin thị thực tại đại sứ quán hoặc lãnh sự quán trước khi đi: cần vài tuần.') },
  '?': { label: L('À vérifier', 'Check first', 'Cần kiểm tra'), emoji: '❔', facilite: .5, classe: 'moyen',
    texte: L('Les règles changent souvent pour ce passeport : vérifiez auprès de l’ambassade avant de réserver.', 'The rules change often for this passport: check with the embassy before booking.', 'Quy định với hộ chiếu này thay đổi thường xuyên: hãy hỏi đại sứ quán trước khi đặt vé.') },
};

const SCHENGEN_NORD_AM = L('Jusqu’à 90 jours sur toute période de 180 jours dans l’espace Schengen. L’autorisation en ligne ETIAS est annoncée pour fin 2026 : vérifiez avant de partir.',
  'Up to 90 days in any 180-day period in the Schengen Area. The ETIAS online authorization is expected in late 2026: check before you go.',
  'Tối đa 90 ngày trong mỗi 180 ngày ở khối Schengen. Giấy phép trực tuyến ETIAS dự kiến áp dụng cuối năm 2026: hãy kiểm tra trước khi đi.');
const SCHENGEN_UE = L('Libre circulation : carte d’identité ou passeport suffit.', 'Free movement: an ID card or passport is enough.', 'Tự do đi lại: chỉ cần thẻ căn cước hoặc hộ chiếu.');
const SCHENGEN_VN = L('Visa Schengen (court séjour) à demander au consulat du pays de première entrée.', 'Schengen visa (short stay) to apply for at the consulate of your first country of entry.', 'Xin thị thực Schengen (ngắn hạn) tại lãnh sự quán của nước nhập cảnh đầu tiên.');

// Lettres dans l'ordre : CA, FR, BE, CH, US, VN. notes : précisions par passeport.
export const VISAS = {
  france: ['LHLLLV', { CA: SCHENGEN_NORD_AM, US: SCHENGEN_NORD_AM, BE: SCHENGEN_UE, CH: SCHENGEN_UE, VN: SCHENGEN_VN }],
  italie: ['LLLLLV', 'schengen'], espagne: ['LLLLLV', 'schengen'], portugal: ['LLLLLV', 'schengen'],
  grece: ['LLLLLV', 'schengen'], croatie: ['LLLLLV', 'schengen'], islande: ['LLLLLV', 'schengen'],
  paysbas: ['LLLLLV', 'schengen'],
  suisse: ['LLLHLV', { CA: SCHENGEN_NORD_AM, US: SCHENGEN_NORD_AM, FR: SCHENGEN_UE, BE: SCHENGEN_UE, VN: SCHENGEN_VN }],
  irlande: ['LLLLLV', { CA: 'Jusqu’à 90 jours. L’Irlande ne fait pas partie de l’espace Schengen.', US: 'Jusqu’à 90 jours. L’Irlande ne fait pas partie de l’espace Schengen.', FR: SCHENGEN_UE, BE: SCHENGEN_UE }],
  royaumeuni: ['AAAAAV', { all: 'ETA (autorisation électronique de voyage) à demander en ligne avant le départ, environ 16 £. Passeport obligatoire.' }],
  maroc: ['LLLLLV', { all: 'Jusqu’à 90 jours sans visa.' }],
  tunisie: ['LLLLL?', { all: 'Séjour touristique sans visa (durée selon la nationalité).' }],
  egypte: ['RRRRR?', { all: 'Visa à l’arrivée (environ 25 $ US) ou e-visa en ligne. Le Sinaï (Charm el-Cheikh) a parfois un régime spécial.' }],
  tanzanie: ['EEEEE?', { all: 'e-visa en ligne avant le départ (environ 50 $ US, 100 $ US pour les Américains).' }],
  afriquedusud: ['LLLLLV', { all: 'Jusqu’à 90 jours sans visa. Il faut 2 pages vierges dans le passeport.' }],
  turquie: ['LLLLLV', { CA: 'Exemption de visa récente (jusqu’à 90 jours) : vérifiez avant de réserver.', US: 'Exemption de visa récente (jusqu’à 90 jours) : vérifiez avant de réserver.', FR: 'Jusqu’à 90 jours, carte d’identité acceptée.', BE: 'Jusqu’à 90 jours, carte d’identité acceptée.', CH: 'Jusqu’à 90 jours, carte d’identité acceptée.' }],
  jordanie: ['RRRRRV', { all: 'Visa à l’arrivée, ou inclus dans le Jordan Pass (avec l’entrée à Pétra) si vous restez au moins 3 nuits.' }],
  emirats: ['LLLLLE', { VN: 'Visa électronique, souvent demandé par la compagnie aérienne ou l’hôtel.', all: 'Visa gratuit à l’arrivée.' }],
  japon: ['LLLLLV', { all: 'Jusqu’à 90 jours sans visa. Remplissez Visit Japan Web pour passer la douane plus vite.' }],
  coree: ['AAAAAV', { all: 'K-ETA en ligne avant le départ (certaines nationalités en ont été exemptées temporairement : vérifiez).' }],
  vietnam: ['ELELEH', { CA: 'e-visa en ligne sur le portail officiel, jusqu’à 90 jours.', US: 'e-visa en ligne sur le portail officiel, jusqu’à 90 jours.', FR: 'Exemption de 45 jours. Au-delà : e-visa.', CH: 'Exemption de 45 jours. Au-delà : e-visa.', BE: 'e-visa en ligne jusqu’à 90 jours (une exemption a pu être ajoutée : vérifiez).' }],
  thailande: ['LLLLLL', { all: 'Exemption de visa (30 à 60 jours selon les règles en vigueur). Carte d’arrivée numérique TDAC à remplir en ligne avant le vol.', VN: 'Exemption ASEAN de 30 jours. Carte d’arrivée numérique TDAC à remplir en ligne.' }],
  indonesie: ['RRRRRL', { all: 'e-VOA en ligne ou visa à l’arrivée (environ 500 000 IDR), plus la taxe touristique de Bali.', VN: 'Exemption ASEAN de 30 jours (plus la taxe touristique de Bali).' }],
  philippines: ['LLLLLL', { all: 'Jusqu’à 30 jours sans visa. Formulaire eTravel à remplir avant l’arrivée.', VN: 'Exemption ASEAN de 21 jours. Formulaire eTravel à remplir avant l’arrivée.' }],
  inde: ['VEEEEE', { CA: 'Le e-Visa a été suspendu pour les Canadiens en 2023 : visa classique au centre de visas (vérifiez s’il a été rétabli).', all: 'e-Visa touristique en ligne, au moins 4 jours avant l’arrivée.' }],
  srilanka: ['AAAAAA', { all: 'ETA en ligne avant le départ (gratuite pour certaines nationalités selon la période).' }],
  australie: ['AAAAAV', { CA: 'ETA à demander dans l’application officielle Australian ETA.', US: 'ETA à demander dans l’application officielle Australian ETA.', all: 'eVisitor gratuit à demander en ligne.' }],
  nz: ['AAAAAV', { all: 'NZeTA en ligne ou par application, plus la taxe touristique IVL.' }],
  canada: ['HAAALV', { all: 'AVE (autorisation de voyage électronique) en ligne, environ 7 $ CA, si vous arrivez en avion.', US: 'Pas de visa ni d’AVE pour les citoyens américains.' }],
  etatsunis: ['LAAAHV', { CA: 'Pas de visa : passeport (ou carte NEXUS) suffisant.', all: 'ESTA à demander en ligne avant le départ.' }],
  mexique: ['LLLLLV', { all: 'Jusqu’à 180 jours sans visa (durée fixée par l’agent à l’arrivée).', VN: 'Exemption possible si vous avez un visa valide des États-Unis, du Canada, du Royaume-Uni, du Japon ou de l’espace Schengen.' }],
  cuba: ['EEEEV?', { all: 'Carte de tourisme / e-visa obligatoire, souvent fournie par le voyagiste ou la compagnie aérienne. Formulaire D’Viajeros avant l’arrivée.', US: 'Le tourisme est interdit par la loi américaine : voyages possibles seulement dans 12 catégories autorisées.' }],
  repdom: ['LLLLLV', { all: 'Sans visa (taxe touristique incluse dans le billet). Formulaire électronique E-Ticket à remplir avant le départ.' }],
  costarica: ['LLLLLV', { all: 'Sans visa (jusqu’à 180 jours). Billet de retour exigé.' }],
  perou: ['LLLLLV', { all: 'Sans visa (durée fixée à l’arrivée, souvent 90 jours).' }],
  bresil: ['ELLLEV', { CA: 'e-visa obligatoire depuis avril 2025.', US: 'e-visa obligatoire depuis avril 2025.', all: 'Jusqu’à 90 jours sans visa.' }],
  argentine: ['LLLLLV', { all: 'Jusqu’à 90 jours sans visa.' }],
  chili: ['LLLLLV', { all: 'Jusqu’à 90 jours sans visa.' }],
  colombie: ['LLLLLV', { all: 'Jusqu’à 90 jours sans visa. Formulaire Check-MIG en ligne avant le vol.' }],
};

const SCHENGEN = { CA: SCHENGEN_NORD_AM, US: SCHENGEN_NORD_AM, FR: SCHENGEN_UE, BE: SCHENGEN_UE, CH: SCHENGEN_UE, VN: SCHENGEN_VN };

export function visaPour(destId, passId) {
  const [lettres, notes] = VISAS[destId];
  const i = PASSEPORTS.findIndex(p => p.id === passId);
  const code = lettres[i];
  const n = notes === 'schengen' ? SCHENGEN : { ...notes, ...TRAD?.VISAS[destId] };
  const note = code === 'H' ? '' : (n[passId] ?? n.all ?? '');
  return { code, ...STATUTS_VISA[code], note };
}

const BASE = [
  // ---------------- Europe ----------------
  { id: 'france', nom: 'France', iso: 'FR', region: 'europe', ville: 'Paris', lat: 48.8566, lon: 2.3522,
    photo: 'Mont-Saint-Michel', lieux: ['Paris', 'Château de Chambord', 'Gorges du Verdon'], wiki: 'France', slugCA: 'france', slugFR: null,
    pitch: 'Châteaux, villages perchés, Paris et ses musées, la Provence et ses champs de lavande : un pays où chaque région a sa cuisine.',
    budget: [100, 210], int: [3, 4, 5, 5, 3, 5, 4, 3], mois: '--ooBBooBo-o', fr: 2, vig: 2,
    plats: ['Croissant', 'Bœuf bourguignon', 'Plateau de fromages'], mot: null, pourboire: 'Service compris ; on arrondit si on est content.', prise: 'C, E',
    astuces: ['On dit « bonjour » en entrant dans une boutique : c’est important.', 'Réservez les grands musées en ligne pour éviter les files.'] },
  { id: 'italie', nom: 'Italie', iso: 'IT', region: 'europe', ville: 'Rome', lat: 41.9028, lon: 12.4964,
    photo: 'Colisée', lieux: ['Venise', 'Florence', 'Côte amalfitaine'], wiki: 'Italie', slugCA: 'italy', slugFR: 'italie',
    pitch: 'Un musée à ciel ouvert : ruines romaines, art de la Renaissance, côtes spectaculaires et la meilleure pizza du monde.',
    budget: [95, 200], int: [4, 4, 5, 5, 3, 4, 4, 3], mois: '--oBBoooBB--', fr: 0, vig: 1,
    plats: ['Pizza napolitaine', 'Pâtes cacio e pepe', 'Gelato'], mot: ['Buongiorno', 'Bonjour'], pourboire: 'Le « coperto » (couvert) est souvent facturé ; pourboire facultatif.', prise: 'C, F, L',
    astuces: ['Le cappuccino se boit le matin ; l’espresso, toute la journée.', 'Épaules et genoux couverts pour entrer dans les églises.'] },
  { id: 'espagne', nom: 'Espagne', iso: 'ES', region: 'europe', ville: 'Madrid', lat: 40.4168, lon: -3.7038,
    photo: 'Sagrada Família', lieux: ['Alhambra', 'Séville', 'Majorque'], wiki: 'Espagne', slugCA: 'spain', slugFR: 'espagne',
    pitch: 'Soleil, tapas, flamenco et architecture mauresque : on y vit dehors et on dîne tard.',
    budget: [80, 170], int: [5, 3, 5, 5, 3, 5, 4, 4], mois: '--oBBBooBBo-', fr: 0, vig: 1,
    plats: ['Paella', 'Tapas', 'Churros con chocolate'], mot: ['Hola', 'Bonjour'], pourboire: 'Facultatif : on laisse la monnaie.', prise: 'C, F',
    astuces: ['On dîne rarement avant 21 h.', 'Beaucoup de petits commerces ferment en début d’après-midi.'] },
  { id: 'portugal', nom: 'Portugal', iso: 'PT', region: 'europe', ville: 'Lisbonne', lat: 38.7223, lon: -9.1393,
    photo: 'Lisbonne', lieux: ['Porto', 'Sintra', 'Algarve'], wiki: 'Portugal', slugCA: 'portugal', slugFR: 'portugal',
    pitch: 'Tramways jaunes, azulejos, fado et plages de l’Algarve : l’Europe douce et abordable.',
    budget: [70, 150], int: [5, 4, 4, 5, 3, 4, 4, 4], mois: '--oBBBooBBo-', fr: 0, vig: 1,
    plats: ['Pastel de nata', 'Bacalhau', 'Francesinha'], mot: ['Olá / Obrigado', 'Bonjour / Merci'], pourboire: 'Environ 5 à 10 % au restaurant.', prise: 'C, F',
    astuces: ['Prévoyez de bonnes chaussures : les rues pavées sont raides.', 'Le pain et les olives posés sur la table sont payants si on y touche.'] },
  { id: 'grece', nom: 'Grèce', iso: 'GR', region: 'europe', ville: 'Athènes', lat: 37.9838, lon: 23.7275,
    photo: 'Santorin', lieux: ['Acropole d\'Athènes', 'Météores', 'Crète'], wiki: 'Grèce', slugCA: 'greece', slugFR: 'grece',
    pitch: 'Les dieux de l’Olympe, des centaines d’îles et une mer turquoise : le berceau de la démocratie en mode vacances.',
    budget: [75, 160], int: [5, 3, 5, 4, 3, 3, 4, 5], mois: '---oBBooBo--', fr: 0, vig: 1,
    plats: ['Moussaka', 'Souvlaki', 'Salade grecque'], mot: ['Kaliméra', 'Bonjour'], pourboire: 'Environ 5 à 10 %.', prise: 'C, F',
    astuces: ['Réservez les ferries à l’avance en été.', 'Un petit mouvement de tête vers le haut veut dire « non ».'] },
  { id: 'croatie', nom: 'Croatie', iso: 'HR', region: 'europe', ville: 'Dubrovnik', lat: 42.6507, lon: 18.0944,
    photo: 'Dubrovnik', lieux: ['Parc national des lacs de Plitvice', 'Split', 'Hvar'], wiki: 'Croatie', slugCA: 'croatia', slugFR: 'croatie',
    pitch: 'Remparts médiévaux, îles sauvages et lacs turquoise en cascade sur la côte adriatique.',
    budget: [80, 170], int: [5, 5, 4, 3, 3, 3, 4, 4], mois: '---oBBooBo--', fr: 0, vig: 1,
    plats: ['Peka', 'Risotto noir', 'Fritule'], mot: ['Dobar dan', 'Bonjour'], pourboire: 'Environ 10 % apprécié.', prise: 'C, F',
    astuces: ['Juillet-août est très fréquenté : réservez tôt.', 'Plages de galets : prévoyez des sandales d’eau.'] },
  { id: 'islande', nom: 'Islande', iso: 'IS', region: 'europe', ville: 'Reykjavik', lat: 64.1466, lon: -21.9426,
    photo: 'Skógafoss', lieux: ['Jökulsárlón', 'Geysir', 'Gullfoss'], wiki: 'Islande', slugCA: 'iceland', slugFR: 'islande',
    pitch: 'Volcans, glaciers, geysers et aurores boréales : une planète à part, à quelques heures de vol.',
    budget: [150, 300], int: [1, 5, 3, 3, 5, 2, 4, 4], mois: 'oooooBBBBo-o', fr: 0, vig: 1,
    plats: ['Skyr', 'Soupe d’agneau', 'Hot-dog islandais'], mot: ['Góðan daginn', 'Bonjour'], pourboire: 'Pas attendu : le service est inclus.', prise: 'C, F',
    astuces: ['La météo change vite : habillez-vous en couches.', 'Les aurores boréales se voient surtout de septembre à mars.'] },
  { id: 'irlande', nom: 'Irlande', iso: 'IE', region: 'europe', ville: 'Dublin', lat: 53.3498, lon: -6.2603,
    photo: 'Falaises de Moher', lieux: ['Dublin', 'Anneau du Kerry', 'Connemara'], wiki: 'Irlande (pays)', slugCA: 'ireland', slugFR: 'irlande',
    pitch: 'Falaises vertigineuses, pubs chaleureux et musique trad’ : l’île verte se découvre en voiture.',
    budget: [110, 220], int: [2, 4, 4, 3, 3, 4, 4, 3], mois: '--ooBBBBo---', fr: 0, vig: 1,
    plats: ['Irish stew', 'Pain au bicarbonate', 'Fish and chips'], mot: ['Dia duit', 'Bonjour (irlandais)'], pourboire: 'Environ 10 % au restaurant, rien au pub.', prise: 'G',
    astuces: ['On conduit à gauche.', 'Au pub, on commande au comptoir et chacun paie sa tournée.'] },
  { id: 'royaumeuni', nom: 'Royaume-Uni', iso: 'GB', region: 'europe', ville: 'Londres', lat: 51.5074, lon: -0.1278,
    photo: 'Tower Bridge', lieux: ['Édimbourg', 'Stonehenge', 'Highlands'], wiki: 'Royaume-Uni', slugCA: 'united-kingdom', slugFR: 'royaume-uni',
    pitch: 'Londres et ses musées gratuits, châteaux écossais, campagne anglaise : histoire et humour britannique.',
    budget: [120, 250], int: [2, 4, 5, 4, 3, 5, 5, 3], mois: '--ooBBBBBo-o', fr: 0, vig: 1,
    plats: ['Fish and chips', 'Afternoon tea', 'Full breakfast'], mot: ['Cheers!', 'Merci / Santé'], pourboire: '10 à 12,5 %, souvent déjà ajouté.', prise: 'G',
    astuces: ['Les grands musées de Londres sont gratuits.', 'Payez le métro sans contact : le prix est plafonné chaque jour.'] },
  { id: 'paysbas', nom: 'Pays-Bas', iso: 'NL', region: 'europe', ville: 'Amsterdam', lat: 52.3676, lon: 4.9041,
    photo: 'Amsterdam', lieux: ['Kinderdijk', 'Keukenhof', 'Rotterdam'], wiki: 'Pays-Bas', slugCA: 'netherlands', slugFR: 'pays-bas',
    pitch: 'Canaux, vélos, moulins et champs de tulipes : un petit pays plat plein de surprises.',
    budget: [110, 220], int: [2, 3, 4, 3, 2, 5, 4, 3], mois: '--oBBBBBo---', fr: 0, vig: 1,
    plats: ['Stroopwafel', 'Hareng cru', 'Poffertjes'], mot: ['Goedendag', 'Bonjour'], pourboire: 'Arrondir, ou 5 à 10 % au restaurant.', prise: 'C, F',
    astuces: ['Attention aux pistes cyclables : les vélos ont la priorité.', 'La maison d’Anne Frank se réserve uniquement en ligne.'] },
  { id: 'suisse', nom: 'Suisse', iso: 'CH', region: 'europe', ville: 'Lucerne', lat: 47.0502, lon: 8.3093,
    photo: 'Cervin', lieux: ['Lac Léman', 'Lucerne', 'Jungfraujoch'], wiki: 'Suisse', slugCA: 'switzerland', slugFR: 'suisse',
    pitch: 'Sommets enneigés, lacs miroirs et trains panoramiques : la carte postale parfaite, mais chère.',
    budget: [170, 340], int: [1, 5, 3, 4, 4, 3, 5, 4], mois: 'BBo-oBBBBo-B', fr: 2, vig: 1,
    plats: ['Fondue', 'Rösti', 'Chocolat suisse'], mot: ['Grüezi', 'Bonjour (suisse alémanique)'], pourboire: 'Service inclus ; on arrondit.', prise: 'J, C',
    astuces: ['Le Swiss Travel Pass couvre trains, bateaux et musées.', 'L’eau des fontaines publiques est potable.'] },

  // ---------------- Afrique et Moyen-Orient ----------------
  { id: 'maroc', nom: 'Maroc', iso: 'MA', region: 'afrique', ville: 'Marrakech', lat: 31.6295, lon: -7.9811,
    photo: 'Chefchaouen', lieux: ['Marrakech', 'Merzouga', 'Fès'], wiki: 'Maroc', slugCA: 'morocco', slugFR: 'maroc',
    pitch: 'Souks parfumés, riads, nuits dans le désert et montagnes de l’Atlas : dépaysement total à petit prix.',
    budget: [40, 110], int: [3, 4, 5, 5, 4, 4, 4, 4], mois: 'ooBBBo--oBBo', fr: 1, vig: 2,
    plats: ['Tajine', 'Couscous', 'Thé à la menthe'], mot: ['Salam alikoum', 'Bonjour (arabe)'], pourboire: 'Environ 10 % au restaurant ; petits pourboires courants.', prise: 'C, E',
    astuces: ['On négocie dans les souks, toujours avec le sourire.', 'Demandez avant de photographier quelqu’un.'] },
  { id: 'tunisie', nom: 'Tunisie', iso: 'TN', region: 'afrique', ville: 'Tunis', lat: 36.8065, lon: 10.1815,
    photo: 'Sidi Bou Saïd', lieux: ['Djerba', 'Carthage', 'Amphithéâtre d\'El Jem'], wiki: 'Tunisie', slugCA: 'tunisia', slugFR: 'tunisie',
    pitch: 'Villages bleus et blancs, ruines de Carthage, Sahara et plages : la Méditerranée en français.',
    budget: [40, 95], int: [5, 3, 4, 4, 3, 2, 4, 5], mois: '--oBBBooBBo-', fr: 1, vig: 2,
    plats: ['Couscous au poisson', 'Brik à l’œuf', 'Lablabi'], mot: ['Aslema', 'Salut (tunisien)'], pourboire: 'Environ 10 % apprécié.', prise: 'C, E',
    astuces: ['Le dinar ne peut pas sortir du pays : changez sur place.', 'Tenue couverte pour visiter les mosquées.'] },
  { id: 'egypte', nom: 'Égypte', iso: 'EG', region: 'afrique', ville: 'Le Caire', lat: 30.0444, lon: 31.2357,
    photo: 'Pyramides de Gizeh', lieux: ['Louxor', 'Abou Simbel', 'Temple de Karnak'], wiki: 'Égypte', slugCA: 'egypt', slugFR: 'egypte',
    pitch: 'Pyramides, croisière sur le Nil, temples géants et plongée dans la mer Rouge : 5 000 ans d’histoire.',
    budget: [40, 110], int: [4, 2, 5, 4, 4, 4, 3, 4], mois: 'BBBo----oBBB', fr: 0, vig: 3,
    plats: ['Koshari', 'Ful medames', 'Om Ali'], mot: ['Shukran', 'Merci'], pourboire: 'Le « bakchich » fait partie du quotidien : gardez des petites coupures.', prise: 'C, F',
    astuces: ['Fixez le prix des taxis et des balades avant de partir.', 'Les sites ouvrent tôt : visitez avant la chaleur.'] },
  { id: 'tanzanie', nom: 'Tanzanie', iso: 'TZ', region: 'afrique', ville: 'Arusha', lat: -3.3869, lon: 36.683,
    photo: 'Kilimandjaro', lieux: ['Parc national du Serengeti', 'Zanzibar', 'Cratère du Ngorongoro'], wiki: 'Tanzanie', slugCA: 'tanzania', slugFR: 'tanzanie',
    pitch: 'Safari dans le Serengeti, ascension du Kilimandjaro puis plages de sable blanc à Zanzibar.',
    budget: [90, 250], int: [5, 5, 3, 3, 5, 1, 3, 4], mois: 'BBo--BBBBBoB', fr: 0, vig: 2,
    plats: ['Ugali', 'Nyama choma', 'Pilau de Zanzibar'], mot: ['Jambo / Asante', 'Bonjour / Merci'], pourboire: 'Pourboires attendus pour les guides et chauffeurs de safari.', prise: 'D, G',
    astuces: ['Un certificat de fièvre jaune peut être demandé selon votre itinéraire.', 'À Zanzibar, couvrez épaules et genoux hors des plages.'] },
  { id: 'afriquedusud', nom: 'Afrique du Sud', iso: 'ZA', region: 'afrique', ville: 'Le Cap', lat: -33.9249, lon: 18.4241,
    photo: 'Montagne de la Table', lieux: ['Parc national Kruger', 'Cap de Bonne-Espérance', 'Route des Jardins'], wiki: 'Afrique du Sud', slugCA: 'south-africa', slugFR: 'afrique-du-sud',
    pitch: 'Les Big Five au Kruger, vignobles, pingouins et routes côtières : un monde en un seul pays.',
    budget: [60, 150], int: [4, 5, 4, 4, 5, 4, 4, 4], mois: 'BBBooooooBBB', fr: 0, vig: 2,
    plats: ['Braai', 'Bobotie', 'Biltong'], mot: ['Sawubona', 'Bonjour (zoulou)'], pourboire: '10 à 15 % au restaurant ; un pourboire aux gardiens de voiture.', prise: 'M, N, C',
    astuces: ['Évitez de marcher seul la nuit en ville.', 'Les pingouins de Boulders Beach se visitent toute l’année.'] },
  { id: 'turquie', nom: 'Turquie', iso: 'TR', region: 'afrique', ville: 'Istanbul', lat: 41.0082, lon: 28.9784,
    photo: 'Cappadoce', lieux: ['Sainte-Sophie', 'Pamukkale', 'Éphèse'], wiki: 'Turquie', slugCA: 'turkey', slugFR: 'turquie',
    pitch: 'Entre Europe et Asie : bazars d’Istanbul, montgolfières de Cappadoce et côte turquoise.',
    budget: [50, 120], int: [4, 4, 5, 5, 4, 5, 4, 4], mois: '--oBBBooBBo-', fr: 0, vig: 2,
    plats: ['Kebab', 'Baklava', 'Simit'], mot: ['Merhaba / Teşekkürler', 'Bonjour / Merci'], pourboire: 'Environ 5 à 10 %.', prise: 'C, F',
    astuces: ['Les mosquées se visitent hors des heures de prière, en tenue couverte.', 'Le thé (çay) offert est un signe d’hospitalité.'] },
  { id: 'jordanie', nom: 'Jordanie', iso: 'JO', region: 'afrique', ville: 'Pétra', lat: 30.3285, lon: 35.4444,
    photo: 'Pétra', lieux: ['Wadi Rum', 'Mer Morte', 'Jerash'], wiki: 'Jordanie', slugCA: 'jordan', slugFR: 'jordanie',
    pitch: 'La cité rose de Pétra, les nuits étoilées du Wadi Rum et la flottaison dans la mer Morte.',
    budget: [70, 160], int: [2, 4, 5, 4, 5, 2, 3, 4], mois: '--oBBo--oBB-', fr: 0, vig: 2,
    plats: ['Mansaf', 'Falafel', 'Knafeh'], mot: ['Marhaba', 'Bonjour'], pourboire: 'Environ 10 % au restaurant.', prise: 'C, D, F, G, J',
    astuces: ['Le Jordan Pass (visa + Pétra) s’achète avant le départ.', 'Prévoyez 2 jours pour Pétra : le site est immense.'] },
  { id: 'emirats', nom: 'Émirats arabes unis', iso: 'AE', region: 'afrique', ville: 'Dubaï', lat: 25.2048, lon: 55.2708,
    photo: 'Burj Khalifa', lieux: ['Grande mosquée Cheikh Zayed', 'Dubaï', 'Abou Dabi'], wiki: 'Émirats arabes unis', slugCA: 'united-arab-emirates', slugFR: 'emirats-arabes-unis',
    pitch: 'Gratte-ciel records, désert doré, plages et centres commerciaux géants : le futur au soleil.',
    budget: [120, 280], int: [4, 2, 3, 4, 3, 5, 5, 4], mois: 'BBBo----oBBB', fr: 0, vig: 2,
    plats: ['Machboos', 'Luqaimat', 'Shawarma'], mot: ['Shukran', 'Merci'], pourboire: 'Environ 10 %, souvent inclus.', prise: 'G',
    astuces: ['Tenue modeste dans les lieux publics et les mosquées.', 'Pendant le ramadan, on évite de manger en public le jour.'] },

  // ---------------- Asie et Océanie ----------------
  { id: 'japon', nom: 'Japon', iso: 'JP', region: 'asie', ville: 'Tokyo', lat: 35.6762, lon: 139.6503,
    photo: 'Mont Fuji', lieux: ['Kyoto', 'Fushimi Inari-taisha', 'Tokyo'], wiki: 'Japon', slugCA: 'japan', slugFR: 'japon',
    pitch: 'Temples zen, néons de Tokyo, trains ultra-rapides et une cuisine incroyable : tradition et futur main dans la main.',
    budget: [85, 190], int: [3, 4, 5, 5, 3, 5, 5, 4], mois: 'ooBBBooooBBo', fr: 0, vig: 1,
    plats: ['Ramen', 'Sushi', 'Okonomiyaki'], mot: ['Konnichiwa / Arigatō', 'Bonjour / Merci'], pourboire: 'Pas de pourboire : cela peut gêner.', prise: 'A, B',
    astuces: ['Gardez vos déchets : il y a peu de poubelles publiques.', 'On retire ses chaussures dans les maisons, temples et ryokans.'] },
  { id: 'coree', nom: 'Corée du Sud', iso: 'KR', region: 'asie', ville: 'Séoul', lat: 37.5665, lon: 126.978, slugCA: 'south-korea', slugFR: 'coree-du-sud',
    photo: 'Gyeongbokgung', lieux: ['Séoul', 'Busan', 'Gyeongju'], wiki: 'Corée du Sud',
    pitch: 'K-pop, palais royaux, marchés de rue et montagnes : Séoul ne dort jamais.',
    budget: [70, 150], int: [3, 4, 4, 5, 3, 5, 4, 3], mois: '--oBBo--BBB-', fr: 0, vig: 1,
    plats: ['Bibimbap', 'Barbecue coréen', 'Tteokbokki'], mot: ['Annyeonghaseyo', 'Bonjour'], pourboire: 'Pas de pourboire.', prise: 'C, F',
    astuces: ['Installez Naver Map ou KakaoMap : Google Maps y est limité.', 'La carte T-money sert pour le métro, le bus et les dépanneurs.'] },
  { id: 'vietnam', nom: 'Vietnam', iso: 'VN', region: 'asie', ville: 'Hanoï', lat: 21.0278, lon: 105.8342, slugCA: 'vietnam', slugFR: 'vietnam',
    photo: 'Baie d\'Along', lieux: ['Hội An', 'Hanoï', 'Sa Pa'], wiki: 'Viêt Nam',
    pitch: 'Baie d’Along, rizières en terrasses, lanternes de Hội An et soupe phở à chaque coin de rue.',
    budget: [30, 80], int: [4, 5, 5, 5, 4, 4, 4, 4], mois: 'oBBBoooooBBo', fr: 0, vig: 1,
    plats: ['Phở', 'Bánh mì', 'Bún chả'], mot: ['Xin chào / Cảm ơn', 'Bonjour / Merci'], pourboire: 'Apprécié mais pas obligatoire.', prise: 'A, C',
    astuces: ['Traversez la rue d’un pas régulier : les motos vous contournent.', 'Utilisez Grab pour vos trajets en ville.'] },
  { id: 'thailande', nom: 'Thaïlande', iso: 'TH', region: 'asie', ville: 'Bangkok', lat: 13.7563, lon: 100.5018, slugCA: 'thailand', slugFR: 'thailande',
    photo: 'Wat Arun', lieux: ['Chiang Mai', 'Îles Phi Phi', 'Krabi'], wiki: 'Thaïlande',
    pitch: 'Temples dorés, îles de rêve, massages et cuisine de rue : le pays du sourire.',
    budget: [35, 95], int: [5, 4, 4, 5, 4, 5, 4, 5], mois: 'BBoooooo-oBB', fr: 0, vig: 1,
    plats: ['Pad thaï', 'Som tam', 'Riz gluant à la mangue'], mot: ['Sawasdee / Khop khun', 'Bonjour / Merci'], pourboire: 'On arrondit ; petits pourboires appréciés.', prise: 'A, B, C, O',
    astuces: ['Ne critiquez jamais la famille royale : c’est illégal.', 'On retire ses chaussures avant d’entrer dans un temple.'] },
  { id: 'indonesie', nom: 'Indonésie', iso: 'ID', region: 'asie', ville: 'Bali', lat: -8.65, lon: 115.2167, slugCA: 'indonesia', slugFR: 'indonesie',
    photo: 'Bali', lieux: ['Borobudur', 'Ubud', 'Parc national de Komodo'], wiki: 'Indonésie',
    pitch: '17 000 îles : rizières de Bali, temples de Java, dragons de Komodo et spots de surf.',
    budget: [35, 95], int: [5, 5, 4, 4, 4, 3, 4, 5], mois: '---oBBBBBo--', fr: 0, vig: 2,
    plats: ['Nasi goreng', 'Satay', 'Babi guling'], mot: ['Selamat pagi / Terima kasih', 'Bonjour / Merci'], pourboire: '5 à 10 %, souvent inclus.', prise: 'C, F',
    astuces: ['Bali perçoit une taxe touristique à payer en ligne.', 'Un sarong est demandé pour visiter les temples.'] },
  { id: 'philippines', nom: 'Philippines', iso: 'PH', region: 'asie', ville: 'Puerto Princesa', lat: 9.7392, lon: 118.7353, slugCA: 'philippines', slugFR: 'philippines',
    photo: 'Palawan', lieux: ['Bohol', 'Boracay', 'Rizières en terrasses des cordillères des Philippines'], wiki: 'Philippines',
    pitch: '7 000 îles, lagons turquoise, plongée et rizières en terrasses : un paradis tropical.',
    budget: [40, 100], int: [5, 5, 3, 3, 4, 2, 3, 5], mois: 'BBBBo-----oB', fr: 0, vig: 2,
    plats: ['Adobo', 'Lechon', 'Halo-halo'], mot: ['Mabuhay / Salamat', 'Bienvenue / Merci'], pourboire: 'Environ 10 %, souvent inclus.', prise: 'A, B, C',
    astuces: ['Remplissez le formulaire eTravel avant l’arrivée.', 'Les vols intérieurs sont le moyen le plus simple de sauter d’île en île.'] },
  { id: 'inde', nom: 'Inde', iso: 'IN', region: 'asie', ville: 'Jaipur', lat: 26.9124, lon: 75.7873, slugCA: 'india', slugFR: 'inde',
    photo: 'Taj Mahal', lieux: ['Jaipur', 'Varanasi', 'Kerala'], wiki: 'Inde',
    pitch: 'Palais du Rajasthan, Taj Mahal, épices du Kerala : une explosion de couleurs et de saveurs.',
    budget: [25, 75], int: [4, 4, 5, 5, 4, 4, 3, 4], mois: 'BBBo----oBBB', fr: 0, vig: 2,
    plats: ['Biryani', 'Masala dosa', 'Poulet au beurre'], mot: ['Namaste / Dhanyavaad', 'Bonjour / Merci'], pourboire: 'Environ 10 % au restaurant.', prise: 'C, D, M',
    astuces: ['Buvez de l’eau en bouteille scellée.', 'On mange et on donne avec la main droite.'] },
  { id: 'srilanka', nom: 'Sri Lanka', iso: 'LK', region: 'asie', ville: 'Kandy', lat: 7.2906, lon: 80.6337, slugCA: 'sri-lanka', slugFR: 'sri-lanka',
    photo: 'Sigiriya', lieux: ['Kandy', 'Galle', 'Parc national de Yala'], wiki: 'Sri Lanka',
    pitch: 'Plantations de thé, temples bouddhistes, léopards et plages : une petite île pleine de trésors.',
    budget: [35, 90], int: [5, 5, 5, 4, 4, 2, 4, 4], mois: 'BBBooooooooB', fr: 0, vig: 2,
    plats: ['Riz et curry', 'Hoppers', 'Kottu'], mot: ['Ayubowan', 'Longue vie (salutation)'], pourboire: 'Environ 10 %, souvent inclus.', prise: 'D, G, M',
    astuces: ['Le train Kandy–Ella est l’un des plus beaux trajets du monde.', 'Ne posez jamais dos à une statue de Bouddha pour une photo.'] },
  { id: 'australie', nom: 'Australie', iso: 'AU', region: 'asie', ville: 'Sydney', lat: -33.8688, lon: 151.2093, slugCA: 'australia', slugFR: 'australie',
    photo: 'Opéra de Sydney', lieux: ['Grande barrière de corail', 'Uluru', 'Great Ocean Road'], wiki: 'Australie',
    pitch: 'Kangourous, Grande Barrière de corail, outback rouge et surf : l’aventure à l’autre bout du monde.',
    budget: [100, 220], int: [5, 5, 3, 4, 5, 5, 5, 4], mois: 'BBBooooooBBB', fr: 0, vig: 1,
    plats: ['Meat pie', 'Barramundi', 'Pavlova'], mot: ['G’day', 'Salut'], pourboire: 'Pas obligatoire.', prise: 'I',
    astuces: ['Le soleil est très fort : chapeau et crème solaire.', 'Les distances sont immenses : prévoyez des vols intérieurs.'] },
  { id: 'nz', nom: 'Nouvelle-Zélande', iso: 'NZ', region: 'asie', ville: 'Queenstown', lat: -45.0312, lon: 168.6626, slugCA: 'new-zealand', slugFR: 'nouvelle-zelande',
    photo: 'Milford Sound', lieux: ['Queenstown', 'Rotorua', 'Mont Cook'], wiki: 'Nouvelle-Zélande',
    pitch: 'Fjords, volcans, glaciers et culture maorie : la nature en version grand écran.',
    budget: [100, 210], int: [3, 5, 3, 3, 5, 2, 4, 4], mois: 'BBBoooooooBB', fr: 0, vig: 1,
    plats: ['Hāngi', 'Pavlova', 'Agneau néo-zélandais'], mot: ['Kia ora', 'Bonjour (maori)'], pourboire: 'Pas attendu.', prise: 'I',
    astuces: ['Biosécurité stricte : déclarez nourriture et matériel de randonnée.', 'Les Great Walks se réservent des mois à l’avance.'] },

  // ---------------- Amériques ----------------
  { id: 'canada', nom: 'Canada', iso: 'CA', region: 'ameriques', ville: 'Banff', lat: 51.1784, lon: -115.5708, slugCA: null, slugFR: 'canada',
    photo: 'Lac Moraine', lieux: ['Vieux-Québec', 'Chutes du Niagara', 'Parc national de Banff'], wiki: 'Canada',
    pitch: 'Rocheuses, lacs turquoise, Vieux-Québec et grands espaces : nature XXL et accueil chaleureux.',
    budget: [110, 230], int: [2, 5, 4, 4, 5, 4, 5, 3], mois: 'ooo-oBBBBo-o', fr: 2, vig: 1,
    plats: ['Poutine', 'Tire d’érable', 'Saumon fumé'], mot: null, pourboire: '15 à 20 % au restaurant.', prise: 'A, B',
    astuces: ['Les prix affichés n’incluent pas les taxes.', 'Les parcs nationaux demandent un laissez-passer de Parcs Canada.'] },
  { id: 'etatsunis', nom: 'États-Unis', iso: 'US', region: 'ameriques', ville: 'New York', lat: 40.7128, lon: -74.006, slugCA: 'united-states', slugFR: 'etats-unis',
    photo: 'Grand Canyon', lieux: ['New York', 'Parc national de Yosemite', 'La Nouvelle-Orléans'], wiki: 'États-Unis',
    pitch: 'New York, parcs nationaux géants, road trips mythiques et Floride : un continent à lui seul.',
    budget: [140, 280], int: [4, 5, 4, 4, 4, 5, 5, 3], mois: 'oooBBBooBBoo', fr: 0, vig: 1,
    plats: ['Burger', 'Barbecue texan', 'Cheesecake new-yorkais'], mot: ['Hi / Thanks', 'Salut / Merci'], pourboire: '18 à 20 % au restaurant.', prise: 'A, B',
    astuces: ['Une assurance voyage est indispensable : les soins coûtent très cher.', 'Les taxes s’ajoutent à la caisse.'] },
  { id: 'mexique', nom: 'Mexique', iso: 'MX', region: 'ameriques', ville: 'Cancún', lat: 21.1619, lon: -86.8515, slugCA: 'mexico', slugFR: 'mexique',
    photo: 'Chichén Itzá', lieux: ['Tulum', 'Oaxaca de Juárez', 'Mexico'], wiki: 'Mexique',
    pitch: 'Pyramides mayas, cenotes, plages des Caraïbes et l’une des meilleures cuisines au monde.',
    budget: [50, 120], int: [5, 4, 5, 5, 4, 4, 4, 5], mois: 'BBBBoooo--oB', fr: 0, vig: 2,
    plats: ['Tacos al pastor', 'Mole', 'Chiles en nogada'], mot: ['Hola / Gracias', 'Bonjour / Merci'], pourboire: '10 à 15 %.', prise: 'A, B',
    astuces: ['Prenez des taxis officiels ou une application de VTC.', 'Dans les cenotes, seule la crème solaire biodégradable est permise.'] },
  { id: 'cuba', nom: 'Cuba', iso: 'CU', region: 'ameriques', ville: 'La Havane', lat: 23.1136, lon: -82.3666, slugCA: 'cuba', slugFR: 'cuba',
    photo: 'La Havane', lieux: ['Trinidad (Cuba)', 'Viñales', 'Varadero'], wiki: 'Cuba',
    pitch: 'Vieilles voitures, salsa, maisons colorées et plages de sable blanc : un voyage dans le temps.',
    budget: [60, 130], int: [5, 3, 5, 3, 3, 3, 4, 5], mois: 'BBBBoooo--oB', fr: 0, vig: 2,
    plats: ['Ropa vieja', 'Moros y cristianos', 'Tostones'], mot: ['¿Qué bola?', 'Quoi de neuf ? (cubain)'], pourboire: 'Très apprécié, en espèces.', prise: 'A, B, C',
    astuces: ['Apportez des espèces : les cartes fonctionnent mal.', 'Pannes de courant fréquentes : prévoyez une lampe frontale.'] },
  { id: 'repdom', nom: 'République dominicaine', iso: 'DO', region: 'ameriques', ville: 'Punta Cana', lat: 18.5601, lon: -68.3725, slugCA: 'dominican-republic', slugFR: 'republique-dominicaine',
    photo: 'Punta Cana', lieux: ['Saint-Domingue', 'Samaná', 'Île Saona'], wiki: 'République dominicaine',
    pitch: 'Plages de cocotiers, tout-inclus, merengue et baleines à bosse : le soleil garanti l’hiver.',
    budget: [70, 170], int: [5, 3, 2, 3, 3, 2, 5, 5], mois: 'BBBBoooo--oB', fr: 0, vig: 2,
    plats: ['La bandera', 'Mangú', 'Sancocho'], mot: ['Hola / Gracias', 'Bonjour / Merci'], pourboire: '10 % inclus, un petit extra apprécié.', prise: 'A, B',
    astuces: ['Remplissez le formulaire électronique E-Ticket avant le départ.', 'Les baleines se montrent à Samaná de janvier à mars.'] },
  { id: 'costarica', nom: 'Costa Rica', iso: 'CR', region: 'ameriques', ville: 'La Fortuna', lat: 10.4679, lon: -84.6427, slugCA: 'costa-rica', slugFR: 'costa-rica',
    photo: 'Volcan Arenal', lieux: ['Parc national Manuel Antonio', 'Monteverde', 'Tortuguero'], wiki: 'Costa Rica',
    pitch: 'Volcans, forêts tropicales, paresseux et tyroliennes : le paradis de l’écotourisme.',
    budget: [70, 160], int: [4, 5, 2, 3, 5, 2, 5, 4], mois: 'BBBBoooo--oB', fr: 0, vig: 2,
    plats: ['Gallo pinto', 'Casado', 'Ceviche'], mot: ['¡Pura vida!', 'La belle vie !'], pourboire: '10 % inclus au restaurant.', prise: 'A, B',
    astuces: ['« Pura vida » sert à dire bonjour, merci et au revoir.', 'Le matin est le meilleur moment pour voir les animaux.'] },
  { id: 'perou', nom: 'Pérou', iso: 'PE', region: 'ameriques', ville: 'Cuzco', lat: -13.532, lon: -71.9675, slugCA: 'peru', slugFR: 'perou',
    photo: 'Machu Picchu', lieux: ['Cuzco', 'Lac Titicaca', 'Lignes de Nazca'], wiki: 'Pérou',
    pitch: 'Machu Picchu, Andes, Amazonie et la gastronomie la plus primée d’Amérique du Sud.',
    budget: [45, 110], int: [2, 5, 5, 5, 5, 3, 3, 3], mois: '--ooBBBBBooo', fr: 0, vig: 2,
    plats: ['Ceviche', 'Lomo saltado', 'Ají de gallina'], mot: ['Allillanchu', 'Bonjour (quechua)'], pourboire: 'Environ 10 %.', prise: 'A, C',
    astuces: ['Acclimatez-vous 2 jours à Cuzco à cause de l’altitude.', 'Les billets du Machu Picchu se réservent des semaines à l’avance.'] },
  { id: 'bresil', nom: 'Brésil', iso: 'BR', region: 'ameriques', ville: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729, slugCA: 'brazil', slugFR: 'bresil',
    photo: 'Rio de Janeiro', lieux: ['Chutes d\'Iguaçu', 'Pain de Sucre', 'Amazonie'], wiki: 'Brésil',
    pitch: 'Carnaval, plages de Rio, chutes d’Iguaçu et Amazonie : l’énergie brésilienne.',
    budget: [55, 130], int: [5, 5, 4, 4, 4, 5, 3, 4], mois: 'BBBooooooBBB', fr: 0, vig: 2,
    plats: ['Feijoada', 'Pão de queijo', 'Açaí'], mot: ['Olá / Obrigado', 'Bonjour / Merci'], pourboire: '10 % ajouté au restaurant.', prise: 'C, N',
    astuces: ['Restez discret avec bijoux et téléphone sur la plage.', 'Le paiement mobile Pix est partout, mais les cartes passent aussi.'] },
  { id: 'argentine', nom: 'Argentine', iso: 'AR', region: 'ameriques', ville: 'Buenos Aires', lat: -34.6037, lon: -58.3816, slugCA: 'argentina', slugFR: 'argentine',
    photo: 'Glacier Perito Moreno', lieux: ['Buenos Aires', 'Quebrada de Humahuaca', 'Mendoza'], wiki: 'Argentine',
    pitch: 'Tango à Buenos Aires, glaciers de Patagonie, vignobles de Mendoza et asado géant.',
    budget: [50, 120], int: [2, 5, 4, 5, 5, 4, 3, 3], mois: 'BBBoo-o-oBBB', fr: 0, vig: 2,
    plats: ['Asado', 'Empanadas', 'Dulce de leche'], mot: ['Che, ¿todo bien?', 'Salut, ça va ?'], pourboire: 'Environ 10 %.', prise: 'C, I',
    astuces: ['Le souper commence rarement avant 21 h.', 'Les prix changent vite : regardez le taux du jour.'] },
  { id: 'chili', nom: 'Chili', iso: 'CL', region: 'ameriques', ville: 'Santiago', lat: -33.4489, lon: -70.6693, slugCA: 'chile', slugFR: 'chili',
    photo: 'Parc national Torres del Paine', lieux: ['Désert d\'Atacama', 'Valparaíso', 'Île de Pâques'], wiki: 'Chili',
    pitch: 'Du désert le plus sec du monde aux glaciers de Patagonie, en passant par l’île de Pâques.',
    budget: [70, 150], int: [3, 5, 3, 4, 5, 3, 3, 3], mois: 'BBBo--o-ooBB', fr: 0, vig: 1,
    plats: ['Empanadas de pino', 'Pastel de choclo', 'Completo'], mot: ['¿Cachai?', 'Tu piges ? (chilien)'], pourboire: '10 % suggéré sur l’addition.', prise: 'C, L',
    astuces: ['L’Atacama est l’un des meilleurs endroits au monde pour voir les étoiles.', 'En Patagonie, le vent est violent : coupe-vent obligatoire.'] },
  { id: 'colombie', nom: 'Colombie', iso: 'CO', region: 'ameriques', ville: 'Carthagène', lat: 10.391, lon: -75.4794, slugCA: 'colombia', slugFR: 'colombie',
    photo: 'Carthagène des Indes', lieux: ['Medellín', 'Vallée de Cocora', 'Parc national naturel Tayrona'], wiki: 'Colombie',
    pitch: 'Villes coloniales, café, Caraïbes et Andes : la Colombie s’est réinventée et accueille à bras ouverts.',
    budget: [45, 110], int: [5, 5, 4, 4, 4, 4, 3, 4], mois: 'BBBoooBBo-oB', fr: 0, vig: 2,
    plats: ['Bandeja paisa', 'Arepas', 'Ajiaco'], mot: ['¡Qué chévere!', 'Super !'], pourboire: '10 % proposé sur l’addition.', prise: 'A, B',
    astuces: ['« No dar papaya » : n’exhibez pas vos objets de valeur.', 'Medellín, « ville de l’éternel printemps », a environ 24 °C toute l’année.'] },
];

// 40 destinations de départ + 160 autres (donnees-plus.js à donnees-plus7.js) : les 195 pays du monde, plus 5 territoires, avec leur savoir-vivre.
// En anglais ou en vietnamien, les textes de chaque fiche sont remplacés par leur traduction
// (le mot local reste tel quel, seule sa signification est traduite).
const traduire = d => {
  const t = TRAD?.DEST[d.id];
  if (!t) return { ...d, nomFr: d.nom };
  return { ...d, ...t, nomFr: d.nom, mot: d.mot ? [d.mot[0], t.mot ?? d.mot[1]] : null };
};
export const DESTINATIONS = [...BASE.map(d => ({ ...d, ...SAVOIR_VIVRE[d.id] })), ...DESTINATIONS_PLUS, ...DESTINATIONS_PLUS2, ...DESTINATIONS_PLUS3, ...DESTINATIONS_PLUS4, ...DESTINATIONS_PLUS5, ...DESTINATIONS_PLUS6, ...DESTINATIONS_PLUS7].map(traduire);
Object.assign(VISAS, VISAS_PLUS, VISAS_PLUS2, VISAS_PLUS3, VISAS_PLUS4, VISAS_PLUS5, VISAS_PLUS6, VISAS_PLUS7);

export const EAU = {
  oui: { label: L('Potable', 'Safe to drink', 'Uống được'), emoji: '🚰' },
  selon: { label: L('Selon la ville', 'Depends on the city', 'Tùy thành phố'), emoji: '⚠️' },
  non: { label: L('Eau en bouteille', 'Bottled water only', 'Nên uống nước đóng chai'), emoji: '🧴' },
};

export const MOIS = {
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  vi: ['tháng 1', 'tháng 2', 'tháng 3', 'tháng 4', 'tháng 5', 'tháng 6', 'tháng 7', 'tháng 8', 'tháng 9', 'tháng 10', 'tháng 11', 'tháng 12'],
}[LANGUE];
// Abréviations du calendrier des saisons
export const MOIS_COURT = {
  fr: ['jan', 'fév', 'mar', 'avr', 'mai', 'jui', 'jul', 'aoû', 'sep', 'oct', 'nov', 'déc'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  vi: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'],
}[LANGUE];
export const VIGILANCE = {
  1: { label: L('Vigilance normale', 'Normal precautions', 'Mức cảnh giác bình thường'), classe: 'ok' },
  2: { label: L('Grande prudence', 'High degree of caution', 'Hết sức thận trọng'), classe: 'moyen' },
  3: { label: L('Certaines régions à éviter', 'Avoid some regions', 'Tránh một số vùng'), classe: 'dur' },
  4: { label: L('Voyage déconseillé', 'Avoid all travel', 'Không nên đến'), classe: 'dur' },
};
