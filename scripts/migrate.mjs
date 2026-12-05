#!/usr/bin/env node
/**
 * Lance une migration Contentful en lisant la config dans .env.
 *
 *   npm run migrate -- migrations/mon-fichier.cjs          (demande confirmation)
 *   npm run migrate -- migrations/mon-fichier.cjs --yes    (sans confirmation, pour la CI)
 */
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { runMigration } = require('contentful-migration');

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
  await runMigration({
    filePath: path.resolve(file),
    spaceId: CONTENTFUL_SPACE_ID,
    environmentId: CONTENTFUL_ENVIRONMENT_ID,
    accessToken: CONTENTFUL_ACCESS_TOKEN,
    yes,
  });
} catch (e) {
  console.error(e?.message ?? e);
  process.exit(1);
}
