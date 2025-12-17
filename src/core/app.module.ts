import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CustomerModule } from '@customer/infrastructure/framework/customer.module';
import { mainConfigOptions } from '@core/options/config.options';
import { TypeOrmModule, TypeOrmModuleAsyncOptions } from '@nestjs/typeorm';
import { databasesLoader } from '@core/loaders/database.loader';
import { PostgresType } from '@core/loaders/postgres.type';

@Module({
  imports: [
    CustomerModule,
    ConfigModule.forRoot(mainConfigOptions),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(databasesLoader.postgres)],
      inject: [ConfigService],
      useFactory: (configService: ConfigService): TypeOrmModuleAsyncOptions => {
        const db = configService.get<PostgresType>('postgres');

        if (!db) {
          throw new Error('Postgres configuration not found');
        }

        return {
          type: db.type,
          host: db.host,
          port: db.port,
          username: db.username,
          password: db.password,
          database: db.name,
          entities: [__dirname + '/**/*.typeorm-entity{.ts,.js}'],
          migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
          migrationsTableName: db.migrationsTableName,
          migrationsRun: db.runMigrations,
          synchronize: db.synchronize,
          autoLoadEntities: db.autoLoadEntities,
          logging: db.logging,
          legacySpatialSupport: db.legacySpatialSupport,
          ssl: db.tls,
        } as TypeOrmModuleAsyncOptions;
      },
    }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
