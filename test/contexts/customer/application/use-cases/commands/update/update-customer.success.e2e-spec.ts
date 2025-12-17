import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';

describe('[E2E] Update Customer - Success Cases', () => {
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

  describe('PATCH /api/v1/customers/:id', () => {
    describe('Given an existing customer', () => {
      describe('When updating all customer fields', () => {
        it('Then the customer is updated successfully with all new values', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;

          const updatedData = CreateCustomerObjectMother.create();
          const updateResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send(updatedData)
            .expect(200);

          expect(updateResponse.body).toMatchObject({
            success: true,
            statusCode: 200,
            data: {
              id: customerId,
              names: updatedData.names,
              lastName: updatedData.lastName,
              email: updatedData.email.toLowerCase(),
              phoneNumber: updatedData.phoneNumber,
            },
            error: null,
          });
        });
      });

      describe('When updating only the names', () => {
        it('Then only names are updated and other fields remain unchanged', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;
          const newNames = ['NewFirstName', 'NewSecondName'];

          const updateResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ names: newNames })
            .expect(200);

          expect(updateResponse.body.data).toMatchObject({
            id: customerId,
            names: newNames,
            lastName: originalData.lastName,
            email: originalData.email.toLowerCase(),
            phoneNumber: originalData.phoneNumber,
          });
        });
      });

      describe('When updating only the lastName', () => {
        it('Then only lastName is updated and other fields remain unchanged', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;
          const newLastName = 'NewLastName';

          const updateResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ lastName: newLastName })
            .expect(200);

          expect(updateResponse.body.data).toMatchObject({
            id: customerId,
            names: originalData.names,
            lastName: newLastName,
            email: originalData.email.toLowerCase(),
            phoneNumber: originalData.phoneNumber,
          });
        });
      });

      describe('When updating only the email', () => {
        it('Then only email is updated and normalized to lowercase', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;
          const newEmail = 'NEWEMAIL@EXAMPLE.COM';

          const updateResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ email: newEmail })
            .expect(200);

          expect(updateResponse.body.data).toMatchObject({
            id: customerId,
            names: originalData.names,
            lastName: originalData.lastName,
            email: newEmail.toLowerCase(),
            phoneNumber: originalData.phoneNumber,
          });
        });
      });

      describe('When updating only the phoneNumber', () => {
        it('Then only phoneNumber is updated and other fields remain unchanged', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;
          const newPhoneNumber = '+34 655 123 456';

          const updateResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send({ phoneNumber: newPhoneNumber })
            .expect(200);

          expect(updateResponse.body.data).toMatchObject({
            id: customerId,
            names: originalData.names,
            lastName: originalData.lastName,
            email: originalData.email.toLowerCase(),
            phoneNumber: newPhoneNumber,
          });
        });
      });

      describe('When updating multiple fields but not all', () => {
        it('Then specified fields are updated and others remain unchanged', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;
          const partialUpdate = {
            names: ['UpdatedName'],
            email: 'updated@example.com',
          };

          const updateResponse = await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send(partialUpdate)
            .expect(200);

          expect(updateResponse.body.data).toMatchObject({
            id: customerId,
            names: partialUpdate.names,
            lastName: originalData.lastName,
            email: partialUpdate.email,
            phoneNumber: originalData.phoneNumber,
          });
        });
      });

      describe('When retrieving the updated customer', () => {
        it('Then the retrieved customer reflects all updates', async () => {
          const originalData = CreateCustomerObjectMother.create();
          const createResponse = await request(httpServer)
            .post('/api/v1/customers')
            .send(originalData)
            .expect(201);

          const customerId = createResponse.body.data.id;
          const updatedData = CreateCustomerObjectMother.create();

          await request(httpServer)
            .patch(`/api/v1/customers/${customerId}`)
            .send(updatedData)
            .expect(200);

          const getResponse = await request(httpServer)
            .get(`/api/v1/customers/${customerId}`)
            .expect(200);

          expect(getResponse.body.data).toMatchObject({
            id: customerId,
            names: updatedData.names,
            lastName: updatedData.lastName,
            email: updatedData.email.toLowerCase(),
            phoneNumber: updatedData.phoneNumber,
          });
        });
      });
    });
  });
});
