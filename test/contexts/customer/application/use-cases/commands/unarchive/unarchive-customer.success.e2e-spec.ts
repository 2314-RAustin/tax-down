import { HttpStatus, INestApplication } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Unarchive Customer - Success Cases', () => {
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

  describe('PATCH /api/v1/customers/:id/unarchive - Unarchive Customer', () => {
    describe('Given an archived customer', () => {
      describe('When unarchiving the customer', () => {
        it('Then customer is unarchived successfully', async () => {
          const customerData = CreateCustomerObjectMother.create();

          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const customerId = createResponse.body.data.id;

          await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/archive`)
            .expect(HttpStatus.OK);

          const unarchiveResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/unarchive?includeArchived=true`)
            .expect(HttpStatus.OK);

          expect(unarchiveResponse.body).toMatchObject({
            success: true,
            statusCode: HttpStatus.OK,
            data: {
              id: customerId,
              names: customerData.names,
              lastName: customerData.lastName,
              email: customerData.email.toLowerCase(),
              phoneNumber: customerData.phoneNumber,
              archivedAt: null,
              updatedAt: expect.any(String),
            },
          });
        });
      });

      describe('When unarchiving and then retrieving the customer', () => {
        it('Then customer is returned with archivedAt null', async () => {
          const customerData = CreateCustomerObjectMother.create();

          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const customerId = createResponse.body.data.id;

          await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/archive`)
            .expect(HttpStatus.OK);

            await request(httpServer)
              .patch(`/api/v1/customers/${customerId}/unarchive?includeArchived=true`)
            .expect(HttpStatus.OK);

          const getResponse = await request(httpServer)
            .get(`/api/v1/customers/${customerId}`)
            .expect(HttpStatus.OK);

          expect(getResponse.body.data.archivedAt).toBeNull();
        });
      });
    });

    describe('Given multiple customers', () => {
      describe('When unarchiving one of two archived customers', () => {
        it('Then only that customer becomes active', async () => {
          const customer1 = CreateCustomerObjectMother.create();
          const customer2 = CreateCustomerObjectMother.create();

          const create1 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer1)
            .expect(HttpStatus.CREATED);
          const id1 = create1.body.data.id;

          const create2 = await request(httpServer)
            .post('/api/v1/customers')
            .send(customer2)
            .expect(HttpStatus.CREATED);
          const id2 = create2.body.data.id;

          await request(httpServer).patch(`/api/v1/customers/${id1}/archive`).expect(HttpStatus.OK);
          await request(httpServer).patch(`/api/v1/customers/${id2}/archive`).expect(HttpStatus.OK);

          await request(httpServer)
            .patch(`/api/v1/customers/${id1}/unarchive?includeArchived=true`)
            .expect(HttpStatus.OK);

          const get1 = await request(httpServer)
            .get(`/api/v1/customers/${id1}`)
            .expect(HttpStatus.OK);
          const get2 = await request(httpServer)
            .get(`/api/v1/customers/${id2}?includeArchived=true`)
            .expect(HttpStatus.OK);

          expect(get1.body.data.archivedAt).toBeNull();
          expect(get2.body.data.archivedAt).not.toBeNull();
        });
      });
    });

    describe('Given a customer archived immediately after creation', () => {
      describe('When unarchiving immediately after archiving', () => {
        it('Then unarchiving succeeds and archivedAt is null', async () => {
          const customerData = CreateCustomerObjectMother.create();

          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const customerId = createResponse.body.data.id;

          await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/archive`)
            .expect(HttpStatus.OK);

          const unarchiveResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}/unarchive?includeArchived=true`)
            .expect(HttpStatus.OK);

          expect(unarchiveResponse.body.data.archivedAt).toBeNull();
          expect(new Date(unarchiveResponse.body.data.updatedAt as string)).toBeInstanceOf(Date);
        });
      });
    });
  });
});
