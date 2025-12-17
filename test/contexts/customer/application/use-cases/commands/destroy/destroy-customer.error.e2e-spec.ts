import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Destroy Customer - Error Cases', () => {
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

  describe('DELETE /api/v1/customers/:id - Validation & Not Found', () => {
    describe('Given an invalid UUID format', () => {
      describe('When attempting to destroy the customer', () => {
        it('Then validation error is returned', async () => {
          const invalidId = 'not-a-valid-uuid';

          const response = await request(httpServer)
            .delete(`/api/v1/customers/${invalidId}`)
            .expect(HttpStatus.BAD_REQUEST);

          expect(response.body.success).toBe(false);
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });
    });

    describe('Given a non-existent customer id', () => {
      describe('When attempting to destroy the customer', () => {
        it('Then 404 not found error is returned', async () => {
          const nonExistentId = '7ace92c9-ed1e-4376-bbbf-53004b4e3326';

          const response = await request(httpServer)
            .delete(`/api/v1/customers/${nonExistentId}`)
            .expect(HttpStatus.NOT_FOUND);

          expect(response.body.success).toBe(false);
        });
      });
    });
  });

  describe('DELETE /api/v1/customers/:id - Invalid Operation', () => {
    describe('Given an active (non-archived) customer', () => {
      describe('When attempting to destroy the customer', () => {
        it('Then 400 invalid operation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          const response = await request(httpServer)
            .delete(`/api/v1/customers/${id}`)
            .expect(HttpStatus.BAD_REQUEST);

          expect(response.body.success).toBe(false);
        });
      });
    });
  });
});
