#!/usr/bin/env node
/**
 * Lance une migration Contentful en lisant la config dans .env.
 *
 *   npm run migrate -- migrations/mon-fichier.ts          (demande confirmation)
 *   npm run migrate -- migrations/mon-fichier.ts --yes    (sans confirmation, pour la CI)
 *
 * Le fichier exporte par défaut la fonction de migration :
 *   export default function (migration: Migration) { ... }
 * Node exécute le TypeScript directement : pas de compilation préalable.
 */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import type { MigrationFunction } from 'contentful-migration';
import { errorMessage } from './env.ts';

// contentful-migration est un module CommonJS.
const require = createRequire(import.meta.url);
const { runMigration } = require('contentful-migration') as typeof import('contentful-migration');

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const yes = args.includes('--yes');

const { CONTENTFUL_SPACE_ID, CONTENTFUL_ENVIRONMENT_ID = 'master', CONTENTFUL_ACCESS_TOKEN } = process.env;

if (!file) {
  console.error('Usage : npm run migrate -- <fichier de migration> [--yes]');
  process.exit(1);
}
if (!CONTENTFUL_SPACE_ID || !CONTENTFUL_ACCESS_TOKEN) {
  console.error('CONTENTFUL_SPACE_ID et CONTENTFUL_ACCESS_TOKEN sont obligatoires (voir .env.example).');
  process.exit(1);
}

console.log(`Space ${CONTENTFUL_SPACE_ID} / environnement « ${CONTENTFUL_ENVIRONMENT_ID} »`);

try {
  const module: { default?: unknown } = await import(pathToFileURL(path.resolve(file)).href);
  if (typeof module.default !== 'function') {
    throw new Error(`${file} doit exporter par défaut la fonction de migration (export default function ...).`);
  }
  await runMigration({
    migrationFunction: module.default as MigrationFunction,
    spaceId: CONTENTFUL_SPACE_ID,
    environmentId: CONTENTFUL_ENVIRONMENT_ID,
    accessToken: CONTENTFUL_ACCESS_TOKEN,
    yes,
  });
} catch (e) {
  console.error(errorMessage(e));
  process.exit(1);
}
