import { Flex, Switch, Text, TextLink } from '@contentful/f36-components';
import type { SwitchSettings } from '../settings';

export interface BooleanSwitchProps {
  /** `undefined` = le champ n'a jamais été renseigné. */
  value: boolean | undefined;
  onChange: (value: boolean) => void;
  onClear?: () => void;
  isDisabled?: boolean;
  settings: SwitchSettings;
  id?: string;
}

/**
 * Composant purement visuel, sans dépendance au SDK : facile à tester.
 */
export const BooleanSwitch = ({ value, onChange, onClear, isDisabled, settings, id }: BooleanSwitchProps) => {
  const isUnset = value === undefined;
  const label = isUnset ? 'Non renseigné' : value ? settings.trueLabel : settings.falseLabel;

  return (
    <Flex alignItems="center" gap="spacingM">
      <Switch
        id={id}
        isChecked={value === true}
        isDisabled={isDisabled}
        onChange={(event) => onChange(event.target.checked)}
        aria-label={label}
        testId="boolean-switch"
      >
        <Text fontColor={isUnset ? 'gray500' : 'gray900'} testId="boolean-switch-label">
          {label}
        </Text>
      </Switch>
      {!isUnset && onClear && !isDisabled && (
        <TextLink as="button" variant="secondary" onClick={onClear} testId="boolean-switch-clear">
          Effacer
        </TextLink>
      )}
    </Flex>
  );
};
