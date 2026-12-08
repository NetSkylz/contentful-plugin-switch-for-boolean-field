/**
 * Helper de migration : choisir l'affichage d'un champ booléen.
 *
 *   const { useSwitch, useCheckbox, useRadio } = require('./helpers/switch.cjs');
 *
 *   useSwitch(article, 'isFeatured', { trueLabel: 'Mis en avant', falseLabel: 'Normal' });
 *   useCheckbox(article, ['isPremium', 'isArchived']);   // plusieurs champs d'un coup
 *   useRadio(article, 'isPublic');                       // retour à l'éditeur natif
 *
 * | Fonction      | Affichage                          | Fourni par                       |
 * | ------------- | ---------------------------------- | -------------------------------- |
 * | useSwitch     | interrupteur on/off                | l'app Switch for boolean field   |
 * | useCheckbox   | case à cocher                      | l'app Switch for boolean field   |
 * | useRadio      | boutons radio Oui / Non            | Contentful (éditeur natif)       |
 *
 * Pourquoi la case à cocher passe par l'app : Contentful ne propose nativement
 * que les boutons radio pour un champ Boolean (le widget « checkbox » natif est
 * réservé aux listes de textes).
 *
 * Options (toutes facultatives) :
 *   trueLabel   libellé quand la valeur est true   (défaut : « Oui »)
 *   falseLabel  libellé quand la valeur est false  (défaut : « Non »)
 *   helpText    texte d'aide affiché sous le champ
 *
 * useSwitch / useCheckbox ont besoin de CONTENTFUL_APP_DEF_ID (lu dans .env par
 * `npm run migrate`) et de l'app installée dans l'environnement ciblé.
 */

const appId = () => {
  const id = process.env.CONTENTFUL_APP_DEF_ID;
  if (!id) {
    throw new Error(
      "CONTENTFUL_APP_DEF_ID n'est pas défini. Renseigne l'ID de l'app « Switch for boolean field » " +
        'dans .env (voir .env.example) avant de lancer la migration.',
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

const forEachField = (fieldIds, fn) => [].concat(fieldIds).forEach(fn);

/** Interrupteur on/off (app Switch for boolean field). */
function useSwitch(contentType, fieldIds, opts) {
  forEachField(fieldIds, (fieldId) =>
    contentType.changeFieldControl(fieldId, 'app', appId(), { display: 'switch', ...labels(opts) }),
  );
}

/** Case à cocher (app Switch for boolean field). */
function useCheckbox(contentType, fieldIds, opts) {
  forEachField(fieldIds, (fieldId) =>
    contentType.changeFieldControl(fieldId, 'app', appId(), { display: 'checkbox', ...labels(opts) }),
  );
}

/** Boutons radio Oui / Non : l'éditeur natif de Contentful. Ne nécessite pas l'app. */
function useRadio(contentType, fieldIds, opts) {
  forEachField(fieldIds, (fieldId) => contentType.changeFieldControl(fieldId, 'builtin', 'boolean', labels(opts)));
}

module.exports = { useSwitch, useCheckbox, useRadio };
