import { describe, expect, inject, it } from 'vitest';

const baseUrl = inject('baseUrl');

/**
 * Suíte de testes de integração HTTP da aplicação Next.js em produção.
 *
 * Responsabilidade: Validar os códigos de status HTTP e o conteúdo renderizado das rotas principais e inexistentes.
 * Parâmetros: Nenhum.
 * Retorno: Nenhum.
 * Efeitos colaterais: Executa requisições HTTP GET contra o servidor Next.js iniciado pelo globalSetup.
 */
describe('Home page integration', () => {
  it('returns 200 and renders "EM BREVE" on the home page', async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain('EM BREVE');
  });

  it('returns 404 for a non-existent route', async () => {
    const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);

    expect(response.status).toBe(404);
  });
});
