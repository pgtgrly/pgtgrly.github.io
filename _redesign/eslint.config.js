/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/**', '**/*.min.js'] },
  js.configs.recommended,
  {
    files: ['_tools/**/*.mjs', '**/_src/**/*.mjs'],
    languageOptions: { globals: globals.node },
  },
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.worker,
        world: 'readonly',
        photograph: 'readonly',
        startOver: 'readonly',
      }, // every design puts the first two on window, for taking pictures of it; the last one is in _live/pick.html
    },
    rules: {
      // a missing canvas or a blocked store is not worth a message, only a fallback
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-unused-vars': [
        'error',
        { args: 'none', caughtErrors: 'none', ignoreRestSiblings: true, varsIgnorePattern: '^_$' },
      ],
    },
  },
];
