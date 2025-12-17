import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Get Customer By Email - Success Cases', () => {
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

  describe('GET /api/v1/customers/by-email?email=:email - Retrieve customer by email', () => {
    describe('Given an existing customer with a specific email', () => {
      describe('When retrieving the customer by email', () => {
        it('Then returns the customer data with 200 status', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const response = await request(httpServer)
            .get('/api/v1/customers/by-email')
            .query({ email: customerData.email })
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.statusCode).toBe(HttpStatus.OK);
          expect(response.body.data).toMatchObject({
            id: createResponse.body.data.id,
            names: customerData.names,
            lastName: customerData.lastName,
            email: customerData.email.toLowerCase(),
            phoneNumber: customerData.phoneNumber,
          });
          expect(response.body.data.createdAt).toBeDefined();
          expect(response.body.data.updatedAt).toBeDefined();
        });
      });
    });
  });
});
