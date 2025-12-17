import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Get Customer By ID - Error Cases', () => {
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

  describe('GET /api/v1/customers/:id - Not Found', () => {
    describe('Given a non-existent customer ID', () => {
      describe('When attempting to retrieve the customer', () => {
        it('Then returns 404 not found error', async () => {
          const nonExistentId = '7ace92c9-ed1e-4376-bbbf-53004b4e3326';

          const response = await request(httpServer)
            .get(`/api/v1/customers/${nonExistentId}`)
            .expect(HttpStatus.NOT_FOUND);

          expect(response.body.success).toBe(false);
          expect(response.body.statusCode).toBe(404);
          expect(response.body.data).toBeNull();
          expect(response.body.error).toBeDefined();
          expect(response.body.error.name).toBe('NotFoundException');
          expect(response.body.error.message).toContain('not found');
        });
      });
    });

    describe('Given an invalid ID format', () => {
      describe('When attempting to retrieve the customer', () => {
        it('Then returns 400 validation error', async () => {
          const invalidId = 'not-a-valid-id';

          const response = await request(httpServer)
            .get(`/api/v1/customers/${invalidId}`)
            .expect(HttpStatus.BAD_REQUEST);

          expect(response.body.success).toBe(false);
          expect(response.body.statusCode).toBe(400);
          expect(response.body.data).toBeNull();
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });
    });
  });

  describe('GET /api/v1/customers/:id - After Deletion', () => {
    describe('Given a customer that was destroyed', () => {
      describe('When attempting to retrieve the customer', () => {
        it('Then returns 404 not found error', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          await request(httpServer).patch(`/api/v1/customers/${id}/archive`).expect(HttpStatus.OK);

          await request(httpServer).delete(`/api/v1/customers/${id}?includeArchived=true`).expect(HttpStatus.NO_CONTENT);

          const response = await request(httpServer)
            .get(`/api/v1/customers/${id}`)
            .expect(HttpStatus.NOT_FOUND);

          expect(response.body.success).toBe(false);
          expect(response.body.data).toBeNull();
        });
      });
    });
  });
});
