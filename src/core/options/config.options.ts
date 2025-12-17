/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { ConfigModuleOptions } from '@nestjs/config';

import { databasesLoader } from '@core/loaders/database.loader';
import { configSchema } from '@core/schemas/config.schema';

export const mainConfigOptions: ConfigModuleOptions = {
  cache: true,
  isGlobal: true,
  load: [databasesLoader.postgres],
  validationSchema: configSchema,
  validationOptions: {
    allowUnknown: true,
    abortEarly: true,
  },
  envFilePath: ['.env.local', '.env.test'],
};
