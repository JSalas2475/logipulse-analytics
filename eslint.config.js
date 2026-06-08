import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores([
    'dist',
    'legacy/**',
    'canvas-sync/**',
    'jira-sync/**',
    'e2e/**',
    'test-results/**',
    'playwright-report/**',
    'src/pages/marketing/**',
    'src/pages/team/**',
    'src/pages/personal/**',
    'src/pages/do/**',
    'src/pages/mkt/**',
    'src/pages/crm/**',
    'src/pages/rh/**',
    'src/pages/inv/**',
    'src/components/marketing/**',
    'src/components/team/**',
    'src/components/personal/**',
    'src/components/dashboard/**',
    'src/components/backgrounds/**',
  ]),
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
      // framer-motion `motion.div` is not tracked as a usage by no-unused-vars
      'no-unused-vars': ['error', {
        varsIgnorePattern: '^[A-Z_]|^motion$|^AnimatePresence$',
        argsIgnorePattern: '^_|^[A-Z_]',
        caughtErrorsIgnorePattern: '^_',
      }],
      'react-refresh/only-export-components': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  {
    files: ['vite.config.js', 'playwright.config.js', 'vitest.config.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
])
