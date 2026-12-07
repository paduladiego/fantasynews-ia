import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import eslintConfigPrettier from 'eslint-config-prettier';

/**
 * Configuração oficial do ESLint (Flat Config) para Next.js em JavaScript.
 * Aplica as regras recomendadas de Core Web Vitals, desativa regras conflitantes com Prettier e define diretórios ignorados.
 */
const eslintConfig = defineConfig([
  ...nextVitals,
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
