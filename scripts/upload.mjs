#!/usr/bin/env node
/**
 * Uploade le dossier dist/ comme nouveau bundle de l'app et l'active.
 * Toutes les installations de l'app (tous spaces / environnements de
 * l'organisation) utilisent immédiatement cette nouvelle version.
 *
 *   npm run upload                      (après npm run build)
 *   npm run upload -- --comment "v1.1"  (commentaire visible dans Contentful)
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { requireEnv } from './env.mjs';

const { CONTENTFUL_ORG_ID, CONTENTFUL_APP_DEF_ID, CONTENTFUL_ACCESS_TOKEN } = requireEnv(
  'CONTENTFUL_ORG_ID',
  'CONTENTFUL_APP_DEF_ID',
  'CONTENTFUL_ACCESS_TOKEN',
);

if (!existsSync('dist/index.html')) {
  console.error('Le dossier dist/ est vide : lance d’abord `npm run build`.');
  process.exit(1);
}

const commentIndex = process.argv.indexOf('--comment');
const comment = commentIndex > -1 ? process.argv[commentIndex + 1] : `Upload du ${new Date().toISOString()}`;

const require = createRequire(import.meta.url);
const bin = require.resolve('@contentful/app-scripts/lib/bin.js');

const result = spawnSync(
  process.execPath,
  [
    bin,
    'upload',
    '--ci',
    '--bundle-dir', './dist',
    '--organization-id', CONTENTFUL_ORG_ID,
    '--definition-id', CONTENTFUL_APP_DEF_ID,
    '--token', CONTENTFUL_ACCESS_TOKEN,
    '--comment', comment,
  ],
  { stdio: 'inherit' },
);
process.exit(result.status ?? 1);
