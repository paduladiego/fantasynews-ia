import { NextResponse } from 'next/server';
import database from '@/infrastructure/database';

export const dynamic = 'force-dynamic';

const DATABASE_STATUS_QUERY = `
  SELECT
    current_setting('server_version') AS version,
    current_setting('max_connections')::int AS max_connections,
    (
      SELECT count(*)::int
      FROM pg_stat_activity
      WHERE datname = $1
    ) AS opened_connections;
`;

/**
 * Manipulador GET da rota /api/v1/status.
 *
 * Responsabilidade: Retornar a data/hora atual em ISO 8601 e as métricas de saúde do PostgreSQL.
 * Parâmetros: Nenhum.
 * Retorno: Promise<NextResponse> com status 200 e métricas do banco, ou 500 em caso de erro interno.
 * Efeitos colaterais: Executa consulta SQL de leitura no banco PostgreSQL via database.query.
 * Regras de negócio: Impede cache estático (force-dynamic e Cache-Control: no-store) e utiliza query parametrizada contra SQL Injection.
 */
export async function GET() {
  try {
    const updatedAt = new Date().toISOString();
    const databaseName = process.env.POSTGRES_DB;

    const result = await database.query({
      text: DATABASE_STATUS_QUERY,
      values: [databaseName],
    });

    const databaseStatus = result.rows[0];

    return NextResponse.json(
      {
        updated_at: updatedAt,
        dependencies: {
          database: {
            version: databaseStatus.version,
            max_connections: databaseStatus.max_connections,
            opened_connections: databaseStatus.opened_connections,
          },
        },
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error) {
    console.error('Erro ao consultar status do banco de dados:', error);

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
