import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Get Customer By Email - Include Archived', () => {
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

  describe('GET /api/v1/customers/by-email?email=test@example.com&includeArchived=true', () => {
    describe('Given an archived customer exists', () => {
      describe('When retrieving the customer by email with includeArchived=true', () => {
        it('Then returns the archived customer', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          await request(httpServer).patch(`/api/v1/customers/${id}/archive`).expect(HttpStatus.OK);

          const response = await request(httpServer)
            .get(`/api/v1/customers/by-email?email=${customerData.email}&includeArchived=true`)
            .expect(HttpStatus.OK);

          expect(response.body).toMatchObject({
            success: true,
            statusCode: 200,
            data: {
              id,
              names: customerData.names,
              lastName: customerData.lastName,
              email: customerData.email,
              phoneNumber: customerData.phoneNumber,
            },
            error: null,
          });

          expect(response.body.data.archivedAt).not.toBeNull();
          expect(response.body.data.archivedAt).toBeDefined();
        });
      });

      describe('When retrieving the customer by email without includeArchived parameter', () => {
        it('Then returns 404 not found (archived customers excluded by default)', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          await request(httpServer).patch(`/api/v1/customers/${id}/archive`).expect(HttpStatus.OK);

          const response = await request(httpServer)
            .get(`/api/v1/customers/by-email?email=${customerData.email}`)
            .expect(HttpStatus.NOT_FOUND);

          expect(response.body.success).toBe(false);
          expect(response.body.statusCode).toBe(404);
          expect(response.body.error.message).toBe(
            `Customer with email ${customerData.email} not found`,
          );
        });
      });

      describe('When retrieving the customer by email with includeArchived=false', () => {
        it('Then returns 404 not found', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          await request(httpServer).patch(`/api/v1/customers/${id}/archive`).expect(HttpStatus.OK);

          const response = await request(httpServer)
            .get(`/api/v1/customers/by-email?email=${customerData.email}&includeArchived=false`)
            .expect(HttpStatus.NOT_FOUND);

          expect(response.body.success).toBe(false);
          expect(response.body.statusCode).toBe(404);
          expect(response.body.error.message).toBe(
            `Customer with email ${customerData.email} not found`,
          );
        });
      });
    });

    describe('Given both active and archived customers exist', () => {
      describe('When retrieving an active customer by email with includeArchived=true', () => {
        it('Then returns the active customer', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          const response = await request(httpServer)
            .get(`/api/v1/customers/by-email?email=${customerData.email}&includeArchived=true`)
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.id).toBe(id);
          expect(response.body.data.archivedAt).toBeNull();
        });
      });

      describe('When retrieving an active customer by email with includeArchived=false', () => {
        it('Then returns the active customer', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          const response = await request(httpServer)
            .get(`/api/v1/customers/by-email?email=${customerData.email}&includeArchived=false`)
            .expect(HttpStatus.OK);

          expect(response.body.success).toBe(true);
          expect(response.body.data.id).toBe(id);
          expect(response.body.data.archivedAt).toBeNull();
        });
      });
    });
  });
});
