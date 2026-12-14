import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { PrismaService } from '../src/database/prisma.service.js';
import {
  createApp,
  createUser,
  fromAnotherSite,
  fromWebApp,
  type TestUser,
} from './app.js';
import { hasDatabase } from './database.js';

const describeWithDatabase = describe.skipIf(!hasDatabase);

interface AccountBody {
  id: string;
  name: string;
  balance: string;
  initialBalance: string;
  archivedAt: string | null;
}

// The account routes against a real database, with two users, to check that
// one never reaches the other's accounts.
describeWithDatabase('accounts (e2e, needs a database)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let maria: TestUser;
  let joao: TestUser;

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
    maria = await createUser(app);
    joao = await createUser(app);
  });

  // Deleting the users deletes their accounts, transactions and sessions.
  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { id: { in: [maria.id, joao.id] } },
    });
    await app.close();
  });

  const as = (user: TestUser) => ({ ...fromWebApp, Cookie: user.cookie });

  async function createAccount(user: TestUser, body: object = {}) {
    const response = await request(app.getHttpServer())
      .post('/accounts')
      .set(as(user))
      .send({ name: 'Nubank', type: 'CHECKING', ...body })
      .expect(201);

    return response.body as AccountBody;
  }

  function addTransaction(
    user: TestUser,
    accountId: string,
    type: 'INCOME' | 'EXPENSE' | 'TRANSFER_IN' | 'TRANSFER_OUT',
    amount: string,
    status: 'POSTED' | 'PENDING' = 'POSTED',
  ) {
    return prisma.transaction.create({
      data: {
        userId: user.id,
        accountId,
        type,
        amount,
        status,
        description: 'e2e',
        occurredOn: new Date('2026-12-01'),
      },
    });
  }

  it('requires a session on every route', async () => {
    const id = randomUUID();
    const server = app.getHttpServer();

    await request(server).get('/accounts').expect(401);
    await request(server).post('/accounts').send({}).expect(401);
    await request(server).get(`/accounts/${id}`).expect(401);
    await request(server).patch(`/accounts/${id}`).send({}).expect(401);
    await request(server).post(`/accounts/${id}/archive`).expect(401);
    await request(server).post(`/accounts/${id}/unarchive`).expect(401);
    await request(server).delete(`/accounts/${id}`).expect(401);
  });

  it('creates an account in BRL owned by the signed-in user', async () => {
    const response = await request(app.getHttpServer())
      .post('/accounts')
      .set(as(maria))
      .send({
        name: '  Emergency fund ',
        type: 'SAVINGS',
        institution: 'Banco Inter',
        lastDigits: '1093',
        initialBalance: '4300.5',
        // Not inputs: must be ignored.
        userId: joao.id,
        currency: 'USD',
      })
      .expect(201);

    expect(response.body).toEqual({
      id: expect.any(String),
      name: 'Emergency fund',
      institution: 'Banco Inter',
      type: 'SAVINGS',
      currency: 'BRL',
      lastDigits: '1093',
      initialBalance: '4300.50',
      balance: '4300.50',
      archivedAt: null,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });

    const row = await prisma.account.findUniqueOrThrow({
      where: { id: (response.body as AccountBody).id },
    });
    expect(row.userId).toBe(maria.id);
  });

  it('answers 400 with a message per invalid field', async () => {
    const response = await request(app.getHttpServer())
      .post('/accounts')
      .set(as(maria))
      .send({ name: '', type: 'CREDIT', initialBalance: 1200.5 })
      .expect(400);

    expect((response.body as { message: string[] }).message).toEqual([
      'Informe o nome da conta.',
      'Informe o tipo da conta: CHECKING, SAVINGS ou CASH.',
      'Informe o valor como texto decimal, por exemplo "1200.50".',
    ]);
  });

  it('computes the balance from posted transactions', async () => {
    const account = await createAccount(maria, { initialBalance: '1000.00' });
    await addTransaction(maria, account.id, 'INCOME', '2500.00');
    await addTransaction(maria, account.id, 'EXPENSE', '300.10');
    await addTransaction(maria, account.id, 'TRANSFER_IN', '50.00');
    await addTransaction(maria, account.id, 'TRANSFER_OUT', '200.20');
    await addTransaction(maria, account.id, 'EXPENSE', '999.00', 'PENDING');

    const response = await request(app.getHttpServer())
      .get(`/accounts/${account.id}`)
      .set(as(maria))
      .expect(200);

    expect(response.body).toMatchObject({
      initialBalance: '1000.00',
      balance: '3049.70',
    });
  });

  it('lists only the user’s accounts, with the total of the ones in use', async () => {
    const user = await createUser(app);
    const first = await createAccount(user, { initialBalance: '8240.00' });
    const second = await createAccount(user, {
      name: 'Carteira',
      type: 'CASH',
      initialBalance: '0.10',
    });
    const archived = await createAccount(user, { initialBalance: '999.00' });
    await addTransaction(user, second.id, 'INCOME', '0.20');
    await request(app.getHttpServer())
      .post(`/accounts/${archived.id}/archive`)
      .set(as(user))
      .expect(200);

    const list = async (query: string) => {
      const response = await request(app.getHttpServer())
        .get(`/accounts${query}`)
        .set(as(user))
        .expect(200);

      return response.body as { accounts: AccountBody[]; totalBalance: string };
    };

    const active = await list('');
    expect(active.accounts.map((a) => [a.id, a.balance])).toEqual([
      [first.id, '8240.00'],
      [second.id, '0.30'],
    ]);
    expect(active.totalBalance).toBe('8240.30');

    const onlyArchived = await list('?status=archived');
    expect(onlyArchived.accounts.map((a) => a.id)).toEqual([archived.id]);
    expect(onlyArchived.totalBalance).toBe('0.00');

    const all = await list('?status=all');
    expect(all.accounts).toHaveLength(3);
    expect(all.totalBalance).toBe('8240.30');

    await request(app.getHttpServer())
      .get('/accounts?status=deleted')
      .set(as(user))
      .expect(400);

    await prisma.user.delete({ where: { id: user.id } });
  });

  it('never lets one user read or change another user’s account', async () => {
    const account = await createAccount(maria, { initialBalance: '500.00' });
    const server = app.getHttpServer();
    const path = `/accounts/${account.id}`;

    await request(server).get(path).set(as(joao)).expect(404);
    await request(server)
      .patch(path)
      .set(as(joao))
      .send({ name: 'Minha agora' })
      .expect(404);
    await request(server).post(`${path}/archive`).set(as(joao)).expect(404);
    await request(server).post(`${path}/unarchive`).set(as(joao)).expect(404);
    await request(server).delete(path).set(as(joao)).expect(404);

    const list = await request(server)
      .get('/accounts?status=all')
      .set(as(joao))
      .expect(200);
    expect(
      (list.body as { accounts: AccountBody[] }).accounts.map((a) => a.id),
    ).not.toContain(account.id);

    // Untouched for its owner.
    const mine = await request(server).get(path).set(as(maria)).expect(200);
    expect(mine.body).toMatchObject({
      name: 'Nubank',
      balance: '500.00',
      archivedAt: null,
    });
  });

  it('updates the fields sent and clears a detail with null', async () => {
    const account = await createAccount(maria, {
      institution: 'Nu Pagamentos',
      lastDigits: '4821',
      initialBalance: '10.00',
    });
    await addTransaction(maria, account.id, 'INCOME', '5.00');

    const response = await request(app.getHttpServer())
      .patch(`/accounts/${account.id}`)
      .set(as(maria))
      .send({
        name: 'Conta principal',
        institution: null,
        initialBalance: '-20',
      })
      .expect(200);

    expect(response.body).toMatchObject({
      name: 'Conta principal',
      institution: null,
      lastDigits: '4821',
      type: 'CHECKING',
      initialBalance: '-20.00',
      balance: '-15.00',
    });

    await request(app.getHttpServer())
      .patch(`/accounts/${account.id}`)
      .set(as(maria))
      .send({})
      .expect(400);
  });

  it('archives and brings back, keeping the first archive date', async () => {
    const account = await createAccount(maria);
    const server = app.getHttpServer();
    const archive = () =>
      request(server).post(`/accounts/${account.id}/archive`).set(as(maria));

    const first = await archive().expect(200);
    const archivedAt = (first.body as AccountBody).archivedAt;
    expect(archivedAt).toEqual(expect.any(String));

    const again = await archive().expect(200);
    expect((again.body as AccountBody).archivedAt).toBe(archivedAt);

    const restored = await request(server)
      .post(`/accounts/${account.id}/unarchive`)
      .set(as(maria))
      .expect(200);
    expect((restored.body as AccountBody).archivedAt).toBeNull();
  });

  it('deletes an account without transactions, and refuses one that has them', async () => {
    const empty = await createAccount(maria);
    const used = await createAccount(maria);
    await addTransaction(maria, used.id, 'EXPENSE', '10.00');
    const server = app.getHttpServer();

    await request(server)
      .delete(`/accounts/${empty.id}`)
      .set(as(maria))
      .expect(204);
    await request(server)
      .get(`/accounts/${empty.id}`)
      .set(as(maria))
      .expect(404);

    const refused = await request(server)
      .delete(`/accounts/${used.id}`)
      .set(as(maria))
      .expect(409);
    expect((refused.body as { message: string }).message).toMatch(
      /tem lançamentos/,
    );
    await request(server)
      .get(`/accounts/${used.id}`)
      .set(as(maria))
      .expect(200);
  });

  it('answers 400 for an id that is not a UUID and 404 for one that does not exist', async () => {
    const server = app.getHttpServer();

    await request(server).get('/accounts/123').set(as(maria)).expect(400);
    await request(server)
      .get(`/accounts/${randomUUID()}`)
      .set(as(maria))
      .expect(404);
  });

  it('ignores the session cookie on a change posted by another site', async () => {
    const before = await prisma.account.count({ where: { userId: maria.id } });

    await request(app.getHttpServer())
      .post('/accounts')
      .set({ ...fromAnotherSite, Cookie: maria.cookie })
      .send({ name: 'Plantada', type: 'CHECKING' })
      .expect(401);

    await expect(
      prisma.account.count({ where: { userId: maria.id } }),
    ).resolves.toBe(before);
  });
});
