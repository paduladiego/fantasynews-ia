# fantasynews-ia

Implementação do https://fantasynews.com.br para o https://curso.dev utilizando agentes de IA

## Comandos do Projeto

```bash
# Instalar dependências
npm install

# Desenvolvimento local (http://localhost:3000)
npm run dev

# Formatar arquivos (Prettier)
npm run format

# Verificar formatação sem alterar arquivos
npm run format:check

# Validar regras de código (ESLint)
npm run lint

# Build e execução em produção
npm run build
npm run start
```

## Hook de Pre-commit (Husky + lint-staged)

Ao executar `npm install`, o script `prepare` habilita automaticamente os hooks do Git configurados em `.husky/pre-commit`. A cada `git commit`, o `lint-staged` executa o ESLint e o Prettier (`--check`) apenas nos arquivos em _stage_, bloqueando o commit caso existam erros de lint ou de formatação.
