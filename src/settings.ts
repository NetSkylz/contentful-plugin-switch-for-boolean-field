/**
 * Paramètres d'instance (réglables champ par champ, dans l'onglet
 * "Appearance" du champ ou via une migration).
 *
 * Mêmes noms que l'éditeur booléen natif de Contentful (trueLabel / falseLabel),
 * pour que les libellés soient conservés quand on bascule d'un contrôle à l'autre.
 */
export interface SwitchSettings {
  trueLabel: string;
  falseLabel: string;
}

export const DEFAULT_SETTINGS: SwitchSettings = {
  trueLabel: 'Oui',
  falseLabel: 'Non',
};

const clean = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;

export const resolveSettings = (raw: Record<string, unknown> | undefined | null): SwitchSettings => ({
  trueLabel: clean(raw?.trueLabel) ?? DEFAULT_SETTINGS.trueLabel,
  falseLabel: clean(raw?.falseLabel) ?? DEFAULT_SETTINGS.falseLabel,
});
