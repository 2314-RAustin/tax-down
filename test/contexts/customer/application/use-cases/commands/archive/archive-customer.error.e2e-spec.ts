import { HttpStatus, INestApplication } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Archive Customer - Error Cases', () => {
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

  describe('PATCH /api/v1/customers/:id/archive - Resource Not Found', () => {
    describe('Given a non-existent customer ID', () => {
      describe('When attempting to archive', () => {
        it('Then resource not found error is returned', async () => {
          const nonExistentId = '7ace92c9-ed1e-4376-bbbf-53004b4e3326';

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${nonExistentId}/archive`)
            .expect(HttpStatus.NOT_FOUND);

          expect(response.body).toMatchObject({
            success: false,
            statusCode: HttpStatus.NOT_FOUND,
            data: null,
          });
        });
      });
    });

    describe('Given an invalid UUID format', () => {
      describe('When attempting to archive', () => {
        it('Then validation error is returned', async () => {
          const invalidId = 'not-a-valid-uuid';

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${invalidId}/archive`)
            .expect(HttpStatus.BAD_REQUEST);

          expect(response.body.success).toBe(false);
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });
    });
  });

  describe('PATCH /api/v1/customers/:id/archive - Business Rules', () => {
    describe('Given an already archived customer', () => {
      describe('When attempting to archive again', () => {
        it('Then invalid operation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create();

          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const customerId = createResponse.body.data.id;

          await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/archive`)
            .expect(HttpStatus.OK);

          const secondArchiveResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/archive?includeArchived=true`)
            .expect(HttpStatus.BAD_REQUEST);

          expect(secondArchiveResponse.body).toMatchObject({
            success: false,
            statusCode: HttpStatus.BAD_REQUEST,
            data: null,
            error: {
              name: 'InvalidOperation',
              message: 'Customer is already archived.',
            },
          });
        });
      });
    });

    describe('Given an archived customer', () => {
      describe('When attempting to update the archived customer', () => {
        it('Then invalid operation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create();

          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const customerId = createResponse.body.data.id;

          await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/archive`)
            .expect(HttpStatus.OK);

          const updateResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}?includeArchived=true`)
            .send({ lastName: 'NewLastName' })
            .expect(HttpStatus.BAD_REQUEST);

          expect(updateResponse.body).toMatchObject({
            success: false,
            statusCode: HttpStatus.BAD_REQUEST,
            data: null,
            error: {
              name: 'InvalidOperation',
              message: 'Cannot update an archived customer. Unarchive it first.',
            },
          });
        });
      });
    });
  });
});
