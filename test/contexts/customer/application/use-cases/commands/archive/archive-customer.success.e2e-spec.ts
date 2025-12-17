import { HttpStatus, INestApplication } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Archive Customer - Success Cases', () => {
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

  describe('PATCH /api/v1/customers/:id/archive - Archive Customer', () => {
    describe('Given an existing active customer', () => {
      describe('When archiving the customer', () => {
        it('Then customer is archived successfully', async () => {
          const customerData = CreateCustomerObjectMother.create();

          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const customerId = createResponse.body.data.id;

          const archiveResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/archive`)
            .expect(HttpStatus.OK);

          expect(archiveResponse.body).toMatchObject({
            success: true,
            statusCode: HttpStatus.OK,
            data: {
              id: customerId,
              names: customerData.names,
              lastName: customerData.lastName,
              email: customerData.email.toLowerCase(),
              phoneNumber: customerData.phoneNumber,
              archivedAt: expect.any(String),
              updatedAt: expect.any(String),
            },
          });

          expect(archiveResponse.body.data.archivedAt).not.toBeNull();
        });
      });

      describe('When archiving and then retrieving the customer', () => {
        it('Then customer is returned with archivedAt date', async () => {
          const customerData = CreateCustomerObjectMother.create();

          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const customerId = createResponse.body.data.id;

          await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/archive`)
            .expect(HttpStatus.OK);

          const getResponse = await request(httpServer)
            .get(`/api/v1/customers/${customerId}?includeArchived=true`)
            .expect(HttpStatus.OK);

          expect(getResponse.body.data.archivedAt).not.toBeNull();
          expect(new Date(getResponse.body.data.archivedAt as string)).toBeInstanceOf(Date);
        });
      });
    });

    describe('Given multiple customers', () => {
      describe('When archiving one customer', () => {
        it('Then only that customer is archived', async () => {
          const customer1Data = CreateCustomerObjectMother.create();
          const customer2Data = CreateCustomerObjectMother.create();

          const createResponse1 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer1Data)
            .expect(HttpStatus.CREATED);

          const createResponse2 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer2Data)
            .expect(HttpStatus.CREATED);

          const customer1Id = createResponse1.body.data.id;
          const customer2Id = createResponse2.body.data.id;

          await request(httpServer)
            .patch(`/api/v1/customers/${customer1Id}/archive`)
            .expect(HttpStatus.OK);

          const getCustomer1 = await request(httpServer)
            .get(`/api/v1/customers/${customer1Id}?includeArchived=true`)
            .expect(HttpStatus.OK);

          const getCustomer2 = await request(httpServer)
            .get(`/api/v1/customers/${customer2Id}`)
            .expect(HttpStatus.OK);

          expect(getCustomer1.body.data.archivedAt).not.toBeNull();
          expect(getCustomer2.body.data.archivedAt).toBeNull();
        });
      });
    });

    describe('Given a newly created customer', () => {
      describe('When archiving immediately after creation', () => {
        it('Then archiving succeeds', async () => {
          const customerData = CreateCustomerObjectMother.create();

          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const customerId = createResponse.body.data.id;

          const archiveResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/archive`)
            .expect(HttpStatus.OK);

          expect(archiveResponse.body.data.archivedAt).toBeTruthy();
          const archivedDate = new Date(archiveResponse.body.data.archivedAt as string);
          const createdDate = new Date(createResponse.body.data.createdAt as string);

          expect(archivedDate.getTime()).toBeGreaterThanOrEqual(createdDate.getTime());
        });
      });
    });
  });
});
