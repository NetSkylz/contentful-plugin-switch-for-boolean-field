/**
 * Retour arrière : remettre les champs sur les boutons radio natifs.
 * Les valeurs des entrées ne changent pas.
 *
 *   npm run migrate -- migrations/examples/03-article-rollback-to-radio.cjs
 */
const { useRadio } = require('../helpers/switch.cjs');

module.exports = function (migration) {
  const article = migration.editContentType('article');

  useRadio(article, 'isFeatured', { trueLabel: 'Mis en avant', falseLabel: 'Normal' });
  useRadio(article, 'isPremium');
};
