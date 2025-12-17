import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';
import { CustomerEntityTypeORM } from '@customer/infrastructure/persistence/typeorm/entities/customer.typeorm-entity';

// Load environment variables
config({ path: ['.env.local', '.env.test', '.env'] });

console.log('-----------------------------------');
console.log('Database Host:', process.env.DB_POSTGRES_HOST);
console.log('Database Port:', process.env.DB_POSTGRES_PORT);
console.log('Database Name:', process.env.DB_POSTGRES_NAME);
console.log('Database User:', process.env.DB_POSTGRES_USER);
console.log('Database SSL:', process.env.DB_POSTGRES_SSL);
console.log('Database Logging:', process.env.DB_POSTGRES_LOGGING);
console.log('Migrations Table Name:', process.env.DB_POSTGRES_MIGRATIONS_TABLE_NAME);
console.log('Database Type:', process.env.DB_POSTGRES_TYPE);
console.log('Database Synchronize:', process.env.DB_POSTGRES_SYNC);
console.log('Database Auto Load Entities:', process.env.DB_POSTGRES_AUTO_LOAD);
console.log('Run Migrations:', process.env.DB_POSTGRES_RUN_MIGRATIONS);
console.log('-----------------------------------');

const dataSourceOptions: DataSourceOptions = {
  type: process.env.DB_POSTGRES_TYPE as 'postgres',
  host: process.env.DB_POSTGRES_HOST || 'localhost',
  port: Number.parseInt(process.env.DB_POSTGRES_PORT || '5432', 10),
  username: process.env.DB_POSTGRES_USER || 'postgres',
  password: process.env.DB_POSTGRES_PASS || 'postgres',
  database: process.env.DB_POSTGRES_NAME || 'taxdown',
  entities: [CustomerEntityTypeORM],
  migrations: ['src/core/database/migrations/*.ts'],
  migrationsTableName: process.env.DB_POSTGRES_MIGRATIONS_TABLE_NAME || 'migrations',
  synchronize: false,
  logging: process.env.DB_POSTGRES_LOGGING === 'true',
  ssl: process.env.DB_POSTGRES_SSL === 'true' ? { rejectUnauthorized: false } : false,
};

export const AppDataSource = new DataSource(dataSourceOptions);
