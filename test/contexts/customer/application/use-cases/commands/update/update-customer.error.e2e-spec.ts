import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Update Customer - Error Cases', () => {
  let app: INestApplication;
  let httpServer: Server;
  let testFactory: TestApplicationFactory;

  beforeAll(async () => {
    testFactory = await TestApplicationFactory.create();
    app = testFactory.getApp();
    httpServer = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await testFactory.close();
  });

  beforeEach(async () => {
    await testFactory.cleanDatabase();
  });

  describe('PATCH /api/v1/customers/:id - Validation Errors', () => {
    describe('Given an existing customer', () => {
      describe('When updating with invalid email format', () => {
        it('Then validation error is returned', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ email: 'invalid-email-format' })
            .expect(400);

          expect(response.body).toMatchObject({
            success: false,
            statusCode: 400,
            data: null,
          });
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });

      describe('When updating with empty names array', () => {
        it('Then validation error is returned', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ names: [] })
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });

      describe('When updating with invalid phone number format', () => {
        it('Then validation error is returned', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ phoneNumber: '123' })
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });

      describe('When updating with lastName too short', () => {
        it('Then validation error is returned', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ lastName: 'A' })
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });

      describe('When updating with too many names', () => {
        it('Then validation error is returned', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ names: ['Name1', 'Name2', 'Name3', 'Name4', 'Name5', 'Name6'] })
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });

      describe('When updating with empty string in names array', () => {
        it('Then validation error is returned', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ names: ['ValidName', ''] })
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });
    });
  });

  describe('PATCH /api/v1/customers/:id - Resource Not Found', () => {
    describe('Given a non-existent customer ID', () => {
      describe('When attempting to update', () => {
        it('Then resource not found error is returned', async () => {
          const nonExistentId = '7ace92c9-ed1e-4376-bbbf-53004b4e3326';
          const updateData = { lastName: 'NewLastName' };

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${nonExistentId}`)
            .send(updateData)
            .expect(404);

          expect(response.body).toMatchObject({
            success: false,
            statusCode: 404,
            data: null,
          });
        });
      });
    });

    describe('Given an invalid UUID format', () => {
      describe('When attempting to update', () => {
        it('Then validation error is returned', async () => {
          const invalidId = 'not-a-valid-uuid';
          const updateData = { lastName: 'NewLastName' };

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${invalidId}`)
            .send(updateData)
            .expect(400);

          expect(response.body.success).toBe(false);
        });
      });
    });
  });

  describe('PATCH /api/v1/customers/:id - Type Errors', () => {
    describe('Given an existing customer', () => {
      describe('When updating with names as a string instead of array', () => {
        it('Then type validation error is returned', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ names: 'NotAnArray' })
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });

      describe('When updating with phoneNumber as number instead of string', () => {
        it('Then type validation error is returned', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ phoneNumber: 123456789 })
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });
    });
  });

  describe('PATCH /api/v1/customers/:id - Empty Update', () => {
    describe('Given an existing customer', () => {
      describe('When sending empty update payload', () => {
        it('Then validation error is returned', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({})
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error).toBeDefined();
        });
      });
    });
  });
});
