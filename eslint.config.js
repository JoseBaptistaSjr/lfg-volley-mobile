// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  expoConfig,
  // Desliga regras de estilo que conflitam com o Prettier
  prettierConfig,
  {
    ignores: ['dist/*', '.expo/*', 'node_modules/*'],
  },
  {
    rules: {
      // claude.md: console.log proibido em código final (warn/error com __DEV__)
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
]);
