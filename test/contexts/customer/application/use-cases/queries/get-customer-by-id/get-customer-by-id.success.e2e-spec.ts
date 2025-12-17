import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Get Customer By ID - Success Cases', () => {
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

  describe('GET /api/v1/customers/:id', () => {
    describe('Given an existing customer', () => {
      describe('When retrieving the customer by ID', () => {
        it('Then returns the customer with all expected fields', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          const response = await request(httpServer)
            .get(`/api/v1/customers/${id}`)
            .expect(HttpStatus.OK);

          expect(response.body).toMatchObject({
            success: true,
            statusCode: 200,
            data: {
              id: createResponse.body.data.id,
              names: customerData.names,
              lastName: customerData.lastName,
              email: customerData.email,
              phoneNumber: customerData.phoneNumber,
            },
            error: null,
          });

          expect(response.body.data.createdAt).toBeDefined();
          expect(response.body.data.updatedAt).toBeDefined();
          expect(response.body.data.archivedAt).toBeNull();
          expect(response.body.timestamp).toBeDefined();
          expect(response.body.path).toBe(`/api/v1/customers/${id}`);
          expect(response.body.method).toBe('GET');
        });
      });
    });

    describe('Given an archived customer', () => {
      describe('When retrieving the customer by ID', () => {
        it('Then returns the customer with archivedAt field populated', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          await request(httpServer).patch(`/api/v1/customers/${id}/archive`).expect(HttpStatus.OK);

          const response = await request(httpServer)
            .get(`/api/v1/customers/${id}?includeArchived=true`)
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.id).toBe(id);
          expect(response.body.data.archivedAt).not.toBeNull();
          expect(response.body.data.archivedAt).toBeDefined();
        });
      });
    });

    describe('Given multiple customers exist', () => {
      describe('When retrieving a specific customer by ID', () => {
        it('Then returns only the requested customer', async () => {
          const customer1Data = CreateCustomerObjectMother.create();
          const createResponse1 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer1Data)
            .expect(HttpStatus.CREATED);

          const customer2Data = CreateCustomerObjectMother.create();
          await request(httpServer)
            .post('/api/v1/customers')
            .send(customer2Data)
            .expect(HttpStatus.CREATED);

          const customer3Data = CreateCustomerObjectMother.create();
          await request(httpServer)
            .post('/api/v1/customers')
            .send(customer3Data)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse1.body.data;

          const response = await request(httpServer)
            .get(`/api/v1/customers/${id}`)
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.id).toBe(id);
          expect(response.body.data.email).toBe(customer1Data.email);
        });
      });
    });
  });
});
