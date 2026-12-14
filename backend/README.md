# Loic — Backend

API da plataforma Loic. Fica separada do frontend, que fala com ela apenas por HTTP.

## Stack

NestJS 12, Prisma 7, PostgreSQL 17 e Zod. Testes com Vitest, lint com oxlint. Gerenciador de pacotes: pnpm.

O projeto é ESM: imports relativos terminam em `.js`, mesmo em arquivos `.ts`.

## Como rodar

O banco roda em Docker. Na raiz do repositório:

```bash
docker compose up -d
```

Depois, nesta pasta:

```bash
pnpm install
cp .env.example .env
pnpm db:deploy
pnpm start:dev
```

A API sobe em http://localhost:3333. Para conferir, abra http://localhost:3333/health: a resposta é `{"status":"ok","database":"up"}` quando a API alcança o banco, e `503` quando não alcança.

## Comandos

| Comando            | O que faz                                              |
| ------------------ | ------------------------------------------------------ |
| `pnpm start:dev`   | API com recarga automática                             |
| `pnpm build`       | Build de produção em `dist/`                           |
| `pnpm start:prod`  | Roda o build de produção                               |
| `pnpm lint`        | oxlint                                                 |
| `pnpm typecheck`   | Checagem de tipos do TypeScript                        |
| `pnpm test`        | Testes unitários                                       |
| `pnpm test:e2e`    | Testes de ponta a ponta                                |
| `pnpm db:generate` | Gera o cliente do Prisma depois de mudar o schema      |
| `pnpm db:migrate`  | Cria e aplica uma migration em desenvolvimento         |
| `pnpm db:deploy`   | Aplica as migrations pendentes, sem criar novas        |

## Estrutura

```text
prisma/
├── schema.prisma   Modelo do banco
└── migrations/     Migrations em SQL, na ordem em que foram criadas
src/
├── main.ts         Cria a aplicação (CORS, porta)
├── app.module.ts   Módulo raiz
├── config/         Leitura e validação das variáveis de ambiente
├── database/       PrismaService, o único cliente do banco
├── health/         GET /health
└── generated/      Cliente do Prisma (gerado, fora do git)
test/               Testes de ponta a ponta
```

## Banco de dados

| Tabela          | O que guarda                                                        |
| --------------- | ------------------------------------------------------------------- |
| `users`         | Usuários. A senha fica só como hash                                 |
| `sessions`      | Uma linha por refresh token emitido, só com o hash do token         |
| `accounts`      | Contas (corrente, poupança, dinheiro)                               |
| `credit_cards`  | Cartões de crédito, com limite, dia de fechamento e de vencimento   |
| `card_invoices` | Faturas: uma por cartão por mês                                     |
| `categories`    | Categorias de receita e de despesa, próprias de cada usuário        |
| `transactions`  | Lançamentos em conta ou em cartão                                   |
| `budgets`       | Limite de gasto do mês, geral ou por categoria                      |

Regras que valem para o banco inteiro:

- Dinheiro é `NUMERIC(14,2)`, nunca ponto flutuante. Na API ele trafega como texto decimal (`"1200.50"`).
- O valor de um lançamento é sempre positivo; o tipo (`INCOME`, `EXPENSE`, `TRANSFER_IN`, `TRANSFER_OUT`) diz a direção.
- Saldos e totais não são gravados: são calculados a partir dos lançamentos.
- Uma transferência são duas linhas com o mesmo `transfer_id`: a saída na conta de origem e a entrada na de destino.
- Uma compra parcelada é uma linha por parcela, com o mesmo `installment_group_id`.
- Contas, cartões e categorias são arquivados (`archived_at`), não apagados, para os lançamentos antigos continuarem apontando para eles.
- Lançamentos importados guardam o identificador de origem (`external_id`), único por conta ou cartão. Importar o mesmo extrato duas vezes não duplica nada.
- Tudo pertence a um usuário (`user_id`). Apagar o usuário apaga o que é dele.

Algumas regras existem só no SQL da migration, porque o Prisma não sabe escrevê-las: os `CHECK` (valor positivo, conta ou cartão mas nunca os dois, parcelas coerentes, dias entre 1 e 31) e um índice único parcial em `budgets`. O `schema.prisma` aponta cada uma ao lado do modelo que ela protege. Ao mexer nessas tabelas, confira se a migration nova preserva essas regras.

## Cuidados

- `.env` não vai para o git. As credenciais do `.env.example` são as do `docker-compose.yml` e servem só para a máquina local.
- `prisma migrate reset`, `prisma db push` e `docker compose down -v` apagam dados. Não rode em um banco que você quer manter.
- Não edite uma migration que já foi aplicada; crie outra.
- A versão do pacote `prisma` está fixada em 7.10.1, igual à do `@prisma/client`. Atualize os dois juntos.
