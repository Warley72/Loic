# Loic — Backend

API da plataforma Loic. Fica separada do frontend, que fala com ela apenas por HTTP.

## Stack

NestJS 12, Prisma 7, PostgreSQL 17 e Zod. Login e sessões com `@nestjs/authentication`, limite de requisições com `@nestjs/throttler`. Testes com Vitest, lint com oxlint. Gerenciador de pacotes: pnpm.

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

Os testes de ponta a ponta que precisam de um PostgreSQL de verdade (cadastro, login e o armazenamento de sessões) só rodam quando `TEST_DATABASE_URL` aponta para um banco com as migrations aplicadas; sem ela, são pulados. Eles criam os próprios usuários e os apagam no fim. Use um banco de desenvolvimento, nunca um com dados reais:

```bash
TEST_DATABASE_URL="postgresql://loic:loic_dev_password@localhost:5432/loic?schema=public" pnpm test:e2e
```

## Rotas

| Rota                | Precisa de login | O que faz                                                    |
| ------------------- | ---------------- | ------------------------------------------------------------ |
| `GET /health`       | Não              | Diz se a API alcança o banco                                 |
| `POST /users`       | Não              | Cadastro: `{ name, email, password }`. Não faz login         |
| `POST /auth/login`  | Não              | Login: `{ email, password }`. Devolve o usuário e o cookie   |
| `POST /auth/logout` | Não              | Encerra a sessão deste navegador e apaga o cookie            |
| `GET /auth/me`      | Sim              | Devolve o usuário logado                                     |

Contas, todas com login:

| Rota                           | O que faz                                                                  |
| ------------------------------ | -------------------------------------------------------------------------- |
| `GET /accounts`                | Lista as contas em uso, cada uma com o saldo, e o saldo total              |
| `GET /accounts?status=...`     | `archived` lista as arquivadas; `all` lista todas                          |
| `POST /accounts`               | Cria: `{ name, type, institution?, lastDigits?, initialBalance? }`         |
| `GET /accounts/:id`            | Uma conta, com o saldo                                                     |
| `PATCH /accounts/:id`          | Altera os campos enviados. `null` limpa `institution` ou `lastDigits`      |
| `POST /accounts/:id/archive`   | Arquiva: sai das listas e do total, os lançamentos ficam                   |
| `POST /accounts/:id/unarchive` | Traz de volta                                                              |
| `DELETE /accounts/:id`         | Exclui, só se a conta não tiver lançamentos (`409` se tiver)               |

- `type` é `CHECKING`, `SAVINGS` ou `CASH`. A moeda é sempre BRL.
- Valores entram e saem como texto decimal (`"1200.50"`); número em JSON é recusado.
- `balance` é calculado a cada leitura: saldo inicial, mais entradas, menos saídas. Lançamentos pendentes não contam.
- Cada usuário só alcança as próprias contas. A conta de outro usuário responde `404`, igual a uma que não existe.

Toda rota exige login, a não ser que esteja marcada com `@Public()`. Uma rota nova já nasce protegida.

Erros voltam como `{ "statusCode": 401, "message": "E-mail ou senha incorretos." }`. Em formulário com vários campos inválidos, `message` é uma lista com uma frase por problema.

## Login e sessão

- A senha é guardada como hash scrypt. A senha em si nunca é gravada nem devolvida.
- O login cria uma sessão no banco e devolve um cookie `__Host-sid`, que é `HttpOnly` (o JavaScript da página não consegue ler), `Secure` e `SameSite=Lax`. Nada fica em `localStorage`.
- O banco guarda só o SHA-256 do valor do cookie. Uma cópia da tabela `sessions` não serve para entrar na conta de ninguém.
- A sessão acaba 14 dias depois do login, ou depois de 3 dias sem uso, o que vier primeiro. Sair apaga a sessão na hora.
- Só as páginas do frontend (`CORS_ORIGIN`) podem fazer login e usar o cookie em requisições que alteram dados. A mesma requisição vinda de outro site é recusada.
- E-mail desconhecido e senha errada recebem a mesma resposta, no mesmo tempo, para a API não revelar quais e-mails têm conta.
- Limite por endereço IP: 5 tentativas de login e 5 cadastros por minuto; 120 requisições por minuto no resto. O contador fica na memória do processo, então vale por instância da API.
- No cadastro, o usuário recebe a própria cópia das categorias padrão.

## Estrutura

```text
prisma/
├── schema.prisma   Modelo do banco
└── migrations/     Migrations em SQL, na ordem em que foram criadas
src/
├── main.ts         Cria a aplicação (CORS, porta)
├── app.module.ts   Módulo raiz: configuração, limite de requisições, autenticação
├── config/         Leitura e validação das variáveis de ambiente
├── database/       PrismaService, o único cliente do banco
├── common/         Validação das entradas com Zod e formato de dinheiro
├── users/          Cadastro (POST /users) e categorias padrão
├── auth/           Login, logout, usuário atual e sessões no banco
├── accounts/       Contas e cálculo de saldo
├── health/         GET /health
└── generated/      Cliente do Prisma (gerado, fora do git)
test/               Testes de ponta a ponta
```

## Banco de dados

| Tabela          | O que guarda                                                        |
| --------------- | ------------------------------------------------------------------- |
| `users`         | Usuários. A senha fica só como hash                                 |
| `sessions`      | Uma linha por navegador logado, só com o hash do cookie de sessão   |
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
