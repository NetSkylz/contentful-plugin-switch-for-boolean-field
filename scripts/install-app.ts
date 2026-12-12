#!/usr/bin/env node
/**
 * Installe (ou désinstalle) l'app dans un space / environnement.
 * Ne modifie ni la définition de l'app ni son code.
 *
 *   npm run install-app
 *   npm run uninstall-app
 *
 * Cible : CONTENTFUL_SPACE_ID / CONTENTFUL_ENVIRONMENT_ID (master par défaut).
 * On peut surcharger ponctuellement :  CONTENTFUL_ENVIRONMENT_ID=staging npm run install-app
 */
import { createClient } from 'contentful-management';
import { errorMessage, httpStatus, requireEnv } from './env.ts';

const { CONTENTFUL_ACCESS_TOKEN, CONTENTFUL_SPACE_ID, CONTENTFUL_APP_DEF_ID } = requireEnv(
  'CONTENTFUL_ACCESS_TOKEN',
  'CONTENTFUL_SPACE_ID',
  'CONTENTFUL_APP_DEF_ID',
);
const environmentId = process.env.CONTENTFUL_ENVIRONMENT_ID || 'master';
const uninstall = process.argv.includes('--uninstall');

const client = createClient({ accessToken: CONTENTFUL_ACCESS_TOKEN }, { type: 'plain' });
const params = { spaceId: CONTENTFUL_SPACE_ID, environmentId, appDefinitionId: CONTENTFUL_APP_DEF_ID };

try {
  if (uninstall) {
    await client.appInstallation.delete(params);
    console.log(`App désinstallée de ${CONTENTFUL_SPACE_ID} / ${environmentId}.`);
    console.log('Les champs qui utilisaient le switch reviennent à l’éditeur booléen par défaut.');
  } else {
    await client.appInstallation.upsert(params, { parameters: {} });
    console.log(`App installée dans ${CONTENTFUL_SPACE_ID} / ${environmentId}.`);
    console.log('Étape suivante : associer le switch à des champs (Appearance, écran de config ou migration).');
  }
} catch (e) {
  const status = httpStatus(e);
  console.error(errorMessage(e));
  if (status === 404) {
    console.error('→ Vérifie CONTENTFUL_SPACE_ID, CONTENTFUL_ENVIRONMENT_ID et CONTENTFUL_APP_DEF_ID (la définition doit appartenir à l’organisation du space).');
  }
  if (status === 401 || status === 403) {
    console.error('→ Le token doit appartenir à un utilisateur admin du space (ou avec le droit de gérer les apps).');
  }
  process.exit(1);
}
