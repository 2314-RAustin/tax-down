import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '@core/app.module';
import {
  AllExceptionsFilter,
  TransformInterceptor,
  TimeoutInterceptor,
  ValidationPipeGeneral,
} from '@core/globals';
import { DataSource } from 'typeorm';

export class TestApplicationFactory {
  private app: INestApplication;
  private dataSource: DataSource;

  static async create(): Promise<TestApplicationFactory> {
    const factory = new TestApplicationFactory();
    await factory.initialize();
    return factory;
  }

  private async initialize(): Promise<void> {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    this.app = moduleFixture.createNestApplication();

    this.app.enableCors({
      origin: '*',
      credentials: true,
    });

    this.app.setGlobalPrefix('api/v1');

    this.app.useGlobalFilters(new AllExceptionsFilter());

    this.app.useGlobalInterceptors(new TimeoutInterceptor(30000), new TransformInterceptor());

    this.app.useGlobalPipes(new ValidationPipeGeneral());

    this.dataSource = moduleFixture.get<DataSource>(DataSource);

    await this.app.init();
  }

  getApp(): INestApplication {
    return this.app;
  }

  getDataSource(): DataSource {
    return this.dataSource;
  }

  async cleanDatabase(): Promise<void> {
    const entities = this.dataSource.entityMetadatas;

    for (const entity of entities) {
      const repository = this.dataSource.getRepository(entity.name);
      await repository.query(`TRUNCATE TABLE "${entity.tableName}" RESTART IDENTITY CASCADE`);
    }
  }

  async close(): Promise<void> {
    await this.app.close();
  }
}
