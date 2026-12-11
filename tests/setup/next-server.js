import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { dirname, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const SERVER_HOST = '127.0.0.1';
const STARTUP_TIMEOUT_MS = 20000;
const POLL_INTERVAL_MS = 200;
const SHUTDOWN_TIMEOUT_MS = 5000;
const HEALTHCHECK_TIMEOUT_MS = 1000;

/**
 * Carrega variáveis do arquivo .env.development da raiz do projeto, se existir.
 *
 * Responsabilidade: Disponibilizar credenciais locais do banco ao processo `next start` durante testes E2E.
 * Parâmetros: Nenhum.
 * Retorno: Record<string, string> com as variáveis parseadas ou objeto vazio caso o arquivo não exista.
 * Efeitos colaterais: Lê o arquivo .env.development do sistema de arquivos.
 * Regras de negócio: Como `next start` executa em NODE_ENV=production, o Next.js não carrega .env.development automaticamente.
 */
function loadDevelopmentEnv() {
  const currentDir = dirname(fileURLToPath(import.meta.url));
  const envFilePath = resolve(currentDir, '../../.env.development');

  if (!existsSync(envFilePath)) {
    return {};
  }

  const rawContent = readFileSync(envFilePath, 'utf8');
  return parseEnv(rawContent);
}

/**
 * Aloca dinamicamente uma porta TCP livre no host local para o servidor de testes.
 *
 * Responsabilidade: Evitar conflito com servidores já em execução na porta padrão (3000).
 * Parâmetros: Nenhum.
 * Retorno: Promise<number> com o número da porta disponível.
 * Efeitos colaterais: Abre e fecha brevemente um socket TCP local na porta 0.
 */
function getAvailablePort() {
  return new Promise((resolvePort, rejectPort) => {
    const probeServer = createServer();
    probeServer.unref();
    probeServer.on('error', rejectPort);

    probeServer.listen(0, SERVER_HOST, () => {
      const address = probeServer.address();
      if (!address || typeof address === 'string') {
        probeServer.close(() => {
          rejectPort(new Error('Não foi possível alocar uma porta livre.'));
        });
        return;
      }

      const { port } = address;
      probeServer.close((closeError) => {
        if (closeError) {
          rejectPort(closeError);
          return;
        }
        resolvePort(port);
      });
    });
  });
}

/**
 * Encerra de forma limpa o processo do servidor Next.js após os testes.
 *
 * Responsabilidade: Enviar SIGTERM ao processo filho e aplicar SIGKILL caso ultrapasse o tempo limite.
 * Parâmetros: serverProcess (ChildProcess) - Instância do servidor iniciada pelo setup.
 * Retorno: Promise<void> resolvida após o encerramento do processo.
 * Efeitos colaterais: Finaliza o processo filho do servidor Next.js.
 */
async function stopServer(serverProcess) {
  if (serverProcess.exitCode !== null || serverProcess.signalCode !== null) {
    return;
  }

  const exitPromise = once(serverProcess, 'exit').catch(() => {});
  serverProcess.kill('SIGTERM');

  let timeoutId;
  const timeoutPromise = new Promise((resolveTimeout) => {
    timeoutId = setTimeout(
      () => resolveTimeout('timeout'),
      SHUTDOWN_TIMEOUT_MS
    );
  });

  try {
    const result = await Promise.race([exitPromise, timeoutPromise]);
    if (
      result === 'timeout' &&
      serverProcess.exitCode === null &&
      serverProcess.signalCode === null
    ) {
      serverProcess.kill('SIGKILL');
      await Promise.race([exitPromise, delay(1000)]);
    }
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Aguarda o servidor HTTP do Next.js responder a requisições antes de liberar os testes.
 *
 * Responsabilidade: Realizar polling periódico na URL base respeitando o tempo limite de inicialização.
 * Parâmetros:
 *  - baseUrl (string): Endereço completo do servidor em execução.
 *  - serverProcess (ChildProcess): Processo filho monitorado contra encerramento prematuro.
 *  - getLogs (() => string): Função que retorna os logs acumulados para diagnóstico em caso de falha.
 * Retorno: Promise<void> resolvida assim que o servidor aceitar conexões HTTP.
 * Efeitos colaterais: Executa requisições HTTP de healthcheck em localhost.
 */
async function waitForServerReady(baseUrl, serverProcess, getLogs) {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (serverProcess.exitCode !== null) {
      throw new Error(
        `Servidor Next.js encerrou (código ${serverProcess.exitCode}).\n` +
          getLogs()
      );
    }

    try {
      await fetch(baseUrl, {
        signal: AbortSignal.timeout(HEALTHCHECK_TIMEOUT_MS),
      });
      return;
    } catch {
      // Servidor ainda iniciando; aguarda antes da próxima tentativa
    }

    await delay(POLL_INTERVAL_MS);
  }

  throw new Error(
    `Tempo limite (${STARTUP_TIMEOUT_MS}ms) ao iniciar Next.js.\n` + getLogs()
  );
}

/**
 * Setup global do Vitest responsável pelo ciclo de vida do servidor Next.js em produção.
 *
 * Responsabilidade: Iniciar o servidor `next start` em porta livre com variáveis locais carregadas,
 * disponibilizar `baseUrl` via `provide` e retornar a função de teardown para desligar o servidor ao término.
 * Parâmetros: project (TestProject) - Contexto do projeto de testes fornecido pelo Vitest.
 * Retorno: Promise<() => Promise<void>> função de teardown executada automaticamente ao fim da suíte.
 * Efeitos colaterais: Inicia e posteriormente encerra um processo filho Node.js com o servidor Next.js.
 */
export default async function setup(project) {
  const port = await getAvailablePort();
  const baseUrl = `http://${SERVER_HOST}:${port}`;
  const require = createRequire(import.meta.url);
  const nextBinPath = require.resolve('next/dist/bin/next');
  const devEnv = loadDevelopmentEnv();

  const serverProcess = spawn(
    process.execPath,
    [nextBinPath, 'start', '-H', SERVER_HOST, '-p', String(port)],
    {
      env: { ...devEnv, ...process.env, NODE_ENV: 'production' },
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );

  let startupLogs = '';
  const appendLog = (chunk) => {
    startupLogs += chunk.toString();
  };

  serverProcess.stdout?.on('data', appendLog);
  serverProcess.stderr?.on('data', appendLog);

  try {
    await waitForServerReady(baseUrl, serverProcess, () => startupLogs);
  } catch (error) {
    await stopServer(serverProcess);
    throw error;
  }

  project.provide('baseUrl', baseUrl);

  return async () => {
    await stopServer(serverProcess);
  };
}
