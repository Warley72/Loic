# Loic

Plataforma de gestão financeira pessoal.

## Estrutura

| Caminho              | Conteúdo                                                   |
| -------------------- | ---------------------------------------------------------- |
| `frontend/`          | Aplicação web (Next.js). Veja `frontend/README.md`.        |
| `backend/`           | API (NestJS, Prisma, PostgreSQL). Veja `backend/README.md`. |
| `docker-compose.yml` | Banco PostgreSQL para desenvolvimento local.               |

Frontend e backend são projetos separados, cada um com seu `package.json`. O frontend fala com o backend apenas pela API.

## Como rodar tudo

```bash
docker compose up -d                                   # banco, na porta 5432
cd backend && pnpm install && pnpm db:deploy && pnpm start:dev   # API, na porta 3333
cd frontend && pnpm install && pnpm dev                # web, na porta 3000
```

Cada pasta tem um `.env.example` para copiar antes da primeira execução; os detalhes estão no README de cada uma.

## Branches

- `main`: versão estável.
- `teste`: integração e testes. As mudanças entram por aqui e chegam à `main` por pull request.
