import { Client } from 'pg';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);
const SSL_ENABLED_MODES = new Set([
  'require',
  'verify-ca',
  'verify-full',
  'prefer',
]);

/**
 * Resolve a configuração SSL adequada para o host e modo SSL informados.
 *
 * Responsabilidade: Determinar se a conexão PostgreSQL deve usar TLS estrito ou desabilitar SSL em ambiente local.
 * Parâmetros:
 *  - host (string | undefined): Endereço do servidor PostgreSQL.
 *  - sslMode (string | null): Valor do parâmetro sslmode extraído da connection string, se houver.
 * Retorno: Objeto `{ rejectUnauthorized: true }` ou `false`.
 * Efeitos colaterais: Nenhum (lê process.env.POSTGRES_SSL).
 * Regras de negócio: Respeita sobrescrita explícita via POSTGRES_SSL ou sslmode=disable; habilita SSL por padrão para hosts remotos (ex.: Neon) e desabilita para loopback local.
 */
function resolveSslConfig(host, sslMode = null) {
  if (process.env.POSTGRES_SSL === 'true') {
    return { rejectUnauthorized: true };
  }

  if (process.env.POSTGRES_SSL === 'false') {
    return false;
  }

  if (sslMode === 'disable') {
    return false;
  }

  if (sslMode && SSL_ENABLED_MODES.has(sslMode)) {
    return { rejectUnauthorized: true };
  }

  if (!host || LOCAL_HOSTS.has(host)) {
    return false;
  }

  return { rejectUnauthorized: true };
}

/**
 * Monta o objeto de configuração do cliente PostgreSQL a partir do ambiente.
 *
 * Responsabilidade: Priorizar DATABASE_URL quando definida e manter fallback para credenciais separadas (POSTGRES_*).
 * Parâmetros: Nenhum.
 * Retorno: Objeto de configuração compatível com o construtor `pg.Client`.
 * Efeitos colaterais: Lê variáveis de ambiente DATABASE_URL e POSTGRES_*.
 */
function getClientConfig() {
  const connectionString = process.env.DATABASE_URL?.trim();

  if (connectionString) {
    const parsedUrl = new URL(connectionString);
    const sslMode = parsedUrl.searchParams.get('sslmode');

    return {
      connectionString,
      ssl: resolveSslConfig(parsedUrl.hostname, sslMode),
    };
  }

  const host = process.env.POSTGRES_HOST;

  return {
    host,
    port: Number(process.env.POSTGRES_PORT || 5432),
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    ssl: resolveSslConfig(host),
  };
}

/**
 * Cria e conecta uma nova instância de cliente PostgreSQL.
 *
 * Responsabilidade: Configurar as credenciais via variáveis de ambiente e abrir conexão com o banco.
 * Parâmetros: Nenhum.
 * Retorno: Promise<Client> com instância conectada do pg.Client.
 * Efeitos colaterais: Abre conexão TCP com o servidor PostgreSQL.
 */
async function getNewClient() {
  const client = new Client(getClientConfig());

  await client.connect();
  return client;
}

/**
 * Executa uma consulta SQL isolada garantindo o encerramento da conexão.
 *
 * Responsabilidade: Abrir conexão, executar a query (string ou objeto parametrizado) e fechar o cliente no bloco finally.
 * Parâmetros: queryObject (string | { text: string, values?: unknown[] }) - Consulta SQL a ser executada.
 * Retorno: Promise<import('pg').QueryResult> com as linhas e metadados retornados pelo banco.
 * Efeitos colaterais: Abre e encerra uma conexão TCP com o servidor PostgreSQL.
 * Regras de negócio: Garante ausência de vazamento de conexões mesmo em caso de falha na consulta.
 */
async function query(queryObject) {
  let client;

  try {
    client = await getNewClient();
    return await client.query(queryObject);
  } finally {
    await client?.end();
  }
}

const database = {
  query,
  getNewClient,
};

export default database;
