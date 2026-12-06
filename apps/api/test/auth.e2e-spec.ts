import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { configureApp } from '../src/app.setup.js';

describe('Auth and permissions (e2e)', () => {
  let app: INestApplication;
  const run = Date.now();
  const password = 'Passw0rd!123';

  const http = () => request(app.getHttpServer());
  const cookieOf = (res: request.Response) =>
    (res.headers['set-cookie'] as unknown as string[]).map((c) => c.split(';')[0]);
  const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

  const register = async (name: string) => {
    const res = await http()
      .post('/api/auth/register')
      .send({ displayName: name, email: `${name}-${run}@example.com`, password })
      .expect(201);
    return { token: res.body.accessToken as string, cookie: cookieOf(res), res };
  };

  let alice: Awaited<ReturnType<typeof register>>;
  let bob: Awaited<ReturnType<typeof register>>;
  let communityId: string;

  beforeAll(async () => {
    process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/communities_test';
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('register returns an access token, hides hashes and sets an httpOnly cookie', async () => {
    alice = await register('alice');
    bob = await register('bob');
    expect(alice.token).toBeDefined();
    expect(JSON.stringify(alice.res.body)).not.toContain('passwordHash');
    expect(JSON.stringify(alice.res.body)).not.toContain('refreshTokenHash');
    const raw = (alice.res.headers['set-cookie'] as unknown as string[])[0];
    expect(raw).toContain('refreshToken=');
    expect(raw).toContain('HttpOnly');
  });

  it('rejects a duplicate email with 409', async () => {
    await http()
      .post('/api/auth/register')
      .send({ displayName: 'alice', email: `alice-${run}@example.com`, password })
      .expect(409);
  });

  it('login works with the right password and fails with a wrong one', async () => {
    await http()
      .post('/api/auth/login')
      .send({ email: `alice-${run}@example.com`, password })
      .expect(200);
    await http()
      .post('/api/auth/login')
      .send({ email: `alice-${run}@example.com`, password: 'wrong-password' })
      .expect(401);
  });

  it('blocks changes without a token, but reads stay public', async () => {
    await http().post('/api/communities').send({ name: 'X', type: 'other' }).expect(401);
    await http().get('/api/communities').expect(200);
    await http().get('/api/users/me').expect(401);
  });

  it('creates a community as the signed-in user, who becomes its admin', async () => {
    const res = await http()
      .post('/api/communities')
      .set(bearer(alice.token))
      .send({ name: `Umoja Estate ${run}`, type: 'estate' })
      .expect(201);
    communityId = res.body._id;
    expect(res.body.slug).toContain('umoja-estate');
  });

  it('GET /api/users/me returns the signed-in user', async () => {
    const res = await http().get('/api/users/me').set(bearer(alice.token)).expect(200);
    expect(res.body.email).toBe(`alice-${run}@example.com`);
    expect(res.body.passwordHash).toBeUndefined();
  });

  it('only a community admin can PATCH the community', async () => {
    await http().patch(`/api/communities/${communityId}`).send({ description: 'x' }).expect(401);
    await http()
      .patch(`/api/communities/${communityId}`)
      .set(bearer(bob.token))
      .send({ description: 'x' })
      .expect(403);

    await http().post(`/api/communities/${communityId}/members`).set(bearer(bob.token)).expect(201);
    await http().post(`/api/communities/${communityId}/members`).set(bearer(bob.token)).expect(409);
    await http()
      .patch(`/api/communities/${communityId}`)
      .set(bearer(bob.token))
      .send({ description: 'x' })
      .expect(403);

    const ok = await http()
      .patch(`/api/communities/${communityId}`)
      .set(bearer(alice.token))
      .send({ description: 'Our estate' })
      .expect(200);
    expect(ok.body.description).toBe('Our estate');
  });

  it('refresh rotates the token and the old one stops working', async () => {
    const login = await http()
      .post('/api/auth/login')
      .send({ email: `alice-${run}@example.com`, password })
      .expect(200);
    const oldCookie = cookieOf(login);

    const first = await http().post('/api/auth/refresh').set('Cookie', oldCookie).expect(200);
    expect(first.body.accessToken).toBeDefined();
    const newCookie = cookieOf(first);
    expect(newCookie[0]).not.toBe(oldCookie[0]);

    await http().post('/api/auth/refresh').set('Cookie', oldCookie).expect(401);
    await http().post('/api/auth/refresh').set('Cookie', newCookie).expect(401);
  });

  it('logout revokes the refresh token', async () => {
    const login = await http()
      .post('/api/auth/login')
      .send({ email: `bob-${run}@example.com`, password })
      .expect(200);
    const cookie = cookieOf(login);
    await http().post('/api/auth/logout').set('Cookie', cookie).expect(204);
    await http().post('/api/auth/refresh').set('Cookie', cookie).expect(401);
  });
});
