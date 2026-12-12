/**
 * Exemple : passer deux champs booléens existants du type « article » en switch.
 *
 *   npm run migrate -- migrations/examples/01-article-use-switch.ts
 *
 * Ne touche ni aux données ni au schéma : seul le contrôle d'édition change.
 */
import type Migration from 'contentful-migration';
import { useSwitch } from '../helpers/switch.ts';

export default function articleUseSwitch(migration: Migration) {
  const article = migration.editContentType('article');

  useSwitch(article, 'isFeatured', { trueLabel: 'Mis en avant', falseLabel: 'Normal' });
  useSwitch(article, 'isPremium'); // libellés par défaut : Oui / Non
}
