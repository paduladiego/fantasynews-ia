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

## 4. Histórico de Decisões Técnicas
- **Migração HTML/CSS -> Next.js 16**: Portabilidade do layout original estático para uma base escalável moderna.
- **Adoção de JavaScript Puro**: Optado por remover a sobrecarga de build do TypeScript nesta etapa inicial a pedido do usuário.
- **Integração com Chrome DevTools MCP**: Decisão de habilitar capacidades headless de inspeção de layout e monitoramento para agentes e automações.

