import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import { CreateCustomerObjectMother } from '../../../../infrastructure/object-mothers';
import type { Server } from 'node:http';
import type { ICreateCustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

describe('[E2E] Create Customer - Error Cases', () => {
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

  describe('POST /api/v1/customers - Validation Errors', () => {
    describe('Given customer data with invalid email format', () => {
      describe('When attempting to create the customer', () => {
        it('Then validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.createWithInvalidEmail();

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(400);

          expect(response.body).toMatchObject({
            success: false,
            statusCode: 400,
            data: null,
          });
          expect(response.body.error).toBeDefined();
          expect(response.body.error.name).toBe('BadRequestException');
          expect(response.body.error.message).toContain('Validation failed');
        });
      });
    });

    describe('Given customer data with empty names array', () => {
      describe('When attempting to create the customer', () => {
        it('Then validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.createWithEmptyNames();

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.statusCode).toBe(400);
          expect(response.body.data).toBeNull();
          expect(response.body.error.name).toBe('BadRequestException');
        });
      });
    });

    describe('Given customer data without names field', () => {
      describe('When attempting to create the customer', () => {
        it('Then validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create();
          delete (customerData as Partial<ICreateCustomerPrimitiveSchema>).names;

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.message).toContain('Validation failed');
        });
      });
    });

    describe('Given customer data without lastName field', () => {
      describe('When attempting to create the customer', () => {
        it('Then validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create();
          delete (customerData as Partial<ICreateCustomerPrimitiveSchema>).lastName;

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.message).toContain('Validation failed');
        });
      });
    });

    describe('Given customer data without email field', () => {
      describe('When attempting to create the customer', () => {
        it('Then validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create();
          delete (customerData as Partial<ICreateCustomerPrimitiveSchema>).email;

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.message).toContain('Validation failed');
        });
      });
    });

    describe('Given customer data without phoneNumber field', () => {
      describe('When attempting to create the customer', () => {
        it('Then validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create();
          delete (customerData as Partial<ICreateCustomerPrimitiveSchema>).phoneNumber;

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.message).toContain('Validation failed');
        });
      });
    });

    describe('Given customer data with empty strings in names array', () => {
      describe('When attempting to create the customer', () => {
        it('Then validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create({
            names: ['John', '', 'Doe'],
          });

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(400);

          expect(response.body.success).toBe(false);
        });
      });
    });

    describe('Given customer data with empty lastName', () => {
      describe('When attempting to create the customer', () => {
        it('Then validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create({
            lastName: '',
          });

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(400);

          expect(response.body.success).toBe(false);
        });
      });
    });

    describe('Given customer data with additional unexpected fields', () => {
      describe('When attempting to create the customer', () => {
        it('Then validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create();
          const dataWithExtra = {
            ...customerData,
            extraField: 'should not be allowed',
            anotherExtra: 123,
          };

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(dataWithExtra)
            .expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.message).toContain('Validation failed');
        });
      });
    });

    describe('Given customer data with invalid phone number format', () => {
      describe('When attempting to create the customer', () => {
        it('Then validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.createWithInvalidPhoneNumber();

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(400);

          expect(response.body.success).toBe(false);
        });
      });
    });
  });

  describe('POST /api/v1/customers - Business Logic Errors', () => {
    describe('Given a customer already exists with a specific email', () => {
      describe('When attempting to create another customer with the same email', () => {
        it('Then business conflict error is returned', async () => {
          const uniqueEmail = 'unique.test@example.com';
          const customerData = CreateCustomerObjectMother.create({
            email: uniqueEmail,
          });
          await request(httpServer).post('/api/v1/customers').send(customerData).expect(201);

          const duplicateData = CreateCustomerObjectMother.create({
            email: uniqueEmail.toUpperCase(),
          });

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(duplicateData)
            .expect(409);

          expect(response.body).toMatchObject({
            success: false,
            statusCode: 409,
            data: null,
          });
          expect(response.body.error.name).toBe('BusinessConflict');
        });
      });
    });
  });

  describe('POST /api/v1/customers - Type Errors', () => {
    describe('Given customer data with names as a string instead of array', () => {
      describe('When attempting to create the customer', () => {
        it('Then type validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create();
          (customerData as Record<string, unknown>).names = 'Not an array';

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(400);

          expect(response.body.success).toBe(false);
        });
      });
    });

    describe('Given customer data with null value for required field', () => {
      describe('When attempting to create the customer', () => {
        it('Then validation error is returned', async () => {
          const customerData = CreateCustomerObjectMother.create();
          (customerData as Record<string, unknown>).lastName = null;

          const response = await request(httpServer)
            .post('/api/v1/customers')
            .send(customerData)
            .expect(400);

          expect(response.body.success).toBe(false);
        });
      });
    });

    describe('Given no customer data provided', () => {
      describe('When attempting to create a customer with empty payload', () => {
        it('Then validation error is returned for all missing required fields', async () => {
          const response = await request(httpServer).post('/api/v1/customers').send({}).expect(400);

          expect(response.body.success).toBe(false);
          expect(response.body.error.message).toContain('Validation failed');
        });
      });
    });
  });
});
