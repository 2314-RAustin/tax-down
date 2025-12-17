import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] List Customers By Available Credit - Include Archived', () => {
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

  describe('GET /api/v1/customers/by-available-credit?includeArchived=true', () => {
    it('Returns active and archived customers ordered by credit', async () => {
      const active = CreateCustomerObjectMother.create();
      const archived = CreateCustomerObjectMother.create();

      const r1 = await request(httpServer)
        .post('/api/v1/customers')
        .send(active)
        .expect(HttpStatus.CREATED);
      const idActive = r1.body.data.id;

      const r2 = await request(httpServer)
        .post('/api/v1/customers')
        .send(archived)
        .expect(HttpStatus.CREATED);
      const idArchived = r2.body.data.id;

      await request(httpServer)
        .patch(`/api/v1/customers/${idActive}/available-credit`)
        .send({ availableCredit: 200 })
        .expect(HttpStatus.OK);
      await request(httpServer)
        .patch(`/api/v1/customers/${idArchived}/available-credit`)
        .send({ availableCredit: 1200 })
        .expect(HttpStatus.OK);

      await request(httpServer)
        .patch(`/api/v1/customers/${idArchived}/archive`)
        .expect(HttpStatus.OK);

      const response = await request(httpServer)
        .get('/api/v1/customers/by-available-credit?includeArchived=true')
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      const items = response.body.data.items;
      // Both should be present and ordered DESC by default
      expect(items.map((i: any) => i.id)).toEqual([idArchived, idActive]);
      expect(items[0].archivedAt).toBeDefined();
      expect(items[1].archivedAt).toBeNull();
    });
  });
});
