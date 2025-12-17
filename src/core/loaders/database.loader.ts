import { registerAs } from '@nestjs/config';

import { configLoader } from '@core/loaders/config.loader';

export const databasesLoader = {
  postgres: registerAs('postgres', () => {
    const config = configLoader();
    return {
      type: config.postgres.type,
      host: config.postgres.host,
      port: config.postgres.port,
      username: config.postgres.username,
      password: config.postgres.password,
      name: config.postgres.name,
      synchronize: config.postgres.synchronize,
      autoLoadEntities: config.postgres.autoLoadEntities,
      runMigrations: config.postgres.runMigrations,
      logging: config.postgres.logging,
      migrationsTableName: config.postgres.migrationsTableName,
      tls: config.postgres.tls,
    };
  }),
};
