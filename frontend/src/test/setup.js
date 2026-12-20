import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Without Vitest globals, Testing Library cannot clean up the DOM on its own
afterEach(() => {
    cleanup();
    localStorage.clear();
});
