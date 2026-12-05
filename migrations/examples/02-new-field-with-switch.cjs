/**
 * Exemple : créer un nouveau champ booléen et l'afficher directement en switch.
 *
 *   npm run migrate -- migrations/examples/02-new-field-with-switch.cjs
 */
const { useSwitch } = require('../helpers/switch.cjs');

module.exports = function (migration) {
  const article = migration.editContentType('article');

  article.createField('showNewsletterBlock').name('Afficher le bloc newsletter').type('Boolean').required(false);

  useSwitch(article, 'showNewsletterBlock', { trueLabel: 'Affiché', falseLabel: 'Masqué' });
};
