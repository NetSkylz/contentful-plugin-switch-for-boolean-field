import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useCheckbox, useRadio, useSwitch, type EditableContentType } from './switch.ts';

const fakeContentType = () => {
  const calls: unknown[][] = [];
  const ct = { changeFieldControl: (...args: unknown[]) => void calls.push(args) } as EditableContentType;
  return { ct, calls };
};

describe('helper de migration', () => {
  beforeEach(() => {
    process.env.CONTENTFUL_APP_DEF_ID = 'APP_ID';
  });
  afterEach(() => {
    delete process.env.CONTENTFUL_APP_DEF_ID;
  });

  it('useSwitch branche l’app en mode switch avec les libellés', () => {
    const { ct, calls } = fakeContentType();
    useSwitch(ct, 'isFeatured', { trueLabel: 'Oui', falseLabel: 'Non' });
    expect(calls).toEqual([['isFeatured', 'app', 'APP_ID', { display: 'switch', trueLabel: 'Oui', falseLabel: 'Non' }]]);
  });

  it('useCheckbox accepte plusieurs champs', () => {
    const { ct, calls } = fakeContentType();
    useCheckbox(ct, ['a', 'b']);
    expect(calls).toEqual([
      ['a', 'app', 'APP_ID', { display: 'checkbox' }],
      ['b', 'app', 'APP_ID', { display: 'checkbox' }],
    ]);
  });

  it('useRadio revient à l’éditeur natif sans avoir besoin de l’app', () => {
    delete process.env.CONTENTFUL_APP_DEF_ID;
    const { ct, calls } = fakeContentType();
    useRadio(ct, 'isPublic', { helpText: 'Aide' });
    expect(calls).toEqual([['isPublic', 'builtin', 'boolean', { helpText: 'Aide' }]]);
  });

  it('explique clairement quand l’ID de l’app manque', () => {
    delete process.env.CONTENTFUL_APP_DEF_ID;
    expect(() => useSwitch(fakeContentType().ct, 'x')).toThrow(/CONTENTFUL_APP_DEF_ID/);
  });
});
