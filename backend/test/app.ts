import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

// What a browser adds to a request made by a page of the web app. The origin
// is the CORS_ORIGIN set in setup-env.ts.
export const fromWebApp = {
  Origin: 'http://localhost:3000',
  'Sec-Fetch-Site': 'same-site',
};

export const fromAnotherSite = {
  Origin: 'https://evil.example',
  'Sec-Fetch-Site': 'cross-site',
};

// The whole app, as main.ts starts it, against the database in
// TEST_DATABASE_URL.
export async function createApp(): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  moduleRef.useLogger(false);
  const app = moduleRef.createNestApplication<INestApplication<App>>();
  await app.init();

  return app;
}

export interface TestUser {
  id: string;
  email: string;
  // The session cookie, as a browser would send it back.
  cookie: string;
}

// Signs a new user up and in. Each app allows 5 sign-ups and 5 sign-ins a
// minute, so a test file can create up to 5 users per app.
export async function createUser(
  app: INestApplication<App>,
): Promise<TestUser> {
  const email = `e2e-${randomUUID()}@example.com`;
  const password = 'correct horse';

  await request(app.getHttpServer())
    .post('/users')
    .set(fromWebApp)
    .send({ name: 'Maria Teste', email, password })
    .expect(201);

  const response = await request(app.getHttpServer())
    .post('/auth/login')
    .set(fromWebApp)
    .send({ email, password })
    .expect(200);

  const [setCookie] = response.get('Set-Cookie') ?? [];

  return {
    id: (response.body as { user: { id: string } }).user.id,
    email,
    cookie: setCookie.split(';')[0],
  };
}
