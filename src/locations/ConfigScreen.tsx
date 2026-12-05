import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AppState, ConfigAppSDK } from '@contentful/app-sdk';
import {
  Box,
  Checkbox,
  Flex,
  Form,
  Heading,
  Note,
  Paragraph,
  Spinner,
  Stack,
  Subheading,
  Text,
} from '@contentful/f36-components';
import { useSDK } from '@contentful/react-apps-toolkit';

interface BooleanField {
  id: string;
  name: string;
}

interface ContentTypeWithBooleans {
  id: string;
  name: string;
  fields: BooleanField[];
}

/** contentTypeId -> fieldId -> settings existants (à conserver) */
type Selection = Record<string, Record<string, Record<string, unknown> | undefined>>;

const selectionFromState = (state: AppState | null): Selection => {
  const selection: Selection = {};
  for (const [ctId, item] of Object.entries(state?.EditorInterface ?? {})) {
    for (const control of item.controls ?? []) {
      selection[ctId] ??= {};
      selection[ctId][control.fieldId] = control.settings;
    }
  }
  return selection;
};

export const selectionToState = (selection: Selection): AppState => {
  const EditorInterface: AppState['EditorInterface'] = {};
  for (const [ctId, fields] of Object.entries(selection)) {
    const controls = Object.entries(fields).map(([fieldId, settings]) =>
      settings ? { fieldId, settings } : { fieldId },
    );
    if (controls.length > 0) EditorInterface[ctId] = { controls };
  }
  return { EditorInterface };
};

const ConfigScreen = () => {
  const sdk = useSDK<ConfigAppSDK>();
  const [contentTypes, setContentTypes] = useState<ContentTypeWithBooleans[] | null>(null);
  const [selection, setSelection] = useState<Selection>({});
  const [error, setError] = useState<string | null>(null);

  const onConfigure = useCallback(async () => {
    return { parameters: {}, targetState: selectionToState(selection) };
  }, [selection]);

  useEffect(() => {
    sdk.app.onConfigure(() => onConfigure());
  }, [sdk, onConfigure]);

  useEffect(() => {
    (async () => {
      try {
        const [state, response] = await Promise.all([
          sdk.app.getCurrentState(),
          sdk.cma.contentType.getMany({ query: { limit: 1000 } }),
        ]);
        const withBooleans = response.items
          .map((ct) => ({
            id: ct.sys.id,
            name: ct.name,
            fields: ct.fields
              .filter((f) => f.type === 'Boolean' && !f.disabled && !f.omitted)
              .map((f) => ({ id: f.id, name: f.name })),
          }))
          .filter((ct) => ct.fields.length > 0)
          .sort((a, b) => a.name.localeCompare(b.name));
        setContentTypes(withBooleans);
        setSelection(selectionFromState(state));
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        setContentTypes([]);
      } finally {
        await sdk.app.setReady();
      }
    })();
  }, [sdk]);

  const toggle = (ctId: string, fieldId: string, checked: boolean) => {
    setSelection((prev) => {
      const fields = { ...(prev[ctId] ?? {}) };
      if (checked) fields[fieldId] = prev[ctId]?.[fieldId];
      else delete fields[fieldId];
      return { ...prev, [ctId]: fields };
    });
  };

  const total = useMemo(
    () => Object.values(selection).reduce((n, fields) => n + Object.keys(fields).length, 0),
    [selection],
  );

  return (
    <Flex justifyContent="center" padding="spacingL">
      <Box style={{ maxWidth: 800, width: '100%' }}>
        <Form>
          <Heading>Switch pour champs booléens</Heading>
          <Paragraph>
            Cette app remplace les boutons radio Oui/Non par un interrupteur on/off. Coche les champs qui
            doivent l'utiliser puis clique sur <b>Save</b>. Décocher un champ le remet sur l'éditeur booléen
            natif de Contentful.
          </Paragraph>
          <Note variant="neutral" style={{ marginBottom: 24 }}>
            Tu peux aussi le faire champ par champ dans <i>Content model → champ → Appearance</i>, ou en masse
            avec une migration (voir le README). Les libellés « Oui / Non » se règlent dans l'onglet
            Appearance de chaque champ.
          </Note>

          {error && (
            <Note variant="negative" title="Impossible de lire le modèle de contenu">
              {error}
            </Note>
          )}

          {contentTypes === null ? (
            <Spinner />
          ) : contentTypes.length === 0 && !error ? (
            <Paragraph>Aucun champ booléen dans cet environnement.</Paragraph>
          ) : (
            <Stack flexDirection="column" alignItems="stretch" spacing="spacingL">
              {contentTypes.map((ct) => (
                <Box key={ct.id}>
                  <Subheading marginBottom="spacingXs">
                    {ct.name} <Text fontColor="gray500">({ct.id})</Text>
                  </Subheading>
                  <Stack flexDirection="column" alignItems="flex-start" spacing="spacingXs">
                    {ct.fields.map((f) => (
                      <Checkbox
                        key={f.id}
                        id={`${ct.id}.${f.id}`}
                        isChecked={f.id in (selection[ct.id] ?? {})}
                        onChange={(e) => toggle(ct.id, f.id, e.target.checked)}
                      >
                        {f.name} <Text fontColor="gray500">({f.id})</Text>
                      </Checkbox>
                    ))}
                  </Stack>
                </Box>
              ))}
              <Text fontColor="gray600">
                {total} champ{total > 1 ? 's' : ''} utilisera{total > 1 ? 'ont' : ''} le switch.
              </Text>
            </Stack>
          )}
        </Form>
      </Box>
    </Flex>
  );
};

export default ConfigScreen;
