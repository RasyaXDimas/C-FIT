import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    // eslint-plugin-react 7.37.5 crashes on ESLint 10 while auto-detecting the version.
    settings: { react: { version: '19.3' } },
    rules: { 'no-console': 'error' },
  },
  globalIgnores([
    '.next/**',
    'next-env.d.ts',
    'src/generated/**',
    'playwright-report/**',
    'test-results/**',
    // The parser eslint-config-next uses for plain JS does not support ESLint 10 yet.
    '**/*.mjs',
  ]),
]);
