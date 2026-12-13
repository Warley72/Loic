# Financial Platform — Frontend Web

Aplicação web da Financial Platform. Fica separada do backend e fala com ele apenas pela API.

## Stack

Next.js (App Router), React, TypeScript, SCSS Modules, TanStack Query, Zod e React Hook Form. Gerenciador de pacotes: pnpm.

## Como rodar

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

A aplicação sobe em http://localhost:3000.

## Comandos

| Comando          | O que faz                        |
| ---------------- | -------------------------------- |
| `pnpm dev`       | Servidor de desenvolvimento      |
| `pnpm build`     | Build de produção                |
| `pnpm start`     | Roda o build de produção         |
| `pnpm lint`      | ESLint                           |
| `pnpm typecheck` | Checagem de tipos do TypeScript  |

## Estrutura

```text
src/
├── app/          Rotas (App Router), layout raiz e providers
├── components/   ui/ (base), layout/ (estrutura de página), shared/ (reutilizáveis)
├── features/     Código por funcionalidade (auth, accounts, transactions, ...)
├── hooks/        Hooks compartilhados
├── lib/          Configuração e infraestrutura (env, query client)
├── services/     Comunicação com a API (api-client)
├── styles/       Tokens, base e temas em SCSS
├── types/        Tipos compartilhados
└── utils/        Funções utilitárias
```

## Estilos

- Estilo de componente em SCSS Modules (`Componente.module.scss`).
- Tokens, funções e mixins: `@use "styles/abstracts" as *;`.
- Cores vêm de CSS custom properties (`var(--color-*)`), definidas em `src/styles/themes`. O tema escuro é o padrão; o claro é ativado com `data-theme="light"` no `<html>`.
- Fonte única: Indie Flower, que só existe no peso 400. Não usar `font-weight` maior.
