/**
 * Paramètres d'instance (réglables champ par champ, dans l'onglet
 * "Appearance" du champ ou via une migration).
 *
 * trueLabel / falseLabel portent les mêmes noms que dans l'éditeur booléen
 * natif de Contentful (boutons radio) : les libellés sont conservés quand on
 * passe d'un contrôle à l'autre.
 */
export type DisplayMode = 'switch' | 'checkbox';

export interface SwitchSettings {
  display: DisplayMode;
  trueLabel: string;
  falseLabel: string;
}

export const DEFAULT_SETTINGS: SwitchSettings = {
  display: 'switch',
  trueLabel: 'Oui',
  falseLabel: 'Non',
};

const clean = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;

export const resolveSettings = (raw: Record<string, unknown> | undefined | null): SwitchSettings => ({
  display: raw?.display === 'checkbox' ? 'checkbox' : 'switch',
  trueLabel: clean(raw?.trueLabel) ?? DEFAULT_SETTINGS.trueLabel,
  falseLabel: clean(raw?.falseLabel) ?? DEFAULT_SETTINGS.falseLabel,
});
