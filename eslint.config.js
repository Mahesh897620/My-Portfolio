import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import react from 'eslint-plugin-react'

export default [
  { ignores: ['dist', 'dev-dist', 'node_modules'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    settings: { react: { version: '18.3' } },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      'no-unused-vars': ['warn', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
      // PropTypes are optional boilerplate without TypeScript — skip them
      'react/prop-types': 'off',
      // Apostrophes in UI copy are intentional English contractions
      'react/no-unescaped-entities': 'off',
    },
  },
  // React Three Fiber JSX uses Three.js-specific props (geometry, material,
  // position, args, intensity …) which are not standard HTML/DOM attributes.
  // Disable the DOM-property check for all R3F scene files.
  {
    files: ['src/components/HeroScene.jsx'],
    rules: { 'react/no-unknown-property': 'off' },
  },
]
