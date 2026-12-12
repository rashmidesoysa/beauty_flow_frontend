import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^[A-Z_]', caughtErrors: 'none' }],
    },
  },
  {
    // Node-side tooling (Playwright, Vite/Vitest config).
    files: ['e2e/**/*.js', '*.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    // Router config and context modules export hooks/config alongside components.
    files: ['src/routes/**/*.jsx', 'src/context/**/*.jsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
])
