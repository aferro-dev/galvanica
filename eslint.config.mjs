import tseslint from 'typescript-eslint';

const arrowRules = [
  { selector: 'FunctionDeclaration, FunctionExpression:not(MethodDefinition[kind="constructor"] > FunctionExpression)', message: 'Use arrow functions.' },
  { selector: 'Program > VariableDeclaration > VariableDeclarator:not([id.name=/^[A-Z]/]) > ArrowFunctionExpression', message: 'Keep helpers private inside the domain IIFE.' },
  { selector: 'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator:not([id.name=/^(create.*DAL|.*Middleware|verifySession|validateAndParse|handleError|use[A-Z].*|cn|[A-Z].*)$/]) > ArrowFunctionExpression', message: 'Expose operations through the domain IIFE.' },
]

export default tseslint.config(
  {
    files: ['apps/**/*.{ts,tsx}', 'libs/**/*.{ts,tsx}'],
    ignores: ['apps/web/src/components/ui/**'],
    plugins: { '@typescript-eslint': tseslint.plugin },
    languageOptions: { parser: tseslint.parser },
    rules: {
      'no-restricted-syntax': ['error', ...arrowRules],
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'typeAlias',
          format: ['PascalCase'],
          prefix: ['T'],
        },
        {
          selector: 'interface',
          format: ['PascalCase'],
          prefix: ['I'],
          filter: {
            regex: '^(ImportMetaEnv|ImportMeta|BeforeInstallPromptEvent)$',
            match: false,
          },
        },
        {
          selector: 'enum',
          format: ['PascalCase'],
          suffix: ['Enum'],
        },
      ],
    },
  },
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    ignores: ['apps/web/src/components/ui/**', 'apps/web/src/components/galvanica/**'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['**/components/ui/**', '**/ui/*'],
          message: 'Use the corresponding Galvanica wrapper from @/components/galvanica.',
        }],
      }],
      'no-restricted-syntax': ['error', ...arrowRules, {
        selector: 'JSXOpeningElement[name.name="button"]',
        message: 'Use GalvanicaButton or GalvanicaIconButton.',
      }],
    },
  },
  {
    files: ['apps/backend/src/**/*.ts'],
    rules: {
      'no-restricted-syntax': ['error', ...arrowRules, {
        selector: 'ThrowStatement:not([argument.callee.name="AppError"]):not([argument.callee.object.name="AppErrors"]):not([argument.callee.object.name="AuthErrors"]):not([argument.callee.name="malformed"])',
        message: 'Throw an AppError or use an AppError factory.',
      }],
    },
  },
  {
    ignores: ['**/node_modules/**', '**/dist/**', '**/build/**'],
  },
);
