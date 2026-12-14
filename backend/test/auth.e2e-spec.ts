import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { createTestPrisma, hasDatabase } from './database.js';

// What a browser adds to a request made by a page of the web app. The origin
// is the CORS_ORIGIN set in setup-env.ts.
const fromWebApp = {
  Origin: 'http://localhost:3000',
  'Sec-Fetch-Site': 'same-site',
};
const fromAnotherSite = {
  Origin: 'https://evil.example',
  'Sec-Fetch-Site': 'cross-site',
};

// The whole app against a real database: sign-up, sign-in, the session
// cookie and sign-out.
const describeWithDatabase = describe.skipIf(!hasDatabase);

describeWithDatabase('sign-up and sign-in (e2e, needs a database)', () => {
  const emails: string[] = [];
  let app: INestApplication<App>;
  let prisma: PrismaService;

  // A new app per test, so each one starts with the rate limit untouched.
  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    moduleRef.useLogger(false);
    app = moduleRef.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterEach(async () => {
    await app.close();
  });

  // Deleting the users deletes their categories and sessions with them.
  afterAll(async () => {
    const cleanup = createTestPrisma();
    await cleanup.user.deleteMany({ where: { email: { in: emails } } });
    await cleanup.$disconnect();
  });

  function newUser() {
    const email = `e2e-${randomUUID()}@example.com`;
    emails.push(email);

    return { name: 'Maria Teste', email, password: 'correct horse' };
  }

  async function signUp(user = newUser()) {
    await request(app.getHttpServer())
      .post('/users')
      .set(fromWebApp)
      .send(user)
      .expect(201);

    return user;
  }

  // Signs in and returns the cookie as a browser would send it back.
  async function signIn(user: { email: string; password: string }) {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .set(fromWebApp)
      .send({ email: user.email, password: user.password })
      .expect(200);

    const [setCookie] = response.get('Set-Cookie') ?? [];

    return { response, setCookie, cookie: setCookie.split(';')[0] };
  }

  it('creates the user with a hashed password and the default categories', async () => {
    const user = newUser();

    const response = await request(app.getHttpServer())
      .post('/users')
      .set(fromWebApp)
      .send({ ...user, email: `  ${user.email.toUpperCase()} ` })
      .expect(201);

    expect(response.body).toEqual({
      id: expect.any(String),
      name: user.name,
      email: user.email,
    });
    expect(response.get('Set-Cookie')).toBeUndefined();

    const row = await prisma.user.findUniqueOrThrow({
      where: { email: user.email },
      include: { categories: true },
    });
    expect(row.passwordHash).toMatch(/^\$scrypt\$/);
    expect(row.passwordHash).not.toContain(user.password);
    expect(row.categories).toHaveLength(7);
    expect(row.categories.every((category) => category.isDefault)).toBe(true);
  });

  it('refuses an email that is already registered, whatever its case', async () => {
    const user = await signUp();

    const response = await request(app.getHttpServer())
      .post('/users')
      .set(fromWebApp)
      .send({ ...user, email: user.email.toUpperCase() })
      .expect(409);

    expect(response.body.message).toBe('Este e-mail já está cadastrado.');
    await expect(
      prisma.user.count({ where: { email: user.email } }),
    ).resolves.toBe(1);
  });

  it('answers 400 with one message per invalid field', async () => {
    const response = await request(app.getHttpServer())
      .post('/users')
      .set(fromWebApp)
      .send({ name: 'A', email: 'not-an-email', password: '123' })
      .expect(400);

    expect(response.body.message).toEqual([
      'O nome deve ter pelo menos 2 caracteres.',
      'Informe um e-mail válido.',
      'A senha deve ter pelo menos 8 caracteres.',
    ]);
  });

  it('signs in with a cookie scripts cannot read, and stores only its hash', async () => {
    const user = await signUp();

    const { response, setCookie, cookie } = await signIn(user);

    expect(response.body.user).toEqual({
      id: expect.any(String),
      name: user.name,
      email: user.email,
    });
    expect(setCookie).toMatch(/^__Host-sid=/);
    expect(setCookie).toMatch(/HttpOnly/);
    expect(setCookie).toMatch(/Secure/);
    expect(setCookie).toMatch(/SameSite=Lax/);

    const token = cookie.split('=')[1];
    const sessions = await prisma.session.findMany({
      where: { userId: response.body.user.id as string },
    });
    expect(sessions).toHaveLength(1);
    expect(sessions[0].id).not.toBe(token);
    expect(JSON.stringify(sessions[0])).not.toContain(token);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const user = await signUp();

    const wrongPassword = await request(app.getHttpServer())
      .post('/auth/login')
      .set(fromWebApp)
      .send({ email: user.email, password: 'wrong password' })
      .expect(401);
    const unknownEmail = await request(app.getHttpServer())
      .post('/auth/login')
      .set(fromWebApp)
      .send({ email: `nobody-${randomUUID()}@example.com`, password: 'x' })
      .expect(401);

    expect(wrongPassword.body).toEqual(unknownEmail.body);
    expect(wrongPassword.body.message).toBe('E-mail ou senha incorretos.');
    expect(wrongPassword.get('Set-Cookie')).toBeUndefined();
  });

  it('answers /auth/me only with a live session', async () => {
    const user = await signUp();
    const { cookie } = await signIn(user);

    await request(app.getHttpServer()).get('/auth/me').expect(401);
    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', '__Host-sid=made-up')
      .expect(401);

    const response = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect(200);
    expect(response.body.user.email).toBe(user.email);
    expect(response.body.user).not.toHaveProperty('passwordHash');
  });

  it('ends the session on logout, so the old cookie stops working', async () => {
    const user = await signUp();
    const { cookie } = await signIn(user);

    await request(app.getHttpServer())
      .post('/auth/logout')
      .set(fromWebApp)
      .set('Cookie', cookie)
      .expect(204);

    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect(401);
    await expect(
      prisma.session.count({ where: { user: { email: user.email } } }),
    ).resolves.toBe(0);
  });

  it('refuses a sign-in posted by a page of another site', async () => {
    const user = await signUp();

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .set(fromAnotherSite)
      .send({ email: user.email, password: user.password })
      .expect(403);

    expect(response.get('Set-Cookie')).toBeUndefined();
  });

  it('ignores the session cookie on a logout posted by another site', async () => {
    const user = await signUp();
    const { cookie } = await signIn(user);

    await request(app.getHttpServer())
      .post('/auth/logout')
      .set(fromAnotherSite)
      .set('Cookie', cookie);

    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookie)
      .expect(200);
  });

  it('answers 429 after five sign-in attempts in a minute', async () => {
    const user = await signUp();
    const attempt = () =>
      request(app.getHttpServer())
        .post('/auth/login')
        .set(fromWebApp)
        .send({ email: user.email, password: 'wrong password' });

    for (let i = 0; i < 5; i++) {
      await attempt().expect(401);
    }

    const response = await attempt().expect(429);
    expect(response.body.message).toMatch(/Muitas tentativas/);
  });
});
