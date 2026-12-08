import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BooleanSwitch } from './BooleanSwitch';
import { DEFAULT_SETTINGS, resolveSettings } from '../settings';

const input = () => screen.getByRole('switch') as HTMLInputElement;

describe('BooleanSwitch', () => {
  it('affiche le libellé "vrai" quand la valeur est true', () => {
    render(<BooleanSwitch value={true} onChange={() => {}} settings={DEFAULT_SETTINGS} />);
    expect(input().checked).toBe(true);
    expect(screen.getByTestId('boolean-switch-label').textContent).toBe('Oui');
  });

  it('affiche "Non renseigné" quand la valeur est absente', () => {
    render(<BooleanSwitch value={undefined} onChange={() => {}} onClear={() => {}} settings={DEFAULT_SETTINGS} />);
    expect(input().checked).toBe(false);
    expect(screen.getByTestId('boolean-switch-label').textContent).toBe('Non renseigné');
    expect(screen.queryByTestId('boolean-switch-clear')).toBeNull();
  });

  it('envoie la nouvelle valeur au clic', async () => {
    const onChange = vi.fn();
    render(<BooleanSwitch value={false} onChange={onChange} settings={DEFAULT_SETTINGS} />);
    await userEvent.click(input());
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('utilise les libellés personnalisés', () => {
    render(
      <BooleanSwitch value={false} onChange={() => {}} settings={resolveSettings({ trueLabel: 'Publié', falseLabel: 'Brouillon' })} />,
    );
    expect(screen.getByTestId('boolean-switch-label').textContent).toBe('Brouillon');
  });

  it('est désactivé et sans bouton Effacer en lecture seule', () => {
    render(<BooleanSwitch value={true} onChange={() => {}} onClear={() => {}} isDisabled settings={DEFAULT_SETTINGS} />);
    expect(input().disabled).toBe(true);
    expect(screen.queryByTestId('boolean-switch-clear')).toBeNull();
  });

  it('permet d’effacer la valeur', async () => {
    const onClear = vi.fn();
    render(<BooleanSwitch value={true} onChange={() => {}} onClear={onClear} settings={DEFAULT_SETTINGS} />);
    await userEvent.click(screen.getByTestId('boolean-switch-clear'));
    expect(onClear).toHaveBeenCalled();
  });
});

describe('BooleanSwitch en mode case à cocher', () => {
  it('affiche une case à cocher et envoie la valeur', async () => {
    const onChange = vi.fn();
    render(<BooleanSwitch value={false} onChange={onChange} settings={resolveSettings({ display: 'checkbox' })} />);
    expect(screen.queryByRole('switch')).toBeNull();
    const box = screen.getByRole('checkbox') as HTMLInputElement;
    expect(box.checked).toBe(false);
    await userEvent.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe('resolveSettings', () => {
  it('affiche un switch par défaut, même avec une valeur inconnue', () => {
    expect(resolveSettings({ display: 'radio' }).display).toBe('switch');
  });

  it('retombe sur Oui / Non si vide', () => {
    expect(resolveSettings({ trueLabel: '  ', falseLabel: undefined })).toEqual(DEFAULT_SETTINGS);
    expect(resolveSettings(null)).toEqual(DEFAULT_SETTINGS);
  });
});
