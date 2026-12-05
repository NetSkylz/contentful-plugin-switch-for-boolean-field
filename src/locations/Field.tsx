import { useEffect, useState } from 'react';
import type { FieldAppSDK } from '@contentful/app-sdk';
import { useAutoResizer, useSDK } from '@contentful/react-apps-toolkit';
import { BooleanSwitch } from '../components/BooleanSwitch';
import { resolveSettings } from '../settings';

const Field = () => {
  const sdk = useSDK<FieldAppSDK>();
  useAutoResizer();

  const [value, setValue] = useState<boolean | undefined>(sdk.field.getValue());
  const [isDisabled, setIsDisabled] = useState<boolean>(false);

  // Garde l'affichage synchronisé avec les changements faits ailleurs
  // (autre utilisateur, autre onglet, annulation...).
  useEffect(() => sdk.field.onValueChanged((next) => setValue(next)), [sdk.field]);
  useEffect(() => sdk.field.onIsDisabledChanged(setIsDisabled), [sdk.field]);

  const settings = resolveSettings(sdk.parameters.instance as Record<string, unknown>);

  const handleChange = (next: boolean) => {
    setValue(next);
    void sdk.field.setValue(next);
  };

  const handleClear = sdk.field.required
    ? undefined
    : () => {
        setValue(undefined);
        void sdk.field.removeValue();
      };

  return (
    <BooleanSwitch
      id={`${sdk.field.id}-${sdk.field.locale}`}
      value={value}
      onChange={handleChange}
      onClear={handleClear}
      isDisabled={isDisabled}
      settings={settings}
    />
  );
};

export default Field;
