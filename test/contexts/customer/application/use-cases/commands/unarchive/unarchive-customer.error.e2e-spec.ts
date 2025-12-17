import { HttpStatus, INestApplication } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Unarchive Customer - Error Cases', () => {
  let app: INestApplication;
  let httpServer: Server;
  let testFactory: TestApplicationFactory;

  beforeAll(async () => {
    testFactory = await TestApplicationFactory.create();
    app = testFactory.getApp();
    httpServer = app.getHttpServer();
  });

  afterAll(async () => {
    await testFactory.close();
  });

  beforeEach(async () => {
    await testFactory.cleanDatabase();
  });

  describe('PATCH /api/v1/customers/:id/unarchive - Validation & Not Found', () => {
    describe('Given an invalid UUID format', () => {
      describe('When attempting to unarchive', () => {
        it('Then validation error is returned', async () => {
          const invalidId = 'not-a-valid-uuid';

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${invalidId}/unarchive`)
            .expect(HttpStatus.BAD_REQUEST);

          expect(response.body.success).toBe(false);
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });
    });

    describe('Given a non-existent customer ID', () => {
      describe('When attempting to unarchive', () => {
        it('Then resource not found error is returned', async () => {
          const nonExistentId = '7ace92c9-ed1e-4376-bbbf-53004b4e3326';

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${nonExistentId}/unarchive`)
            .expect(HttpStatus.NOT_FOUND);

          expect(response.body).toMatchObject({
            success: false,
            statusCode: HttpStatus.NOT_FOUND,
            data: null,
          });
        });
      });
    });
  });

  describe('PATCH /api/v1/customers/:id/unarchive - Business Rules', () => {
    describe('Given an active (not archived) customer', () => {
      describe('When attempting to unarchive', () => {
        it('Then invalid operation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create();

          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const customerId = createResponse.body.data.id;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/unarchive`)
            .expect(HttpStatus.BAD_REQUEST);

          expect(response.body).toMatchObject({
            success: false,
            statusCode: HttpStatus.BAD_REQUEST,
            data: null,
            error: {
              name: 'InvalidOperation',
              message: 'Customer is not archived.',
            },
          });
        });
      });
    });
  });
});
