import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// Forma 36 expose ses testId sous l'attribut data-test-id.
configure({ testIdAttribute: 'data-test-id' });

afterEach(() => cleanup());
