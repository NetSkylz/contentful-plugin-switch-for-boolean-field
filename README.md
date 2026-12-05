# Switch for boolean field

App Contentful (React + Forma 36) qui affiche les champs **Boolean** sous forme d'interrupteur on/off au lieu des boutons radio ou de la case à cocher.

- Switch Forma 36, libellé à côté (« Oui » / « Non » par défaut, personnalisable par champ).
- État **« Non renseigné »** distinct de `false` quand le champ n'a jamais été rempli, plus un lien **Effacer** si le champ n'est pas obligatoire.
- Respecte le mode lecture seule (droits, entrée archivée…) et se met à jour en direct si quelqu'un d'autre modifie la valeur.
- Trois façons d'activer le switch sur un champ : l'écran de config de l'app, l'onglet *Appearance* du champ, ou une **migration** (recommandé pour l'équipe).
- Aucune donnée n'est modifiée : on change seulement le contrôle d'édition. Retour arrière en une ligne.

## Mise en place (une seule fois)

```bash
npm install
cp .env.example .env   # puis remplir CONTENTFUL_ORG_ID, CONTENTFUL_SPACE_ID, CONTENTFUL_ACCESS_TOKEN
```

1. **Créer la définition de l'app** dans l'organisation (location « Entry field » limitée aux Boolean, paramètres `trueLabel` / `falseLabel`) :

   ```bash
   npm run setup-app
   ```

   Copier l'ID affiché dans `.env` (`CONTENTFUL_APP_DEF_ID=...`). Relancer la commande plus tard met la définition à jour au lieu d'en créer une nouvelle.

2. **Héberger le code sur Contentful** :

   ```bash
   npm run build
   npm run upload        # interactif ; ou `npm run upload-ci` avec les variables d'env
   ```

   Pour développer en local à la place : `npm run dev` (l'app tourne sur http://localhost:3000, l'URL utilisée par défaut par `setup-app` tant qu'aucun bundle n'est uploadé).

3. **Installer l'app** dans le space/environnement : *Apps → Custom apps → Switch for boolean field → Install*. L'écran de configuration liste tous les champs booléens ; tu peux en cocher directement ou laisser vide et passer par des migrations.

## Changer le contrôle d'un champ avec une migration

Le helper [`migrations/helpers/switch.cjs`](migrations/helpers/switch.cjs) donne trois fonctions lisibles :

| Fonction | Contrôle affiché |
| --- | --- |
| `useSwitch(ct, 'fieldId', { trueLabel, falseLabel })` | Switch on/off (cette app) |
| `useRadio(ct, 'fieldId', { trueLabel, falseLabel })` | Boutons radio natifs (défaut Contentful) |
| `useCheckbox(ct, 'fieldId')` | Case à cocher native |

Exemple (`migrations/2026-12-05-article-switch.cjs`) :

```js
const { useSwitch } = require('./helpers/switch.cjs');

module.exports = function (migration) {
  const article = migration.editContentType('article');
  useSwitch(article, 'isFeatured', { trueLabel: 'Mis en avant', falseLabel: 'Normal' });
  useSwitch(article, 'isPremium'); // Oui / Non par défaut
};
```

```bash
npm run migrate -- migrations/2026-12-05-article-switch.cjs          # affiche le plan et demande confirmation
npm run migrate -- migrations/2026-12-05-article-switch.cjs --yes    # sans confirmation (CI)
```

L'environnement ciblé est `CONTENTFUL_ENVIRONMENT_ID` (`master` par défaut) : pense à tester sur un environnement de dev d'abord.

D'autres exemples sont dans [`migrations/examples/`](migrations/examples) : créer un nouveau champ directement en switch, et revenir aux boutons radio.

Notes :
- L'app doit être **installée** dans l'environnement avant de lancer une migration qui utilise `useSwitch`.
- `trueLabel` / `falseLabel` portent le même nom que dans l'éditeur booléen natif : les libellés sont conservés si tu repasses en radio.
- Si tu utilises déjà `contentful-migration` ailleurs, le helper s'utilise tel quel : il n'appelle que `changeFieldControl`.

## Sans migration

- **Pour un champ** : *Content model → type de contenu → champ → Appearance → Switch for boolean field*. Les libellés se règlent juste en dessous.
- **Pour plusieurs champs** : *Apps → Switch for boolean field → Configure*, cocher les champs, *Save*. Décocher un champ le remet sur l'éditeur par défaut.

## Développement

```bash
npm run dev        # serveur local
npm test           # tests (Vitest + Testing Library)
npm run typecheck
npm run build
```

Structure :

```
src/
  components/BooleanSwitch.tsx   composant visuel (sans SDK), testé
  locations/Field.tsx            branchement au champ (valeur, lecture seule, effacer)
  locations/ConfigScreen.tsx     écran d'installation : choix des champs
  settings.ts                    libellés par défaut et lecture des paramètres
migrations/
  helpers/switch.cjs             useSwitch / useRadio / useCheckbox
  examples/                      migrations d'exemple
scripts/
  setup-app-definition.mjs       crée / met à jour la définition de l'app
  migrate.mjs                    lance une migration avec la config de .env
```
