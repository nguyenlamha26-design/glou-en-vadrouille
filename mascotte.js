import { L } from './langue.js';
// Glou, le p’tit glouton voyageur : mascotte SVG animée qui guide les visiteurs.

let compteur = 0;

export function svgGlou() {
  const id = 'g' + (++compteur);
  return `
<svg class="glou" viewBox="0 0 200 212" aria-hidden="true">
  <defs>
    <radialGradient id="${id}c" cx=".38" cy=".32" r=".75">
      <stop offset="0" stop-color="#FFE7B3"/><stop offset=".62" stop-color="#F5C97A"/><stop offset="1" stop-color="#D4A96A"/>
    </radialGradient>
  </defs>
  <ellipse class="g-ombre" cx="100" cy="202" rx="46" ry="7" fill="rgba(0,0,0,.28)"/>
  <g class="g-tout">
    <g class="g-pieds" fill="#7B3F1E"><ellipse cx="78" cy="186" rx="17" ry="9"/><ellipse cx="122" cy="186" rx="17" ry="9"/></g>
    <path class="g-bras-g" d="M44 128 Q22 136 27 156" stroke="#D4A96A" stroke-width="13" stroke-linecap="round" fill="none"/>
    <g class="g-bras-d">
      <path d="M156 126 Q178 116 180 96" stroke="#D4A96A" stroke-width="13" stroke-linecap="round" fill="none"/>
      <line x1="181" y1="94" x2="181" y2="62" stroke="#FEFAF4" stroke-width="4" stroke-linecap="round"/>
      <circle cx="181" cy="52" r="14" fill="#F0607E"/>
      <path d="M181 52 m-9 0 a9 9 0 1 1 9 9 a5 5 0 1 1 -5 -5" stroke="#FEFAF4" stroke-width="3" fill="none"/>
    </g>
    <circle cx="100" cy="120" r="62" fill="url(#${id}c)" stroke="#C99555" stroke-width="3"/>
    <g fill="#7B3F1E">
      <path d="M56 136 l7 -5 6 6 -4 7 -8 -1z"/><path d="M144 128 l8 -3 4 7 -6 6 -7 -3z"/>
      <path d="M97 170 l7 -4 6 5 -3 7 -8 0z"/><path d="M130 158 l6 -2 3 6 -5 4 -5 -3z"/><path d="M68 162 l6 -3 4 5 -4 5 -6 -2z"/>
    </g>
    <g class="g-joues" fill="#F0607E" opacity=".45"><ellipse cx="68" cy="134" rx="10" ry="6"/><ellipse cx="132" cy="134" rx="10" ry="6"/></g>
    <g class="g-yeux">
      <ellipse cx="80" cy="113" rx="13" ry="15" fill="#FEFAF4"/><ellipse cx="120" cy="113" rx="13" ry="15" fill="#FEFAF4"/>
      <g class="g-pupilles" fill="#4a2411">
        <circle cx="81" cy="115" r="7.5"/><circle cx="121" cy="115" r="7.5"/>
        <circle cx="84" cy="111" r="2.6" fill="#fff"/><circle cx="124" cy="111" r="2.6" fill="#fff"/>
      </g>
    </g>
    <path class="g-sourire" d="M86 140 Q100 155 114 140" stroke="#7B3F1E" stroke-width="4.5" stroke-linecap="round" fill="none"/>
    <g class="g-bouche"><ellipse cx="100" cy="145" rx="10" ry="8" fill="#7B3F1E"/><ellipse cx="100" cy="149" rx="6" ry="3.5" fill="#F0607E"/></g>
    <path class="g-echarpe" d="M136 166 Q160 178 172 198 L157 200 Q148 184 128 174Z" fill="#E8843A"/>
    <path d="M50 154 Q100 180 150 154 L152 167 Q100 194 48 167Z" fill="#E8843A"/>
    <path d="M60 166 L64 158 M80 174 L83 164 M100 177 L100 167 M120 174 L117 164 M140 166 L136 158" stroke="#F5C97A" stroke-width="3" stroke-linecap="round"/>
    <path d="M42 104 Q44 48 100 45 Q156 48 158 104 Q132 84 100 84 Q68 84 42 104Z" fill="#7B3F1E"/>
    <path d="M42 104 Q38 120 46 128 L54 106Z M158 104 Q162 120 154 128 L146 106Z" fill="#6a3418"/>
    <path d="M52 76 Q100 60 148 76" stroke="#4a2411" stroke-width="5" fill="none"/>
    <g class="g-lunettes"><circle cx="80" cy="70" r="13" fill="#F5A95A" stroke="#4a2411" stroke-width="4"/><circle cx="120" cy="70" r="13" fill="#F5A95A" stroke="#4a2411" stroke-width="4"/>
      <path d="M93 70 h14" stroke="#4a2411" stroke-width="4"/><circle cx="75" cy="65" r="3.5" fill="#fff" opacity=".8"/><circle cx="115" cy="65" r="3.5" fill="#fff" opacity=".8"/></g>
  </g>
</svg>`;
}

export class Mascotte {
  constructor(racine) {
    this.racine = racine;
    racine.innerHTML = `
      <div class="glou-bulle" role="status" aria-live="polite" hidden>
        <p class="glou-texte"></p><div class="glou-actions"></div>
      </div>
      <button class="glou-corps" aria-label="${L('Glou, la mascotte : cliquer pour lui parler', 'Glou the mascot: click to talk', 'Linh vật Glou: bấm để trò chuyện')}">${svgGlou()}</button>
      <div class="glou-miettes" aria-hidden="true"></div>`;
    this.bulle = racine.querySelector('.glou-bulle');
    this.texteEl = racine.querySelector('.glou-texte');
    this.actionsEl = racine.querySelector('.glou-actions');
    this.svg = racine.querySelector('.glou');
    this.pupilles = racine.querySelector('.g-pupilles');
    this.minuteur = null; this.frappe = null;
    this.bulle.addEventListener('click', ev => {
      if (ev.target.closest('button')) return;
      this.finirFrappe();
    });
    addEventListener('pointermove', ev => this.regarder(ev.clientX, ev.clientY));
  }

  montrer() { this.racine.hidden = false; this.racine.classList.add('arrive'); }

  humeur(h, duree = 1200) {
    this.svg.classList.remove('saute', 'mange', 'etonne', 'salue');
    void this.svg.getBoundingClientRect();
    this.svg.classList.add(h);
    clearTimeout(this.minuteurHumeur);
    this.minuteurHumeur = setTimeout(() => this.svg.classList.remove(h), duree);
  }

  manger() {
    this.humeur('mange', 1400);
    const m = this.racine.querySelector('.glou-miettes');
    m.innerHTML = Array.from({ length: 9 }, (_, i) => `<span style="--a:${i * 40}deg;--d:${30 + Math.random() * 30}px"></span>`).join('');
    m.classList.remove('pof'); void m.offsetWidth; m.classList.add('pof');
  }

  regarder(x, y) {
    const r = this.svg.getBoundingClientRect();
    if (!r.width) return;
    const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * .55);
    const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300) * 4.5;
    this.pupilles.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`;
  }

  // Affiche une bulle avec effet machine à écrire. actions : [{ label, fn }]
  dire(texte, { actions = [], duree = null, humeur = 'salue' } = {}) {
    clearTimeout(this.minuteur); clearInterval(this.frappe);
    this.bulle.hidden = false;
    this.bulle.classList.remove('sort'); void this.bulle.offsetWidth; this.bulle.classList.add('entre');
    this.actionsEl.innerHTML = '';
    actions.forEach(a => {
      const b = document.createElement('button');
      b.className = 'glou-action'; b.textContent = a.label;
      b.addEventListener('click', () => { this.taire(); a.fn(); });
      this.actionsEl.appendChild(b);
    });
    this.texteComplet = texte;
    let i = 0;
    this.texteEl.textContent = '';
    this.svg.classList.add('parle');
    if (humeur) this.humeur(humeur, 1300);
    this.frappe = setInterval(() => {
      i += 1;
      this.texteEl.textContent = texte.slice(0, i);
      if (i >= texte.length) this.finirFrappe();
    }, 24);
    const ms = duree ?? (actions.length ? 14000 : 3500 + texte.length * 45);
    this.minuteur = setTimeout(() => this.taire(), ms);
  }

  finirFrappe() {
    clearInterval(this.frappe);
    if (this.texteComplet) this.texteEl.textContent = this.texteComplet;
    this.svg.classList.remove('parle');
  }

  taire() {
    clearTimeout(this.minuteur); this.finirFrappe();
    this.bulle.classList.add('sort');
    setTimeout(() => { if (this.bulle.classList.contains('sort')) this.bulle.hidden = true; }, 300);
  }
}
