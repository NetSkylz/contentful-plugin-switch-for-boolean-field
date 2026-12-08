/**
 * Exemple : afficher des champs booléens sous forme de case à cocher.
 *
 *   npm run migrate -- migrations/examples/04-checkbox.cjs
 */
const { useCheckbox } = require('../helpers/switch.cjs');

module.exports = function (migration) {
  const article = migration.editContentType('article');

  useCheckbox(article, ['isPremium', 'isArchived'], { trueLabel: 'Oui', falseLabel: 'Non' });
};
