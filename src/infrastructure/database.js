import { Client } from 'pg';

/**
 * Determina a configuração SSL para a conexão com o PostgreSQL.
 *
 * Responsabilidade: Habilitar validação TLS estrita apenas quando POSTGRES_SSL for 'true'.
 * Parâmetros: Nenhum.
 * Retorno: Objeto de configuração SSL ou boolean false para ambiente local/Docker.
 * Efeitos colaterais: Nenhum (lê process.env.POSTGRES_SSL).
 * Regras de negócio: Evita falha de SSL quando o servidor (next start) roda contra o PostgreSQL local no Docker.
 */
function getSslConfig() {
  return process.env.POSTGRES_SSL === 'true'
    ? { rejectUnauthorized: true }
    : false;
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
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT || 5432),
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    ssl: getSslConfig(),
  });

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
