import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] List All Customers - Include Archived', () => {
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

  describe('GET /api/v1/customers?includeArchived=true', () => {
    describe('Given only archived customers exist', () => {
      describe('When listing all customers with includeArchived=true', () => {
        it('Then returns all archived customers', async () => {
          const customer1Data = CreateCustomerObjectMother.create();
          const createResponse1 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer1Data)
            .expect(HttpStatus.CREATED);

          const customer2Data = CreateCustomerObjectMother.create();
          const createResponse2 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer2Data)
            .expect(HttpStatus.CREATED);

          await request(httpServer)
            .patch(`/api/v1/customers/${createResponse1.body.data.id}/archive`)
            .expect(HttpStatus.OK);

          await request(httpServer)
            .patch(`/api/v1/customers/${createResponse2.body.data.id}/archive`)
            .expect(HttpStatus.OK);

          const response = await request(httpServer)
            .get('/api/v1/customers?includeArchived=true')
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.statusCode).toBe(200);
          expect(response.body.data.items).toHaveLength(2);
          expect(response.body.data.total).toBe(2);

          response.body.data.items.forEach((customer: { archivedAt: unknown }) => {
            expect(customer.archivedAt).not.toBeNull();
            expect(customer.archivedAt).toBeDefined();
          });
        });
      });

      describe('When listing all customers without includeArchived parameter', () => {
        it('Then returns an empty list', async () => {
          const customer1Data = CreateCustomerObjectMother.create();
          const createResponse1 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer1Data)
            .expect(HttpStatus.CREATED);

          await request(httpServer)
            .patch(`/api/v1/customers/${createResponse1.body.data.id}/archive`)
            .expect(HttpStatus.OK);

          const response = await request(httpServer).get('/api/v1/customers').expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.items).toHaveLength(0);
          expect(response.body.data.total).toBe(0);
        });
      });

      describe('When listing all customers with includeArchived=false', () => {
        it('Then returns an empty list', async () => {
          const customer1Data = CreateCustomerObjectMother.create();
          const createResponse1 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer1Data)
            .expect(HttpStatus.CREATED);

          await request(httpServer)
            .patch(`/api/v1/customers/${createResponse1.body.data.id}/archive`)
            .expect(HttpStatus.OK);

          const response = await request(httpServer)
            .get('/api/v1/customers?includeArchived=false')
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.items).toHaveLength(0);
          expect(response.body.data.total).toBe(0);
        });
      });
    });

    describe('Given both active and archived customers exist', () => {
      describe('When listing all customers with includeArchived=true', () => {
        it('Then returns both active and archived customers', async () => {
          const activeCustomerData = CreateCustomerObjectMother.create();
          const activeResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(activeCustomerData)
            .expect(HttpStatus.CREATED);

          const archivedCustomerData = CreateCustomerObjectMother.create();
          const archivedResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(archivedCustomerData)
            .expect(HttpStatus.CREATED);

          await request(httpServer)
            .patch(`/api/v1/customers/${archivedResponse.body.data.id}/archive`)
            .expect(HttpStatus.OK);

          const response = await request(httpServer)
            .get('/api/v1/customers?includeArchived=true')
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.items).toHaveLength(2);
          expect(response.body.data.total).toBe(2);

          const activeCustomer = response.body.data.items.find(
            (c: { id: string }) => c.id === activeResponse.body.data.id,
          );
          const archivedCustomer = response.body.data.items.find(
            (c: { id: string }) => c.id === archivedResponse.body.data.id,
          );

          expect(activeCustomer.archivedAt).toBeNull();
          expect(archivedCustomer.archivedAt).not.toBeNull();
        });
      });

      describe('When listing all customers without includeArchived parameter', () => {
        it('Then returns only active customers', async () => {
          const activeCustomerData = CreateCustomerObjectMother.create();
          const activeResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(activeCustomerData)
            .expect(HttpStatus.CREATED);

          const archivedCustomerData = CreateCustomerObjectMother.create();
          const archivedResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(archivedCustomerData)
            .expect(HttpStatus.CREATED);

          await request(httpServer)
            .patch(`/api/v1/customers/${archivedResponse.body.data.id}/archive`)
            .expect(HttpStatus.OK);

          const response = await request(httpServer).get('/api/v1/customers').expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.items).toHaveLength(1);
          expect(response.body.data.total).toBe(1);
          expect(response.body.data.items[0].id).toBe(activeResponse.body.data.id);
          expect(response.body.data.items[0].archivedAt).toBeNull();
        });
      });

      describe('When listing all customers with includeArchived=false', () => {
        it('Then returns only active customers', async () => {
          const activeCustomerData = CreateCustomerObjectMother.create();
          const activeResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(activeCustomerData)
            .expect(HttpStatus.CREATED);

          const archivedCustomerData = CreateCustomerObjectMother.create();
          const archivedResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(archivedCustomerData)
            .expect(HttpStatus.CREATED);

          await request(httpServer)
            .patch(`/api/v1/customers/${archivedResponse.body.data.id}/archive`)
            .expect(HttpStatus.OK);

          const response = await request(httpServer)
            .get('/api/v1/customers?includeArchived=false')
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.items).toHaveLength(1);
          expect(response.body.data.total).toBe(1);
          expect(response.body.data.items[0].id).toBe(activeResponse.body.data.id);
          expect(response.body.data.items[0].archivedAt).toBeNull();
        });
      });
    });

    describe('Given only active customers exist', () => {
      describe('When listing all customers with includeArchived=true', () => {
        it('Then returns all active customers', async () => {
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

          const response = await request(httpServer)
            .get('/api/v1/customers?includeArchived=true')
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.items).toHaveLength(2);
          expect(response.body.data.total).toBe(2);

          response.body.data.items.forEach((customer: { archivedAt: unknown }) => {
            expect(customer.archivedAt).toBeNull();
          });
        });
      });

      describe('When listing all customers with includeArchived=false', () => {
        it('Then returns all active customers', async () => {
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

          const response = await request(httpServer)
            .get('/api/v1/customers?includeArchived=false')
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.items).toHaveLength(2);
          expect(response.body.data.total).toBe(2);

          response.body.data.items.forEach((customer: { archivedAt: unknown }) => {
            expect(customer.archivedAt).toBeNull();
          });
        });
      });
    });
  });
});
