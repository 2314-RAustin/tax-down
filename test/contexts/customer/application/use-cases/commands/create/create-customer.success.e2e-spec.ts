import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Create Customer - Success Cases', () => {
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

  describe('POST /api/v1/customers', () => {
    describe('Given valid customer data', () => {
      describe('When creating a new customer', () => {
        it('Then the customer is created successfully with all expected fields', async () => {
          const customerData = CreateCustomerObjectMother.create();

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(201);

          expect(response.body).toMatchObject({
            success: true,
            statusCode: 201,
            data: {
              names: customerData.names,
              lastName: customerData.lastName,
              email: customerData.email,
              phoneNumber: customerData.phoneNumber,
            },
            error: null,
          });

          expect(response.body.data.id).toBeDefined();
          expect(response.body.data.createdAt).toBeDefined();
          expect(response.body.data.updatedAt).toBeDefined();
          expect(response.body.data.archivedAt).toBeNull();
          expect(response.body.timestamp).toBeDefined();
          expect(response.body.path).toBe('/api/v1/customers');
          expect(response.body.method).toBe('POST');
        });
      });

      describe('When creating a customer with a single name', () => {
        it('Then the customer is created with exactly one name', async () => {
          const customerData = CreateCustomerObjectMother.createWithSingleName();

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(201);

          expect(response.body.success).toBe(true);
          expect(response.body.data.names).toHaveLength(1);
          expect(response.body.data.names[0]).toBe(customerData.names[0]);
        });
      });

      describe('When creating a customer with multiple names', () => {
        it('Then the customer is created with all names preserved', async () => {
          const customerData = CreateCustomerObjectMother.createWithMultipleNames(3);

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(201);

          expect(response.body.success).toBe(true);
          expect(response.body.data.names).toHaveLength(3);
          expect(response.body.data.names).toEqual(customerData.names);
        });
      });
    });

    describe('Given customer data with uppercase email', () => {
      describe('When creating the customer', () => {
        it('Then the email is automatically normalized to lowercase', async () => {
          const customerData = CreateCustomerObjectMother.create({
            email: 'TEST@EXAMPLE.COM',
          });

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(201);

          expect(response.body.success).toBe(true);
          expect(response.body.data.email).toBe('test@example.com');
        });
      });
    });

    describe('Given customer data with Spanish phone number', () => {
      describe('When creating the customer', () => {
        it('Then the phone number is stored correctly', async () => {
          const customerData = CreateCustomerObjectMother.create({
            phoneNumber: '+34 612 345 678',
          });

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(201);

          expect(response.body.success).toBe(true);
          expect(response.body.data.phoneNumber).toBe(customerData.phoneNumber);
        });
      });
    });

    describe('Given multiple customer datasets', () => {
      describe('When creating each customer', () => {
        it('Then all customers are created and can be retrieved', async () => {
          const customers = CreateCustomerObjectMother.createBatch(3);

          for (const customerData of customers) {
            const response = await request(httpServer)
              .post('/api/v1/customers')
              .send(customerData)
              .expect(201);

            expect(response.body.success).toBe(true);
            expect(response.body.data.id).toBeDefined();
            expect(response.body.data.email).toBe(customerData.email);
          }

          const listResponse = await request(httpServer).get('/api/v1/customers').expect(200);

          expect(listResponse.body.data.items).toHaveLength(3);
        });
      });
    });

    describe('Given a created customer', () => {
      describe('When retrieving the customer by ID', () => {
        it('Then the retrieved customer matches the created one', async () => {
          const customerData = CreateCustomerObjectMother.create();

          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(201);

          const createdId = createResponse.body.data.id;

          const getResponse = await request(httpServer)
            .get(`/api/v1/customers/${createdId}`)
            .expect(200);

          expect(getResponse.body.success).toBe(true);
          expect(getResponse.body.data.id).toBe(createResponse.body.data.id);
          expect(getResponse.body.data.names).toEqual(createResponse.body.data.names);
          expect(getResponse.body.data.lastName).toBe(createResponse.body.data.lastName);
          expect(getResponse.body.data.email).toBe(createResponse.body.data.email);
          expect(getResponse.body.data.phoneNumber).toBe(createResponse.body.data.phoneNumber);
        });
      });

      describe('When retrieving the customer by email', () => {
        it('Then the correct customer is retrieved', async () => {
          const customerData = CreateCustomerObjectMother.create();
          await request(httpServer).post('/api/v1/customers').send(customerData).expect(201);

          const getResponse = await request(httpServer)
            .get('/api/v1/customers/by-email')
            .query({ email: customerData.email })
            .expect(200);

          expect(getResponse.body.success).toBe(true);
          expect(getResponse.body.data.email).toBe(customerData.email);
        });
      });
    });
  });
});
