import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Destroy Customer - Success Cases', () => {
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

  describe('DELETE /api/v1/customers/:id - Destroy archived customer', () => {
    describe('Given an archived customer', () => {
      describe('When destroying the customer', () => {
        it('Then returns 204 and subsequent GET returns 404', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          await request(httpServer).patch(`/api/v1/customers/${id}/archive`).expect(HttpStatus.OK);

          await request(httpServer).delete(`/api/v1/customers/${id}?includeArchived=true`).expect(HttpStatus.NO_CONTENT);

          const getResponse = await request(httpServer)
            .get(`/api/v1/customers/${id}?includeArchived=true`)
            .expect(HttpStatus.NOT_FOUND);

          expect(getResponse.body.success).toBe(false);
        });
      });
    });
  });

  describe('DELETE /api/v1/customers/:id - Multiple customers', () => {
    describe('Given multiple customers where only one is archived', () => {
      describe('When destroying the archived customer', () => {
        it('Then other customers remain accessible', async () => {
          const customer1Data = CreateCustomerObjectMother.create();
          const createResponse1 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer1Data)
            .expect(HttpStatus.CREATED);
          const c1Id = createResponse1.body.data.id;

          const customer2Data = CreateCustomerObjectMother.create();
          const createResponse2 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer2Data)
            .expect(HttpStatus.CREATED);
          const c2Id = createResponse2.body.data.id;

          const customer3Data = CreateCustomerObjectMother.create();
          const createResponse3 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer3Data)
            .expect(HttpStatus.CREATED);
          const c3Id = createResponse3.body.data.id;

          await request(httpServer)
            .patch(`/api/v1/customers/${c2Id}/archive`)
            .expect(HttpStatus.OK);

          await request(httpServer)
            .delete(`/api/v1/customers/${c2Id}?includeArchived=true`)
            .expect(HttpStatus.NO_CONTENT);

          await request(httpServer).get(`/api/v1/customers/${c1Id}`).expect(HttpStatus.OK);
          await request(httpServer).get(`/api/v1/customers/${c3Id}`).expect(HttpStatus.OK);
        });
      });
    });
  });
});
