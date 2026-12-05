import { locations } from '@contentful/app-sdk';
import { useSDK } from '@contentful/react-apps-toolkit';
import ConfigScreen from './locations/ConfigScreen';
import Field from './locations/Field';

const App = () => {
  const sdk = useSDK();

  if (sdk.location.is(locations.LOCATION_ENTRY_FIELD)) return <Field />;
  if (sdk.location.is(locations.LOCATION_APP_CONFIG)) return <ConfigScreen />;

  return null;
};

export default App;
