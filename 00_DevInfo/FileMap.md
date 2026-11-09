# Mapa de Arquivos do Projeto (FileMap)

- `00_DevInfo/` - Documentação de contexto e governança arquitetural do projeto.
  - `INFRASTRUCTURE.md` - Referência estável de arquitetura, stack, camadas e histórico de decisões.
  - `FileMap.md` - Árvore de navegação e mapeamento de responsabilidades dos arquivos.
- `src/` - Código-fonte da aplicação.
  - `app/` - Rotas, layouts e estilos do Next.js App Router.
    - `globals.css` - Estilos globais, resets e classes da landing page.
    - `layout.js` - Layout raiz com injeção de fontes e metadados base.
    - `page.js` - Página principal ("Em Breve") com componentes semânticos.
- `.gitignore` - Regras de exclusão do Git (`node_modules`, builds `.next`, etc.).
- `jsconfig.json` - Configurações de resolução de módulos e aliases de importação (`@/*`).
- `next.config.mjs` - Arquivo de configuração base do Next.js.
- `package.json` - Manifesto oficial de dependências e scripts do projeto.
- `README.md` - Apresentação básica e contextualização do repositório.

