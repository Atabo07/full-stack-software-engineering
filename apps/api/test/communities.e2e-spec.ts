import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('Communities (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/communities creates a community', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/communities')
      .send({ name: 'Nairobi Devs', description: 'Tech', type: 'public' })
      .expect(201);
    expect(res.body.id).toBeDefined();
  });

  it('GET /api/communities lists and searches', async () => {
    const all = await request(app.getHttpServer())
      .get('/api/communities')
      .expect(200);
    expect(all.body.length).toBeGreaterThan(0);

    const hit = await request(app.getHttpServer())
      .get('/api/communities?search=nairobi')
      .expect(200);
    expect(hit.body).toHaveLength(1);

    const miss = await request(app.getHttpServer())
      .get('/api/communities?search=zzz')
      .expect(200);
    expect(miss.body).toHaveLength(0);
  });

  it('GET /api/communities/:id returns one, 404 if missing', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/communities')
      .send({ name: 'Eldoret Farmers' })
      .expect(201);

    await request(app.getHttpServer())
      .get(`/api/communities/${created.body.id}`)
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/communities/does-not-exist')
      .expect(404);
  });
});