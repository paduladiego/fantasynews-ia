import { describe, expect, inject, it } from 'vitest';

const baseUrl = inject('baseUrl');

/**
 * Suíte de testes E2E da rota GET /api/v1/status.
 *
 * Responsabilidade: Validar que a rota acessa o servidor Next.js e o banco PostgreSQL reais e retorna as métricas esperadas.
 * Parâmetros: Nenhum.
 * Retorno: Nenhum.
 * Efeitos colaterais: Executa requisição HTTP GET real contra o servidor Next.js e consulta o banco PostgreSQL.
 */
describe('GET /api/v1/status', () => {
  it('returns 200 with timestamp and real database metrics', async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);

    expect(response.status).toBe(200);

    const body = await response.json();
    const parsedUpdatedAt = new Date(body.updated_at).toISOString();

    expect(body.updated_at).toBe(parsedUpdatedAt);

    const { database } = body.dependencies;
    expect(database.version).toMatch(/^19\.0/);
    expect(Number.isInteger(database.max_connections)).toBe(true);
    expect(database.max_connections).toBeGreaterThan(0);
    expect(database.opened_connections).toBe(1);
  });

  it('intentionally omits expect to test vitest eslint rule', async () => {
    await fetch(`${baseUrl}/api/v1/status`);
  });
});
