import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Set Customer Available Credit', () => {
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

  describe('PATCH /api/v1/customers/:id/available-credit', () => {
    describe('Given a customer exists', () => {
      describe('When setting a valid positive credit amount', () => {
        it('Then returns the customer with updated available credit', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;
          const creditAmount = 1000.5;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${id}/available-credit`)
            .send({ availableCredit: creditAmount })
            .expect(HttpStatus.OK);

          expect(response.body.data).toMatchObject({
            id,
            names: customerData.names,
            lastName: customerData.lastName,
            email: customerData.email,
            availableCredit: creditAmount,
          });
        });
      });

      describe('When setting credit to zero', () => {
        it('Then returns the customer with zero available credit', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${id}/available-credit`)
            .send({ availableCredit: 0 })
            .expect(HttpStatus.OK);

          expect(response.body.data.availableCredit).toBe(0);
        });
      });

      describe('When setting a negative credit amount', () => {
        it('Then returns a 400 bad request error', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${id}/available-credit`)
            .send({ availableCredit: -50 })
            .expect(HttpStatus.BAD_REQUEST);

          expect(response.body.success).toBe(false);
          const details = response.body.error?.details;
          const errorsArray = details?.errors ?? [];
          const messages = errorsArray.flatMap((e: any) => e.errors || []);
          expect(messages.join(' ')).toContain('cannot be negative');
        });
      });

      describe('When updating an existing credit with a new valid amount', () => {
        it('Then returns the customer with new credit value', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          // Set initial credit
          await request(httpServer)
            .patch(`/api/v1/customers/${id}/available-credit`)
            .send({ availableCredit: 500 })
            .expect(HttpStatus.OK);

          // Update credit
          const newCredit = 1500.75;
          const response = await request(httpServer)
            .patch(`/api/v1/customers/${id}/available-credit`)
            .send({ availableCredit: newCredit })
            .expect(HttpStatus.OK);

          expect(response.body.data.availableCredit).toBe(newCredit);
        });
      });

      describe('When setting credit for a non-existent customer', () => {
        it('Then returns a 404 not found error', async () => {
          const fakeId = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${fakeId}/available-credit`)
            .send({ availableCredit: 1000 })
            .expect(HttpStatus.NOT_FOUND);

          expect(response.body.success).toBe(false);
        });
      });

      describe('When setting credit without required availableCredit field', () => {
        it('Then returns a 400 bad request error', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(HttpStatus.CREATED);

          const { id } = createResponse.body.data;

          const response = await request(httpServer)
            .patch(`/api/v1/customers/${id}/available-credit`)
            .send({})
            .expect(HttpStatus.BAD_REQUEST);

          expect(response.body.success).toBe(false);
        });
      });
    });
  });
});
