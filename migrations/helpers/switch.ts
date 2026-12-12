/**
 * Helper de migration : choisir l'affichage d'un champ booléen.
 *
 *   import { useSwitch, useCheckbox, useRadio } from '../helpers/switch.ts';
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
 * useSwitch / useCheckbox ont besoin de CONTENTFUL_APP_DEF_ID (lu dans .env par
 * `npm run migrate`) et de l'app installée dans l'environnement ciblé.
 */
import type { ContentType, IEditorInterfaceOptions } from 'contentful-migration';
import type { DisplayMode } from '../../src/settings.ts';

/** Options communes aux trois fonctions. Toutes facultatives. */
export interface BooleanFieldOptions {
  /** Libellé quand la valeur est true (défaut : « Oui »). */
  trueLabel?: string;
  /** Libellé quand la valeur est false (défaut : « Non »). */
  falseLabel?: string;
  /** Texte d'aide affiché sous le champ. */
  helpText?: string;
}

/** Un ID de champ, ou plusieurs pour les traiter d'un coup. */
export type FieldIds = string | readonly string[];

/** Le strict nécessaire d'un ContentType de contentful-migration (facilite les tests). */
export type EditableContentType = Pick<ContentType, 'changeFieldControl'>;

const appId = (): string => {
  const id = process.env.CONTENTFUL_APP_DEF_ID;
  if (!id) {
    throw new Error(
      "CONTENTFUL_APP_DEF_ID n'est pas défini. Renseigne l'ID de l'app « Switch for boolean field » " +
        'dans .env (voir .env.example) avant de lancer la migration.',
    );
  }
  return id;
};

const labels = (opts: BooleanFieldOptions = {}): IEditorInterfaceOptions => {
  const settings: IEditorInterfaceOptions = {};
  if (opts.trueLabel) settings.trueLabel = opts.trueLabel;
  if (opts.falseLabel) settings.falseLabel = opts.falseLabel;
  if (opts.helpText) settings.helpText = opts.helpText;
  return settings;
};

const toList = (fieldIds: FieldIds): readonly string[] => (typeof fieldIds === 'string' ? [fieldIds] : fieldIds);

const useApp = (display: DisplayMode, contentType: EditableContentType, fieldIds: FieldIds, opts?: BooleanFieldOptions) => {
  for (const fieldId of toList(fieldIds)) {
    contentType.changeFieldControl(fieldId, 'app', appId(), { display, ...labels(opts) });
  }
};

/** Interrupteur on/off (app Switch for boolean field). */
export function useSwitch(contentType: EditableContentType, fieldIds: FieldIds, opts?: BooleanFieldOptions): void {
  useApp('switch', contentType, fieldIds, opts);
}

/** Case à cocher (app Switch for boolean field). */
export function useCheckbox(contentType: EditableContentType, fieldIds: FieldIds, opts?: BooleanFieldOptions): void {
  useApp('checkbox', contentType, fieldIds, opts);
}

/** Boutons radio Oui / Non : l'éditeur natif de Contentful. Ne nécessite pas l'app. */
export function useRadio(contentType: EditableContentType, fieldIds: FieldIds, opts?: BooleanFieldOptions): void {
  for (const fieldId of toList(fieldIds)) {
    contentType.changeFieldControl(fieldId, 'builtin', 'boolean', labels(opts));
  }
}
