import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] List Customers By Available Credit - Success Cases', () => {
  let app: INestApplication;
  let httpServer: Server;
  let factory: TestApplicationFactory;

  beforeAll(async () => {
    factory = await TestApplicationFactory.create();
    app = factory.getApp();
    httpServer = app.getHttpServer();
  });

  beforeEach(async () => {
    await factory.cleanDatabase();
  });

  afterAll(async () => {
    await factory.close();
  });

  describe('GET /api/v1/customers/by-available-credit', () => {
    describe('Given multiple active customers with different credits', () => {
      describe('When listing ordered by available credit (default DESC)', () => {
        it('Then returns customers sorted by credit from highest to lowest', async () => {
          const c1 = CreateCustomerObjectMother.create();
          const c2 = CreateCustomerObjectMother.create();
          const c3 = CreateCustomerObjectMother.create();

          const r1 = await request(httpServer)
            .post('/api/v1/customers')
            .send(c1)
            .expect(HttpStatus.CREATED);
          const id1 = r1.body.data.id;

          const r2 = await request(httpServer)
            .post('/api/v1/customers')
            .send(c2)
            .expect(HttpStatus.CREATED);
          const id2 = r2.body.data.id;

          const r3 = await request(httpServer)
            .post('/api/v1/customers')
            .send(c3)
            .expect(HttpStatus.CREATED);
          const id3 = r3.body.data.id;

          await request(httpServer)
            .patch(`/api/v1/customers/${id1}/available-credit`)
            .send({ availableCredit: 500 })
            .expect(HttpStatus.OK);
          await request(httpServer)
            .patch(`/api/v1/customers/${id2}/available-credit`)
            .send({ availableCredit: 1500.75 })
            .expect(HttpStatus.OK);
          await request(httpServer)
            .patch(`/api/v1/customers/${id3}/available-credit`)
            .send({ availableCredit: 1000 })
            .expect(HttpStatus.OK);

          const response = await request(httpServer)
            .get('/api/v1/customers/by-available-credit')
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          const items = response.body.data.items;
          expect(items).toHaveLength(3);
          const credits = items.map((i: any) => i.availableCredit);
          expect(credits).toEqual([1500.75, 1000, 500]);
        });
      });

      describe('When listing ordered by available credit ASC', () => {
        it('Then returns customers sorted from lowest to highest', async () => {
          const c1 = CreateCustomerObjectMother.create();
          const c2 = CreateCustomerObjectMother.create();
          const c3 = CreateCustomerObjectMother.create();

          const r1 = await request(httpServer)
            .post('/api/v1/customers')
            .send(c1)
            .expect(HttpStatus.CREATED);
          const id1 = r1.body.data.id;

          const r2 = await request(httpServer)
            .post('/api/v1/customers')
            .send(c2)
            .expect(HttpStatus.CREATED);
          const id2 = r2.body.data.id;

          const r3 = await request(httpServer)
            .post('/api/v1/customers')
            .send(c3)
            .expect(HttpStatus.CREATED);
          const id3 = r3.body.data.id;

          await request(httpServer)
            .patch(`/api/v1/customers/${id1}/available-credit`)
            .send({ availableCredit: 500 })
            .expect(HttpStatus.OK);
          await request(httpServer)
            .patch(`/api/v1/customers/${id2}/available-credit`)
            .send({ availableCredit: 1500.75 })
            .expect(HttpStatus.OK);
          await request(httpServer)
            .patch(`/api/v1/customers/${id3}/available-credit`)
            .send({ availableCredit: 1000 })
            .expect(HttpStatus.OK);

          const response = await request(httpServer)
            .get('/api/v1/customers/by-available-credit?order=asc')
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          const items = response.body.data.items;
          expect(items).toHaveLength(3);
          const credits = items.map((i: any) => i.availableCredit);
          expect(credits).toEqual([500, 1000, 1500.75]);
        });
      });
    });
  });
});
