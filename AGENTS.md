# Memória e Diretrizes do Projeto — FantasyNews IA

Este arquivo é carregado automaticamente ao iniciar qualquer conversa neste workspace e registra decisões permanentes e regras obrigatórias do projeto.

## Regras Obrigatórias de Qualidade e Testes

- **Testes E2E obrigatórios em todas as rotas**: Toda rota da aplicação (páginas e endpoints de API em `src/app/`) **DEVE** possuir um teste E2E automatizado em `tests/` (Vitest) que acesse o **servidor Next.js real** (`next start`) e o **banco de dados PostgreSQL real** (Docker), **sem mocks** de banco de dados ou de servidor HTTP.
- Ao criar ou alterar qualquer rota, criar ou atualizar o respectivo arquivo `*.test.js` em `tests/` no mesmo escopo da entrega.

## Arquitetura e Stack Atual

- **Aplicação Web**: Next.js 16.2.12 (App Router), React 19, JavaScript puro (`ES6+ / JSX`) com alias `@/*` configurado em `jsconfig.json`.
- **Banco de Dados Local**: PostgreSQL 19.0 (`postgres:19.0-alpine`) via Docker Compose (`compose.yaml`, volume `/var/lib/postgresql`, credenciais em `.env.development`).
- **Camada de Acesso ao Banco**: Driver `pg` encapsulado em `src/infrastructure/database.js` (`query` e `getNewClient`), utilizando consultas parametrizadas e encerramento garantido de conexão (`finally`).
- **Suíte E2E**: Vitest (`vitest.config.mjs`) com `globalSetup` em `tests/setup/next-server.js` que inicia o servidor `next start` em porta livre, carrega `.env.development` e encerra o servidor ao término.

## Convenções e Fluxo de Trabalho

- **Idioma**: Identificadores, nomes de arquivos, rotas e schemas em **US-EN**; comentários, docstrings e comunicação em **PT-BR**.
- **Qualidade e Git Hooks**: ESLint (`eslint.config.mjs`) + Prettier (`.prettierrc`) + Husky (`pre-commit` com `lint-staged`).
- **Fluxo Git e Terminal**: Trabalhar em branches dedicadas (Branch-First Hygiene) e fornecer comandos para execução manual no terminal pelo usuário.
- **Documentação de Contexto**: Consultar e manter atualizados `00_DevInfo/INFRASTRUCTURE.md` e `00_DevInfo/FileMap.md`.

## Comandos Principais

- `npm run services:up` — Inicia o PostgreSQL 19.0 no Docker em segundo plano.
- `npm test` — Executa `npm run build` e roda todos os testes E2E no Vitest.
- `npm run lint` — Executa análise estática com ESLint.
- `npm run format:check` — Verifica formatação com Prettier.
