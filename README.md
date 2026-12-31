# LZCorp Digital Agency

Site de [lzcorp.fr](https://lzcorp.fr). **SvelteKit 2** (Svelte 5 en runes), **UnoCSS**, TypeScript et Vite 8, la même
stack que les autres sites du studio, prérendu en HTML statique et servi par **Cloudflare** en Workers static assets.

L'API de contact vit dans un dépôt séparé, `LZC-Worker`.

## Design

- **Deux thèmes**, clair et sombre, choisis par le bouton de la barre de navigation (soleil ou lune), mémorisés dans
  `localStorage` (`lz-theme`) et posés avant le premier rendu par un script de `src/app.html`. Les couleurs sont des
  variables CSS (`src/lib/styles/uno/preflights/tokens.ts`) que `theme.ts` expose en classes (`text-white` est le premier
  plan du thème, `bg-navy` sa surface) : un même composant sert aux deux thèmes. La bascule se déroule en cercle depuis
  le bouton (View Transitions, fondu simple sans elles, coupure avec `prefers-reduced-motion`,
  `src/lib/stores/theme.svelte.ts`). Les shaders du hero reçoivent leurs couleurs du thème.
- **Thème sombre** : dégradé `#00050B` à 0 %, `#001426` à 45 % et à 100 %, épinglé au viewport (`body::before` dans
  `preflights/base.ts`). Aucune autre teinte : texte blanc, filets et cartes en blanc translucide, un bleu-gris pâle
  pour les petits détails (`accent`).
- **Thème clair** : dégradé `#C4C4C4` à 0 %, `#FFFFFF` à 45 %, `#A4A4A4` à 100 %, logo en `#000000` (le SVG blanc est
  inversé par `.logo-mono`), texte et filets en noir translucide, aucune teinte.
- **Polices** auto-hébergées dans `static/fonts` : Cal Sans (titres et chiffres) et Poppins 400, 500 et 600 (texte).
- **Icônes** : Heroicons v2 (MIT) via UnoCSS `presetIcons` et `@iconify-json/heroicons`. `<Icon name="rocket-launch" />`
  (`src/lib/components/primitives/Icon.svelte`) ; `icons.ts` liste les noms en classes complètes, UnoCSS ne génère que celles
  qu'il lit dans le code. Les logos Instagram et Discord (hors Heroicons) sont des tracés dans `content/site.ts`.
- **Paper Shaders** via `@devmischief/shaders-svelte`, comme Sprinter-App : `GrainGradient` et `LiquidMetal` dans le hero
  (`HeroShader.svelte`), `MeshGradient` sur la page vision (`ShaderBackdrop.svelte`). Les shaders ne tournent que dans le
  navigateur et se figent avec `prefers-reduced-motion`.
- **Animations** : transitions Svelte (`fly`, `fade`, `scale`) pour les modales et le menu mobile, `animate:flip` et `Tween`
  (compteurs), apparition au défilement par attachement (`src/lib/motion/reveal.ts`). Les liens vers une section
  (`/#offres`) glissent vers elle sans écrire le `#` dans l'adresse (`src/lib/motion/sectionLinks.ts`, défilement natif
  du navigateur, saut direct avec `prefers-reduced-motion`) ; la molette et le tactile restent natifs, aucune
  bibliothèque de défilement lissé.

## Démarrer

```bash
pnpm install
pnpm dev                # serveur de dev, http://localhost:5173
pnpm check              # svelte-check, doit rester à 0 erreur
pnpm build              # build statique dans build/
pnpm preview            # sert le build dans le runtime Workers
pnpm optimize:images    # régénère les logos partenaires -sm.webp
```

## Structure

```
src/
├── routes/                    # /, /vision, /mentions-legales, /conditions-generales,
│                              #   /donnees-personnelles, /politique-cookies, +error.svelte
├── lib/
│   ├── app/config/            # environment.ts (URL de l'API), fonts.ts
│   ├── components/
│   │   ├── layout/            # Navbar, Footer, Toaster
│   │   ├── primitives/        # Button, Icon (+ icons.ts), SectionHeading, ShaderBackdrop
│   │   ├── home/              # Hero, Offers (+ modale), About, Contact (+ confirmation)
│   │   └── legal/             # LegalPage
│   ├── content/               # tout le texte : home, offers, vision, site
│   ├── forms/                 # schéma Zod et envoi du formulaire de contact
│   ├── motion/                # reveal, inview, glide, sectionLinks, settleOnSection, webgl
│   ├── stores/                # toasts, offre présélectionnée
│   └── styles/uno/            # thème, shortcuts, preflights
static/                        # fonts, images, robots.txt
```

Le texte des offres est dans `src/lib/content/offers.ts`. Le logo du hero (rendu en métal liquide) est `HERO.mark` dans
`src/lib/content/home.ts` : il suffit d'une image avec transparence.

## Déploiement

Les deux cibles utilisent le même dossier `build`.

```bash
pnpm build
pnpm deploy             # Workers static assets (wrangler.jsonc)
```

`not_found_handling: "404-page"` sert `build/404.html`, le shell SvelteKit qui affiche `+error.svelte`. Ne pas ajouter de
fichier `_redirects` : Workers retire déjà `.html` et `/index`.

### Déploiement continu

Cloudflare Workers Builds (dashboard → Workers & Pages → Create → Connect Git → GitLab) :

| Réglage | Valeur |
|---|---|
| Root directory | `/` |
| Build command | `pnpm build` |
| Deploy command | `npx wrangler deploy` |
| Production branch | `production` |

Puis rattacher `lzcorp.fr` depuis Settings → Domains du Worker.

## Configuration

| Fichier | Rôle |
|---|---|
| `svelte.config.js` | adapter statique, repli `404.html` |
| `wrangler.jsonc` | config Cloudflare Workers static assets |
| `.env.example` | `PUBLIC_API_URL`, vide par défaut |

Le formulaire de contact poste sur `PUBLIC_API_URL` : `http://localhost:8787` en dev (lancer `LZC-Worker` à côté),
`https://api.lzcorp.fr` en production.

> **Contrat partagé.** Les champs du formulaire et les plafonds d'envoi (10 fichiers, 10 Mo chacun, 50 Mo au total dans
> `src/lib/forms/contactSchema.ts`) sont repris par le schéma Zod de l'API et par `MAX_UPLOAD_BYTES` du dépôt
> `LZC-Worker`. Modifier un côté demande de livrer les deux dépôts ensemble.

## Notes

- **Prérendu** : `+layout.ts` prérend toutes les routes ; tout ce qui touche à `window` ou `document` doit rester dans
  `onMount`, un `$effect` ou un attachement (les shaders suivent cette règle).
- **Un seul thème** : le mode clair et son bouton ont disparu avec le nouveau design.
- **Limites d'envoi** : doivent rester sous les 100 Mo de corps de requête de Cloudflare Workers.
