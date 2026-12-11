import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import vitest from '@vitest/eslint-plugin';
import eslintConfigPrettier from 'eslint-config-prettier';

/**
 * Configuração oficial do ESLint (Flat Config) para Next.js em JavaScript.
 * Aplica as regras recomendadas de Core Web Vitals, regras do Vitest nos testes, desativa regras conflitantes com Prettier e define diretórios ignorados.
 */
const eslintConfig = defineConfig([
  ...nextVitals,
  {
    files: ['tests/**/*.test.js'],
    plugins: {
      vitest,
    },
    rules: {
      ...vitest.configs.recommended.rules,
    },
  },
  eslintConfigPrettier,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    '00_Dist/**',
    '.agents/**',
    '.claude/**',
  ]),
]);

export default eslintConfig;
