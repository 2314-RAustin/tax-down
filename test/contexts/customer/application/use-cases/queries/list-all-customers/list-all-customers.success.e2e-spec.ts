import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] List All Customers - Success Cases', () => {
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

  describe('GET /api/v1/customers', () => {
    describe('Given no customers exist', () => {
      describe('When listing all customers', () => {
        it('Then returns an empty list with zero total', async () => {
          const response = await request(httpServer).get('/api/v1/customers').expect(HttpStatus.OK);

          expect(response.body).toMatchObject({
            success: true,
            statusCode: 200,
            data: {
              items: [],
              total: 0,
            },
            error: null,
          });

          expect(response.body.timestamp).toBeDefined();
          expect(response.body.path).toBe('/api/v1/customers');
          expect(response.body.method).toBe('GET');
        });
      });
    });

    describe('Given a single active customer exists', () => {
      describe('When listing all customers', () => {
        it('Then returns a list with one customer', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const response = await request(httpServer).get('/api/v1/customers').expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.items).toHaveLength(1);
          expect(response.body.data.total).toBe(1);
          expect(response.body.data.items[0]).toMatchObject({
            id: createResponse.body.data.id,
            names: customerData.names,
            lastName: customerData.lastName,
            email: customerData.email,
            phoneNumber: customerData.phoneNumber,
          });
          expect(response.body.data.items[0].createdAt).toBeDefined();
          expect(response.body.data.items[0].updatedAt).toBeDefined();
        });
      });
    });

    describe('Given multiple active customers exist', () => {
      describe('When listing all customers', () => {
        it('Then returns all active customers in the list', async () => {
          const customer1Data = CreateCustomerObjectMother.create();
          await request(httpServer)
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

          const response = await request(httpServer).get('/api/v1/customers').expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.items).toHaveLength(3);
          expect(response.body.data.total).toBe(3);

          const emails = response.body.data.items.map((c: { email: string }) => c.email);
          expect(emails).toContain(customer1Data.email);
          expect(emails).toContain(customer2Data.email);
          expect(emails).toContain(customer3Data.email);
        });
      });
    });

    describe('Given both active and archived customers exist', () => {
      describe('When listing all customers', () => {
        it('Then returns only active customers excluding archived ones', async () => {
          const activeCustomerData = CreateCustomerObjectMother.create();
          await request(httpServer)
            .post('/api/v1/customers')
            .send(activeCustomerData)
            .expect(HttpStatus.CREATED);

          const archivedCustomerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(archivedCustomerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;
          await request(httpServer).patch(`/api/v1/customers/${id}/archive`).expect(HttpStatus.OK);

          const response = await request(httpServer).get('/api/v1/customers').expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.items).toHaveLength(1);
          expect(response.body.data.total).toBe(1);

          const activeCustomer = response.body.data.items[0];
          expect(activeCustomer.email).toBe(activeCustomerData.email);
          expect(activeCustomer.archivedAt).toBeNull();
        });
      });
    });
  });
});
