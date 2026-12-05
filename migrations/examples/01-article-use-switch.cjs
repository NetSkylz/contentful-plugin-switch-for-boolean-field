/**
 * Exemple : passer deux champs booléens existants du type « article » en switch.
 *
 *   npm run migrate -- migrations/examples/01-article-use-switch.cjs
 *
 * Ne touche ni aux données ni au schéma : seul le contrôle d'édition change.
 */
const { useSwitch } = require('../helpers/switch.cjs');

module.exports = function (migration) {
  const article = migration.editContentType('article');

  useSwitch(article, 'isFeatured', { trueLabel: 'Mis en avant', falseLabel: 'Normal' });
  useSwitch(article, 'isPremium'); // libellés par défaut : Oui / Non
};
