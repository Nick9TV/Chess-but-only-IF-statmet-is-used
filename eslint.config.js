import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

// THE RULE OF THIS REPO: the only way to make a decision is an `if` statement.
const ONLY_IF = 'Only `if` statements are allowed in this repo!'

const bannedIterationMethods =
  'map|forEach|filter|reduce|reduceRight|some|every|find|findIndex|findLast|findLastIndex|flatMap|fill|includes|indexOf|lastIndexOf|join|sort'

export default [
  { ignores: ['dist'] },
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      'no-restricted-syntax': [
        'error',
        { selector: 'ForStatement', message: `No for loops. ${ONLY_IF}` },
        { selector: 'ForInStatement', message: `No for...in. ${ONLY_IF}` },
        { selector: 'ForOfStatement', message: `No for...of. ${ONLY_IF}` },
        { selector: 'WhileStatement', message: `No while. ${ONLY_IF}` },
        { selector: 'DoWhileStatement', message: `No do...while. ${ONLY_IF}` },
        { selector: 'SwitchStatement', message: `No switch. ${ONLY_IF}` },
        { selector: 'ConditionalExpression', message: `No ternary ?: ${ONLY_IF}` },
        { selector: 'LogicalExpression', message: `No && || ?? (nest your ifs instead). ${ONLY_IF}` },
        { selector: 'ChainExpression', message: `No optional chaining ?. ${ONLY_IF}` },
        {
          selector: 'AssignmentExpression[operator=/^(&&=|\\|\\|=|\\?\\?=)$/]',
          message: `No logical assignment. ${ONLY_IF}`,
        },
        { selector: 'TryStatement', message: `No try/catch control flow. ${ONLY_IF}` },
        { selector: 'LabeledStatement', message: `No labels. ${ONLY_IF}` },
        {
          selector: `CallExpression[callee.property.name=/^(${bannedIterationMethods})$/]`,
          message: `No hidden loops via array methods. Use recursion + if. ${ONLY_IF}`,
        },
      ],
    },
  },
]
