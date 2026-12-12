# Glou en vadrouille — trouve ta prochaine destination

Site pour apprendre, découvrir et choisir sa prochaine destination de vacances, dans le style du P’tit Glouton (ocre doré, orange brûlé, brun chocolat, crème, polices Fraunces et Nunito) avec Glou comme guide.

## Lancer en local

Site statique (HTML, CSS, JS) à servir par un serveur web :

```
npx serve glou-vadrouille
```

Ou, dans l’app Claude, la configuration `glou-vadrouille` de `.claude/launch.json` (port 8775).

## Ce que fait le site

- **Trois langues** : français, anglais et vietnamien (boutons FR · EN · VI en haut de la page, ou `?lang=en` / `?lang=vi` dans l’adresse). Sans choix, le site suit la langue du navigateur. Les résumés et galeries Wikipédia viennent de l’article équivalent dans la langue choisie (sinon, en français).

- **Mon profil** : passeport (Canada, France, Belgique, Suisse, États-Unis, Vietnam), ville de départ, devise, mois, durée, budget par jour, centres d’intérêt et exigences (sans visa, dans mon budget, bonne saison, moins de 8 h de vol, francophone, sans zone à éviter).
- **Mon classement** : les 200 destinations notées en % selon intérêts (36 %), budget (20 %), saison (16 %), visa (10 %), trajet (10 %) et vigilance (8 %). Podium, photos, raisons, budget total, vol estimé, visa.
- **Palmarès** : top 10 par thème (petit budget, plages, nature, culture, gastronomie, sans visa, parfait ce mois-ci, au plus près, chaud en ce moment, en français…).
- **Comparateur** : jusqu’à 3 destinations côte à côte, la meilleure valeur couronnée 👑.
- **Fiche détaillée** : savoir-vivre (3 choses à faire et 3 à éviter sur place), eau du robinet, numéros d’urgence, résumé Wikipédia, galerie des incontournables, budget routard/confort, taux du jour, visa selon le passeport (et les 5 autres), calendrier des saisons, météo sur 7 jours, infos pays, culture, plats, conseils, liens utiles. Lien partageable : `…/#fiche=japon`.
- **Quiz de Glou** (6 questions) qui règle le profil, **Surprends-moi**, **Ma valise** (favoris) et **passeport de rêve** (un tampon par fiche ouverte).
- **Petit lexique** pour apprendre : visa, autorisation électronique, Schengen, saisons, prises, assurance, pourboire.

## Données

| Donnée | Source | Mise à jour |
|---|---|---|
| Photos, résumés, liens | Wikipédia (fr), API publique | en direct, gardé 3 jours |
| Capitale, langues, monnaie, indicatif | base ouverte mledoze/countries (jsDelivr) | en direct, gardé 7 jours |
| Météo actuelle et 7 jours | Open-Meteo | en direct, gardé 1 à 3 h |
| Taux de change | ExchangeRate-API (accès libre) | en direct, gardé 6 h |
| Budgets, saisons, intérêts, visas, conseils | `donnees.js` et `donnees-plus.js` (rédigés) | à la main |
| Traductions anglaise et vietnamienne | `langue.js`, `textes-page.js`, `traductions/` (fiches et notes de visa) | à la main |
| À faire / à éviter, eau, urgences | `savoir-vivre.js` (40 premières), `donnees-plus.js` (22) et `donnees-plus2.js` (20) | à la main |

Aucune clé d’API n’est nécessaire. Si une source tombe, le site affiche des valeurs de secours et le signale dans le bandeau « En direct ».

## Modifier le contenu

Les 40 premières destinations sont dans `donnees.js` (savoir-vivre dans `savoir-vivre.js`) ; les 160 suivantes sont dans `donnees-plus.js` (22), `donnees-plus2.js` (20), `donnees-plus3.js` (30), `donnees-plus4.js` (25, Europe et Afrique) et `donnees-plus5.js` (25, Asie, Océanie et Amériques), `donnees-plus6.js` (20, Afrique) et `donnees-plus7.js` (18, Moyen-Orient, Europe, Asie et Pacifique). Le site couvre ainsi les 195 pays du monde (193 membres de l’ONU, le Vatican et la Palestine), plus Hong Kong, Macao, Taïwan, le Kosovo et les îles Cook ; ceux où tout voyage est déconseillé ont le niveau de vigilance 4 (« Voyage déconseillé ») et ne sont jamais proposés par « Surprends-moi ».
- **Ajouter une destination** : copier un bloc de `DESTINATIONS_PLUS` (avec `faire`, `eviter`, `eau`, `urgence`), puis ajouter sa ligne dans `VISAS_PLUS` (6 lettres, une par passeport dans l’ordre CA, FR, BE, CH, US, VN).
- **Photos** : `photo` et `lieux` sont des titres exacts d’articles de Wikipédia en français.
- **Traductions** : chaque fiche a sa version dans `traductions/en-*.js` et `traductions/vi-*.js` (même identifiant), les notes de visa dans `traductions/*-visas.js`. Les textes de l’interface sont écrits avec `L('français', 'English', 'tiếng Việt')`.
- **Visas** : H chez toi, L sans visa, A autorisation électronique, R visa à l’arrivée, E e-visa, V visa, ? à vérifier.

## À vérifier avant la mise en ligne

- Les règles de visa et les niveaux de vigilance sont un résumé indicatif (décembre 2026) : relire, surtout ETIAS (Schengen), Corée (K-ETA), Inde (Canadiens), Turquie, Vietnam, Chine (Canadiens), Arabie saoudite, Sénégal (réciprocité), Ouzbékistan et Bolivie (Américains), Namibie. Chaque fiche renvoie au site officiel du passeport choisi.
- Le prix du vol est un ordre de grandeur calculé selon la distance.
