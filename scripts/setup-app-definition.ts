#!/usr/bin/env node
/**
 * Crée (ou met à jour) la définition de l'app dans l'organisation Contentful,
 * avec la bonne location (champ Boolean) et les paramètres trueLabel / falseLabel.
 *
 * Variables d'environnement :
 *   CONTENTFUL_ACCESS_TOKEN  (obligatoire) token CMA d'un admin/dev de l'organisation
 *   CONTENTFUL_ORG_ID        (obligatoire)
 *   CONTENTFUL_APP_DEF_ID    (optionnel)   si présent, met à jour cette définition
 *   APP_SRC                  (optionnel)   URL de dev, par défaut http://localhost:3000
 *                                          (ignoré si un bundle a déjà été uploadé)
 *
 * Option --install : installe aussi l'app dans CONTENTFUL_SPACE_ID /
 * CONTENTFUL_ENVIRONMENT_ID (master par défaut).
 */
import { createClient, type CreateAppDefinitionProps } from 'contentful-management';

const { CONTENTFUL_ACCESS_TOKEN, CONTENTFUL_ORG_ID, CONTENTFUL_APP_DEF_ID, APP_SRC } = process.env;

if (!CONTENTFUL_ACCESS_TOKEN || !CONTENTFUL_ORG_ID) {
  console.error('CONTENTFUL_ACCESS_TOKEN et CONTENTFUL_ORG_ID sont obligatoires (voir .env.example).');
  process.exit(1);
}

const definition: Omit<CreateAppDefinitionProps, 'src' | 'bundle'> = {
  name: 'Switch for boolean field',
  locations: [
    { location: 'app-config' },
    { location: 'entry-field', fieldTypes: [{ type: 'Boolean' }] },
  ],
  parameters: {
    instance: [
      {
        id: 'display',
        name: 'Affichage',
        description: 'Switch on/off ou case à cocher.',
        type: 'Enum',
        options: [{ switch: 'Switch (toggle)' }, { checkbox: 'Case à cocher' }],
        default: 'switch',
      },
      {
        id: 'trueLabel',
        name: 'Libellé quand activé',
        description: 'Texte affiché à côté du switch quand la valeur est true.',
        type: 'Symbol',
        default: 'Oui',
      },
      {
        id: 'falseLabel',
        name: 'Libellé quand désactivé',
        description: 'Texte affiché à côté du switch quand la valeur est false.',
        type: 'Symbol',
        default: 'Non',
      },
    ],
  },
};

const client = createClient({ accessToken: CONTENTFUL_ACCESS_TOKEN }, { type: 'plain' });
const organizationId = CONTENTFUL_ORG_ID;

let result;
if (CONTENTFUL_APP_DEF_ID) {
  const current = await client.appDefinition.get({ organizationId, appDefinitionId: CONTENTFUL_APP_DEF_ID });
  const next = { ...current, ...definition };
  if (!current.bundle) next.src = APP_SRC ?? current.src ?? 'http://localhost:3000';
  result = await client.appDefinition.update({ organizationId, appDefinitionId: CONTENTFUL_APP_DEF_ID }, next);
  console.log(`Définition mise à jour : ${result.sys.id}`);
} else {
  result = await client.appDefinition.create(
    { organizationId },
    { ...definition, src: APP_SRC ?? 'http://localhost:3000' },
  );
  console.log(`Définition créée : ${result.sys.id}`);
  console.log(`Ajoute-la dans ton .env (et dans .env.example pour l'équipe) :  CONTENTFUL_APP_DEF_ID=${result.sys.id}`);
}

if (process.argv.includes('--install')) {
  const { CONTENTFUL_SPACE_ID, CONTENTFUL_ENVIRONMENT_ID = 'master' } = process.env;
  if (!CONTENTFUL_SPACE_ID) {
    console.error('--install demande CONTENTFUL_SPACE_ID.');
    process.exit(1);
  }
  await client.appInstallation.upsert(
    { spaceId: CONTENTFUL_SPACE_ID, environmentId: CONTENTFUL_ENVIRONMENT_ID, appDefinitionId: result.sys.id },
    { parameters: {} },
  );
  console.log(`App installée dans ${CONTENTFUL_SPACE_ID} / ${CONTENTFUL_ENVIRONMENT_ID}`);
}
