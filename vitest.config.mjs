import { defineConfig } from 'vitest/config';

/**
 * Configuração do Vitest para testes E2E contra o servidor Next.js e banco PostgreSQL reais.
 *
 * Responsabilidade: Definir o ambiente Node, o padrão de descoberta dos testes e o ciclo de vida do servidor via globalSetup.
 * Parâmetros: Nenhum.
 * Retorno: Objeto de configuração do Vitest exportado por padrão.
 * Efeitos colaterais: Nenhum.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    globalSetup: ['./tests/setup/next-server.js'],
    testTimeout: 15000,
    hookTimeout: 30000,
  },
});
