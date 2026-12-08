import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { useSwitch, useCheckbox, useRadio } = require('./switch.cjs');

const fakeContentType = () => {
  const calls = [];
  return { calls, changeFieldControl: (...args) => calls.push(args) };
};

describe('helper de migration', () => {
  beforeEach(() => (process.env.CONTENTFUL_APP_DEF_ID = 'APP_ID'));
  afterEach(() => delete process.env.CONTENTFUL_APP_DEF_ID);

  it('useSwitch branche l’app en mode switch avec les libellés', () => {
    const ct = fakeContentType();
    useSwitch(ct, 'isFeatured', { trueLabel: 'Oui', falseLabel: 'Non' });
    expect(ct.calls).toEqual([['isFeatured', 'app', 'APP_ID', { display: 'switch', trueLabel: 'Oui', falseLabel: 'Non' }]]);
  });

  it('useCheckbox accepte plusieurs champs', () => {
    const ct = fakeContentType();
    useCheckbox(ct, ['a', 'b']);
    expect(ct.calls).toEqual([
      ['a', 'app', 'APP_ID', { display: 'checkbox' }],
      ['b', 'app', 'APP_ID', { display: 'checkbox' }],
    ]);
  });

  it('useRadio revient à l’éditeur natif sans avoir besoin de l’app', () => {
    delete process.env.CONTENTFUL_APP_DEF_ID;
    const ct = fakeContentType();
    useRadio(ct, 'isPublic', { helpText: 'Aide' });
    expect(ct.calls).toEqual([['isPublic', 'builtin', 'boolean', { helpText: 'Aide' }]]);
  });

  it('explique clairement quand l’ID de l’app manque', () => {
    delete process.env.CONTENTFUL_APP_DEF_ID;
    expect(() => useSwitch(fakeContentType(), 'x')).toThrow(/CONTENTFUL_APP_DEF_ID/);
  });
});
