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
  - `globals.css`: Reset e tokens de estilização do layout.
- **Princípios**: Separação estrita de responsabilidades, minimalismo estrutural e convenções oficiais do Next.js.

## 3. Persistência e Integrações

- **API Externa TabNews**: Consumo do endpoint público `/api/v1/contents` com extração do cabeçalho `x-pagination-total-rows` para contagem dinâmica em Server Component.
- **Animações**: `react-confetti` integrado via carregamento dinâmico no cliente sem SSR.
- **Ferramental e MCP**: Suporte e conexão com o MCP do Chrome DevTools (executando via Puppeteer em modo headless) para visualizações visuais, auditoria de performance e monitoramento contínuo.

## 4. Qualidade de Código e Comandos Padrão

- **Linter**: ESLint (Flat Config em `eslint.config.mjs`) com `eslint-config-next/core-web-vitals` integrado ao `eslint-config-prettier`.
- **Formatador**: Prettier configurado via `.prettierrc` e `.prettierignore`.
- **Git Hooks (`pre-commit`)**: Husky (`^9.1.7`) em `.husky/pre-commit` executando `npx lint-staged` (`^17.6.2`), validando arquivos em _stage_ com ESLint (`eslint --no-warn-ignored`) e Prettier (`prettier --check`).
- **CI (GitHub Actions)**: Workflow `.github/workflows/lint.yml` disparado em `pull_request` usando `actions/checkout@v7` e `actions/setup-node@v7` para executar `npm run lint`, `npm run format:check` e `npm test`.
- **Comandos de Desenvolvimento e Qualidade** _(definidos em `package.json`)_:
  - `npm run dev` — Inicia o servidor de desenvolvimento (`http://localhost:3000`).
  - `npm run format` — Formata os arquivos do projeto com Prettier (`prettier --write .`).
  - `npm run format:check` — Verifica a formatação sem modificar arquivos (`prettier --check .`).
  - `npm run lint` — Executa a análise estática do ESLint (`eslint .`).
  - `npm test` — Gera o build de produção e executa a suíte de integração no Vitest (`npm run build && vitest run`), subindo e encerrando o servidor Next.js automaticamente.
  - `npm run prepare` — Habilita os hooks do Git via Husky (`husky`), executado automaticamente após `npm install`.
  - `npm run build` — Gera o build de produção do Next.js.
  - `npm run start` — Inicia o servidor de produção após o build.

## 5. Histórico de Decisões Técnicas

- **Migração HTML/CSS -> Next.js 16**: Portabilidade do layout original estático para uma base escalável moderna.
- **Adoção de JavaScript Puro**: Optado por remover a sobrecarga de build do TypeScript nesta etapa inicial a pedido do usuário.
- **Integração com Chrome DevTools MCP**: Decisão de habilitar capacidades headless de inspeção de layout e monitoramento para agentes e automações.
- **Padronização ESLint + Prettier**: Configuração oficial do Next.js 16 (Flat Config) integrada ao Prettier para validação contínua antes de commits.
- **Pre-commit com Husky v9 + lint-staged v17**: Adoção em modo de validação (`eslint --no-warn-ignored` e `prettier --check`) nos arquivos em _stage_ para garantir qualidade de código e formatação antes de cada commit.
- **Testes de Integração com Vitest**: Suíte configurada em `vitest.config.mjs` com `globalSetup` em `tests/setup/next-server.js` para validar o build real de produção (`next start`) em porta livre e encerrar o servidor automaticamente ao final.
