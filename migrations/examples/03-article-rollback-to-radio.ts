/**
 * Retour arrière : remettre les champs sur les boutons radio natifs.
 * Les valeurs des entrées ne changent pas.
 *
 *   npm run migrate -- migrations/examples/03-article-rollback-to-radio.ts
 */
import type Migration from 'contentful-migration';
import { useRadio } from '../helpers/switch.ts';

export default function articleRollbackToRadio(migration: Migration) {
  const article = migration.editContentType('article');

  useRadio(article, 'isFeatured', { trueLabel: 'Mis en avant', falseLabel: 'Normal' });
  useRadio(article, 'isPremium');
}
