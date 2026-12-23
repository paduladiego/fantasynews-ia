# Arquitetura e Infraestrutura - Fantasy News IA

## 1. Visão Geral e Stack Tecnológica

- **Framework Web**: Next.js 16.2.12 (App Router)
- **Biblioteca Base**: React 19 (^19.3.1) / React DOM (^19.3.1)
- **Linguagem**: JavaScript (ES6+ / JSX) com resolução de caminhos via `jsconfig.json` (`@/*`)
- **Estilização**: CSS puro modularizado globalmente via `src/app/globals.css`
- **Tipografia e Otimização**: `next/font/google` com a fonte `Inter`

## 2. Camadas e Padrões Arquiteturais

- **App Router (`src/app/`)**: Estrutura orientada a rotas e convenções modernas do Next.js.
  - `layout.js`: Padrão de casca comum, metadados (`Metadata API`) e injeção de fontes globais.
  - `page.js`: Server Component padrão responsável pela renderização da interface inicial.
  - `api/v1/status/route.js`: Endpoint de healthcheck e métricas em tempo real da aplicação e do banco (`GET /api/v1/status`).
  - `globals.css`: Reset e tokens de estilização do layout.
- **Infraestrutura (`src/infrastructure/`)**: Camada de acesso a serviços externos e persistência (`database.js` com driver `pg`).
- **Princípios**: Separação estrita de responsabilidades, minimalismo estrutural e convenções oficiais do Next.js.

## 3. Persistência e Integrações

- **Banco de Dados Local (Docker)**: PostgreSQL 19.0 (`postgres:19.0-alpine`) orquestrado via `compose.yaml`, com credenciais locais em `.env.development`, volume persistente montado em `/var/lib/postgresql` e `healthcheck` nativo com `pg_isready`.
- **Conexão PostgreSQL (Local / Preview Neon)**: `src/infrastructure/database.js` prioriza `DATABASE_URL` quando definida (com SSL automático para hosts remotos como o Neon no Preview da Vercel) e mantém fallback para credenciais separadas (`POSTGRES_*`) em desenvolvimento local.
- **API Externa TabNews**: Consumo do endpoint público `/api/v1/contents` com extração do cabeçalho `x-pagination-total-rows` para contagem dinâmica em Server Component.
- **Animações**: `react-confetti` integrado via carregamento dinâmico no cliente sem SSR.
- **Ferramental e MCP**: Suporte e conexão com o MCP do Chrome DevTools (executando via Puppeteer em modo headless) para visualizações visuais, auditoria de performance e monitoramento contínuo.

## 4. Qualidade de Código e Comandos Padrão

- **Linter**: ESLint (Flat Config em `eslint.config.mjs`) com `eslint-config-next/core-web-vitals`, `@vitest/eslint-plugin` (em `tests/**/*.test.js`) e integração com `eslint-config-prettier`.
- **Formatador**: Prettier configurado via `.prettierrc` e `.prettierignore`.
- **Git Hooks (`pre-commit`)**: Husky (`^9.1.7`) em `.husky/pre-commit` executando `npx lint-staged` (`^17.6.2`), validando arquivos em _stage_ com ESLint (`eslint --no-warn-ignored`) e Prettier (`prettier --check`).
- **CI (GitHub Actions)**: Workflow `.github/workflows/lint.yml` disparado em `pull_request` usando `actions/checkout@v7` e `actions/setup-node@v7` para executar `npm run lint` e `npm run format:check`.
- **Comandos de Desenvolvimento e Qualidade** _(definidos em `package.json`)_:
  - `npm run dev` — Inicia o servidor de desenvolvimento (`http://localhost:3000`).
  - `npm run format` — Formata os arquivos do projeto com Prettier (`prettier --write .`).
  - `npm run format:check` — Verifica a formatação sem modificar arquivos (`prettier --check .`).
  - `npm run lint` — Executa a análise estática do ESLint (`eslint .`).
  - `npm test` — Gera o build de produção e executa a suíte E2E no Vitest (`npm run build && vitest run`), subindo e encerrando o servidor Next.js contra o PostgreSQL real.
  - `npm run services:up` — Sobe os serviços Docker de desenvolvimento em segundo plano (`docker compose up -d`).
  - `npm run services:stop` — Pausa os containers Docker mantendo os dados (`docker compose stop`).
  - `npm run services:down` — Encerra e remove os containers e a rede do Docker Compose (`docker compose down`).
  - `npm run prepare` — Habilita os hooks do Git via Husky (`husky`), executado automaticamente após `npm install`.
  - `npm run build` — Gera o build de produção do Next.js.
  - `npm run start` — Inicia o servidor de produção após o build.

## 5. Histórico de Decisões Técnicas

- **Migração HTML/CSS -> Next.js 16**: Portabilidade do layout original estático para uma base escalável moderna.
- **Adoção de JavaScript Puro**: Optado por remover a sobrecarga de build do TypeScript nesta etapa inicial a pedido do usuário.
- **Integração com Chrome DevTools MCP**: Decisão de habilitar capacidades headless de inspeção de layout e monitoramento para agentes e automações.
- **Padronização ESLint + Prettier**: Configuração oficial do Next.js 16 (Flat Config) integrada ao Prettier para validação contínua antes de commits.
- **Pre-commit com Husky v9 + lint-staged v17**: Adoção em modo de validação (`eslint --no-warn-ignored` e `prettier --check`) nos arquivos em _stage_ para garantir qualidade de código e formatação antes de cada commit.
- **PostgreSQL 19.0 em Docker para Desenvolvimento**: Adoção da imagem oficial `postgres:19.0-alpine` via `compose.yaml` com volume em `/var/lib/postgresql` (padrão PG 18+/19) e variáveis em `.env.development`.
- **Testes E2E Obrigatórios por Rota (Vitest + `AGENTS.md`)**: Adoção do Vitest (`vitest.config.mjs` e `tests/setup/next-server.js`) para validar todas as rotas contra o servidor Next.js e PostgreSQL reais, com regra registrada em memória persistente (`AGENTS.md`).
