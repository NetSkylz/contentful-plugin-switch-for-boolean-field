import { describe, expect, it } from 'vitest';
import { selectionToState } from './ConfigScreen';

describe('selectionToState', () => {
  it('ne garde que les types de contenu avec au moins un champ, et conserve les settings', () => {
    expect(
      selectionToState({
        article: { isFeatured: { trueLabel: 'Oui' }, isPremium: undefined },
        page: {},
      }),
    ).toEqual({
      EditorInterface: {
        article: { controls: [{ fieldId: 'isFeatured', settings: { trueLabel: 'Oui' } }, { fieldId: 'isPremium' }] },
      },
    });
  });
});
