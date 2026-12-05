/**
 * Petites fonctions pour rendre les migrations lisibles :
 *
 *   const { useSwitch, useRadio, useCheckbox } = require('./helpers/switch.cjs');
 *   useSwitch(article, 'isFeatured', { trueLabel: 'Mis en avant', falseLabel: 'Normal' });
 *
 * L'ID de l'app est lu dans la variable d'environnement CONTENTFUL_APP_DEF_ID
 * (celui affiché par `npm run setup-app`, ou dans Apps → Custom apps).
 */

const appId = () => {
  const id = process.env.CONTENTFUL_APP_DEF_ID;
  if (!id) {
    throw new Error(
      "CONTENTFUL_APP_DEF_ID n'est pas défini. Renseigne l'ID de l'app « Switch for boolean field » " +
        '(Apps → Custom apps → Switch for boolean field) avant de lancer la migration.',
    );
  }
  return id;
};

const labels = (opts = {}) => {
  const settings = {};
  if (opts.trueLabel) settings.trueLabel = opts.trueLabel;
  if (opts.falseLabel) settings.falseLabel = opts.falseLabel;
  if (opts.helpText) settings.helpText = opts.helpText;
  return settings;
};

/** Affiche le champ booléen sous forme de switch on/off. */
function useSwitch(contentType, fieldId, opts) {
  contentType.changeFieldControl(fieldId, 'app', appId(), labels(opts));
}

/** Revient à l'éditeur natif de Contentful : boutons radio Oui / Non. */
function useRadio(contentType, fieldId, opts) {
  contentType.changeFieldControl(fieldId, 'builtin', 'boolean', labels(opts));
}

/** Éditeur natif de Contentful : case à cocher. */
function useCheckbox(contentType, fieldId, opts) {
  contentType.changeFieldControl(fieldId, 'builtin', 'checkbox', labels(opts));
}

module.exports = { useSwitch, useRadio, useCheckbox };
