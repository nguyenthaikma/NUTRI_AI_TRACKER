const expoConfig = require('eslint-config-expo/flat');

module.exports = [
  ...expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // One module, one source. Each entry below is a divergence caught in review —
    // the rule exists so the next one fails `pnpm lint` instead of reaching review.
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['Linking'],
              message:
                "Use `import * as Linking from 'expo-linking'`. It delegates to the same native openSettings() on iOS/Android, adds a web guard, and is already a direct dependency.",
            },
          ],
        },
      ],
    },
  },
];
