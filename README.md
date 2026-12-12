# Switch for boolean field

A Contentful app (React + Forma 36, written in TypeScript) that changes how **Boolean** fields are displayed in the entry editor:

| Display | Provided by | Migration helper |
| --- | --- | --- |
| **Switch** (on/off toggle) | this app | `useSwitch` |
| **Checkbox** | this app | `useCheckbox` |
| **Radio buttons** Yes / No | Contentful (native default editor) | `useRadio` |

> Contentful only offers radio buttons natively for Boolean fields. The native `checkbox` widget only works with lists of short text. That's why the checkbox display is also provided by this app.

What the app handles:
- a label next to the control, "Oui / Non" by default, customizable per field;
- a **"Non renseigné"** (not set) state for fields that were never filled in, distinct from `false`, plus a **"Effacer"** (clear) link when the field isn't required;
- read-only mode (permissions, archived entries…) and live updates when someone else changes the value.

Changing how a field is displayed **never touches the data**. Only the editing control changes, and rolling back takes one line.

---

## Table of contents

1. [Prerequisites](#1-prerequisites)
2. [Configuration: the `.env` file](#2-configuration-the-env-file)
3. [Install the app on an environment](#3-install-the-app-on-an-environment) (most common case)
4. [Choose how a field is displayed](#4-choose-how-a-field-is-displayed) (migrations, web app)
5. [Field settings](#5-field-settings)
6. [Change the code and release a new version](#6-change-the-code-and-release-a-new-version)
7. [First-time setup in another organization](#7-first-time-setup-in-another-organization)
8. [Uninstall / roll back](#8-uninstall--roll-back)
9. [Troubleshooting](#9-troubleshooting)
10. [Command reference](#10-command-reference)

---

## 1. Prerequisites

- **Node.js 22.18 or later** (`node -v`) and npm. The scripts and migrations are TypeScript files that Node runs directly, with no build step.
- A **personal CMA token**: [app.contentful.com/account/profile/cma_tokens](https://app.contentful.com/account/profile/cma_tokens) → *Generate personal token*. It has the same permissions as your account.
- Enough permissions in Contentful:

| Action | Required role |
| --- | --- |
| Install / uninstall the app in an environment | **Space admin** |
| Run a migration (change how a field is displayed) | Permission to edit the content model (space Admin or Developer) |
| Release a new version of the code, or create / update the app definition | **Organization Owner, Admin or Developer** |

Then, once:

```bash
git clone https://github.com/NetSkylz/contentful-plugin-switch-for-boolean-field.git
cd contentful-plugin-switch-for-boolean-field
npm install
cp .env.example .env
```

## 2. Configuration: the `.env` file

Every `npm run …` script reads `.env` automatically. There's nothing to export by hand. `.env` is git-ignored: **never commit it**, it holds your token.

| Variable | Required for | Where to find it | Value |
| --- | --- | --- | --- |
| `CONTENTFUL_ORG_ID` | releasing code, creating the definition | *Organization settings → General → Organization ID* | already set in `.env.example` |
| `CONTENTFUL_APP_DEF_ID` | everything (install, migrations, release) | *Organization settings → Apps → Switch for boolean field* (the ID is in the URL) | already set in `.env.example` |
| `CONTENTFUL_SPACE_ID` | install, migrations | *Settings → General settings → Space ID* | **fill in** |
| `CONTENTFUL_ENVIRONMENT_ID` | install, migrations | *Settings → Environments* | `master` by default; an alias also works |
| `CONTENTFUL_ACCESS_TOKEN` | everything | see [Prerequisites](#1-prerequisites) | **fill in**, personal |
| `APP_SRC` | optional, local development | — | dev server URL, `http://localhost:3000` by default |

> **Important: the app already exists in the organization.** Its definition (ID `7qbRQYLyB6g5t4MhHNnZ3d`) is shared by every space in the organization. To use it in a new environment, you **install** it, you don't recreate it. Only run `npm run setup-app` without `CONTENTFUL_APP_DEF_ID` for a different organization (see [§7](#7-first-time-setup-in-another-organization)).

To target another environment once without editing `.env`, prefix the command:

```bash
CONTENTFUL_ENVIRONMENT_ID=staging npm run install-app
```

## 3. Install the app on an environment

This is the most common case: the app already runs elsewhere and you want to use it in a new space or environment.

1. In `.env`, set `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ENVIRONMENT_ID` and your `CONTENTFUL_ACCESS_TOKEN`.
2. Run:

   ```bash
   npm run install-app
   ```

   Expected output: `App installée dans <space> / <environment>.`

3. The app is installed, but **no field uses it yet**. Go to [section 4](#4-choose-how-a-field-is-displayed).

You don't need to build anything for this step. The app's code is hosted by Contentful and shared by every installation.

*Without a terminal:* *Apps → Custom apps → Switch for boolean field → Install*, in the right space and environment.

> An environment created as a **copy** of an environment where the app is installed inherits the installation and the field settings. Nothing to redo in that case.

## 4. Choose how a field is displayed

There are three ways to do it. Migrations are recommended: they're versioned, reviewed in PRs and can be replayed on every environment.

### 4.1 With a migration (recommended)

The helper [`migrations/helpers/switch.ts`](migrations/helpers/switch.ts) covers all three cases. A migration file default-exports its migration function:

```ts
// migrations/2026-12-08-article-booleans.ts
import type Migration from 'contentful-migration';
import { useSwitch, useCheckbox, useRadio } from './helpers/switch.ts';

export default function articleBooleans(migration: Migration) {
  const article = migration.editContentType('article');

  // On/off switch with custom labels
  useSwitch(article, 'isFeatured', { trueLabel: 'Featured', falseLabel: 'Normal' });

  // Checkbox, on several fields at once
  useCheckbox(article, ['isPremium', 'isArchived']);

  // Back to Contentful's native radio buttons
  useRadio(article, 'isPublic');
}
```

| Function | Signature | Needs the app installed? |
| --- | --- | --- |
| `useSwitch` | `useSwitch(contentType, fieldId \| fieldId[], options?)` | yes |
| `useCheckbox` | `useCheckbox(contentType, fieldId \| fieldId[], options?)` | yes |
| `useRadio` | `useRadio(contentType, fieldId \| fieldId[], options?)` | no |

`options` (type `BooleanFieldOptions`): `{ trueLabel?, falseLabel?, helpText? }`, see [§5](#5-field-settings). The helper exports its types (`BooleanFieldOptions`, `FieldIds`), so your editor autocompletes and checks the arguments.

Run the migration:

```bash
npm run migrate -- migrations/2026-12-08-article-booleans.ts          # shows the plan and asks for confirmation
npm run migrate -- migrations/2026-12-08-article-booleans.ts --yes    # no confirmation (CI)
```

The migration runs against the space and environment in `.env`. **Try it on a dev environment first**, then replay the same file on `master`.

Ready-to-adapt examples in [`migrations/examples/`](migrations/examples):

| File | What it shows |
| --- | --- |
| `01-article-use-switch.ts` | switch existing fields to the toggle |
| `02-new-field-with-switch.ts` | create a new Boolean field that uses the toggle right away |
| `03-article-rollback-to-radio.ts` | go back to radio buttons |
| `04-checkbox.ts` | display fields as checkboxes |

The helper only uses the standard [`contentful-migration`](https://github.com/contentful/contentful-migration) API (`changeFieldControl`). It also works with other migration tooling: just copy the file. Note that the `contentful-migration` CLI itself only loads CommonJS files: run TypeScript migrations with `npm run migrate`.

### 4.2 In the web app, one field at a time

*Content model → content type → field → Appearance → Switch for boolean field*, then pick the display (Switch / Checkbox) and the labels right below.

### 4.3 In the web app, several fields at once

*Apps → Installed apps → Switch for boolean field → Configure*. The screen lists every Boolean field in the environment: tick the ones that should use the app, then *Save*. Unticking a field puts it back on the native radio buttons. Existing settings (labels, display) are kept.

## 5. Field settings

These settings apply **per field**: in the *Appearance* tab, or through the helper's `options`. The app has **no global setting** at install time.

| Setting | Values | Default | Effect |
| --- | --- | --- | --- |
| `display` | `switch` \| `checkbox` | `switch` | Set automatically by `useSwitch` / `useCheckbox`. |
| `trueLabel` | text | `Oui` | Label shown when the value is `true`. |
| `falseLabel` | text | `Non` | Label shown when the value is `false`. |
| `helpText` | text | none | Help text shown by Contentful below the field. |

`trueLabel` and `falseLabel` have the same names as in the native radio editor, so labels are kept when you switch from one display to another.

Behavior to know about:
- **Field never filled in**: the control is off, with the greyed-out label "Non renseigné". The value stays empty (`undefined`) until someone clicks. Publishing a **required** field in that state fails, as with the native editor.
- **"Effacer" (clear)**: this link empties the value. It only shows when the field isn't required.
- **Default value**: a default value set on the field in the content model applies to new entries as usual.

## 6. Change the code and release a new version

```bash
npm run dev        # local dev server on http://localhost:3000
npm test           # tests (Vitest + Testing Library)
npm run build      # TypeScript check + build into dist/
npm run deploy     # build + upload dist/ to Contentful, then activate it
```

`npm run deploy` (or `npm run upload` after a build) creates a new *bundle* and activates it. **Every installation in the organization switches to the new version immediately.** Nothing needs to be reinstalled. Add a comment to keep track in the history:

```bash
npm run build && npm run upload -- --comment "v1.1: checkbox display"
```

To go back to a previous version: *Organization settings → Apps → Switch for boolean field → Hosting*, then activate an older bundle.

**If you add or change a field setting** (the table in [§5](#5-field-settings)), update the definition too. With `CONTENTFUL_APP_DEF_ID` set, this command updates the existing definition:

```bash
npm run setup-app
```

**Testing a change without touching the live version:** create a second "dev" definition ([§7](#7-first-time-setup-in-another-organization), with a different name), leave it pointing to `http://localhost:3000`, and install it on a dev environment.

Code structure:

```
src/
  components/BooleanSwitch.tsx   visual component (switch or checkbox), no SDK, tested
  locations/Field.tsx            field wiring (value, read-only, clear)
  locations/ConfigScreen.tsx     configuration screen: pick fields
  settings.ts                    field settings and defaults
migrations/
  helpers/switch.ts              useSwitch / useCheckbox / useRadio (+ tests)
  examples/                      example migrations
scripts/
  setup-app-definition.ts        creates / updates the app definition
  upload.ts                      releases dist/ as a new version
  install-app.ts                 installs / uninstalls the app in an environment
  migrate.ts                     runs a migration using the .env config
```

## 7. First-time setup in another organization

Only if the app doesn't exist yet in the target Contentful organization (another entity, a client…).

1. In `.env`, set `CONTENTFUL_ORG_ID` to the new organization, **empty** `CONTENTFUL_APP_DEF_ID`, and set your token (Owner, Admin or Developer role in that organization).
2. Create the definition:

   ```bash
   npm run setup-app
   ```

   It declares two locations, the configuration screen and the entry field restricted to Boolean fields, plus the settings in [§5](#5-field-settings). Copy the printed ID into `CONTENTFUL_APP_DEF_ID`, in `.env` **and** in `.env.example` for your colleagues in that organization.
3. Release the code: `npm run deploy`.
4. Install the app: [§3](#3-install-the-app-on-an-environment).

## 8. Uninstall / roll back

- **One field**: `useRadio(contentType, 'fieldId')` in a migration, or *Appearance → Boolean* in the web app. Values don't change.
- **A whole environment**:

  ```bash
  npm run uninstall-app
  ```

  Every field that used the app goes back to the native radio buttons. No data is lost.
- **A code version**: see [§6](#6-change-the-code-and-release-a-new-version) (reactivate an older bundle).

## 9. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `Variable(s) manquante(s) : …` | `.env` missing or incomplete | `cp .env.example .env`, then fill it in (see [§2](#2-configuration-the-env-file)). |
| "Switch for boolean field" missing from the *Appearance* tab | App not installed in **this** environment, or the field isn't a Boolean | `npm run install-app` on the right environment. |
| Migration fails on `useSwitch` / `useCheckbox` | App not installed in the target environment, or wrong `CONTENTFUL_APP_DEF_ID` | Install the app first, and check the ID. |
| `401` / `403` | Expired token or insufficient role | Regenerate the token, or check your role (table in [§1](#1-prerequisites)). |
| `404` on install | Wrong space or environment, or a definition from another organization | Check `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ENVIRONMENT_ID` and `CONTENTFUL_APP_DEF_ID`. |
| The field shows a loading error / blank area | The definition points to `localhost` and no bundle was released | `npm run deploy`. |
| `Le dossier dist/ est vide` | Upload without a build | `npm run deploy`, or `npm run build` then `npm run upload`. |
| "chunks larger than 500 kB" warning at build time | Forma 36 bundle size | Harmless. |

## 10. Command reference

| Command | What it does | Variables used |
| --- | --- | --- |
| `npm run dev` | local dev server (port 3000) | — |
| `npm test` | tests | — |
| `npm run typecheck` | TypeScript check | — |
| `npm run build` | typecheck + build into `dist/` | — |
| `npm run upload [-- --comment "…"]` | releases `dist/` and activates it | ORG_ID, APP_DEF_ID, ACCESS_TOKEN |
| `npm run deploy` | `build` + `upload` | same |
| `npm run install-app` | installs the app in the environment | SPACE_ID, ENVIRONMENT_ID, APP_DEF_ID, ACCESS_TOKEN |
| `npm run uninstall-app` | uninstalls the app from the environment | same |
| `npm run migrate -- <file> [--yes]` | runs a migration | SPACE_ID, ENVIRONMENT_ID, APP_DEF_ID, ACCESS_TOKEN |
| `npm run setup-app` | creates or updates the app definition | ORG_ID, ACCESS_TOKEN, APP_DEF_ID (when updating), APP_SRC (optional) |
