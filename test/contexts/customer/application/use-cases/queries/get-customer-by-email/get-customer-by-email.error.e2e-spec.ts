import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { TestApplicationFactory } from '../../../../../../support/test-application.factory';
import type { Server } from 'node:http';

describe('[E2E] Get Customer By Email - Error Cases', () => {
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

  describe('GET /api/v1/customers/by-email?email=:email - Error scenarios', () => {
    describe('Given a non-existent email', () => {
      describe('When attempting to retrieve customer by email', () => {
        it('Then returns 404 not found', async () => {
          const response = await request(httpServer)
            .get('/api/v1/customers/by-email')
            .query({ email: 'nonexistent@example.com' })
            .expect(HttpStatus.NOT_FOUND);

          expect(response.body.success).toBe(false);
          expect(response.body.statusCode).toBe(HttpStatus.NOT_FOUND);
        });
      });
    });

    describe('Given no email query parameter', () => {
      describe('When attempting to retrieve customer', () => {
        it('Then returns 404 error', async () => {
          const response = await request(httpServer)
            .get('/api/v1/customers/by-email')
            .expect(HttpStatus.NOT_FOUND);

          expect(response.body.success).toBe(false);
          expect(response.body.statusCode).toBe(HttpStatus.NOT_FOUND);
        });
      });
    });

    describe('Given an empty email query parameter', () => {
      describe('When attempting to retrieve customer', () => {
        it('Then returns 404 error', async () => {
          const response = await request(httpServer)
            .get('/api/v1/customers/by-email')
            .query({ email: '' })
            .expect(HttpStatus.NOT_FOUND);

          expect(response.body.success).toBe(false);
          expect(response.body.statusCode).toBe(HttpStatus.NOT_FOUND);
        });
      });
    });
  });
});
