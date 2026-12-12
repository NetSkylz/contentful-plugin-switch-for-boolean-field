/**
 * Exemple : afficher des champs booléens sous forme de case à cocher.
 *
 *   npm run migrate -- migrations/examples/04-checkbox.ts
 */
import type Migration from 'contentful-migration';
import { useCheckbox } from '../helpers/switch.ts';

export default function checkbox(migration: Migration) {
  const article = migration.editContentType('article');

  useCheckbox(article, ['isPremium', 'isArchived'], { trueLabel: 'Oui', falseLabel: 'Non' });
}
