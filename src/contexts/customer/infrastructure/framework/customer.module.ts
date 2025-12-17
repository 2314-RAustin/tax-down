import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entity
import { CustomerEntityTypeORM } from '@customer/infrastructure/persistence/typeorm/entities/customer.typeorm-entity';

// Repository
import { CustomerRepositoryTypeOrm } from '@customer/infrastructure/persistence/typeorm/repositories/customer.typeorm-repository';
import { INJ_TOKEN_CUSTOMER_REPOSITORY } from '@customer/domain/contracts/customer-repository.contract';

// Controllers - Commands
import { CreateCustomerController } from '@customer/infrastructure/controllers/http/commands/create-customer/create-customer.controller';
import { UpdateCustomerController } from '@customer/infrastructure/controllers/http/commands/update-customer/update-customer.controller';
import { ArchiveCustomerController } from '@customer/infrastructure/controllers/http/commands/archive-customer/archive-customer.controller';
import { UnarchiveCustomerController } from '@customer/infrastructure/controllers/http/commands/unarchive-customer/unarchive-customer.controller';
import { DestroyCustomerController } from '@customer/infrastructure/controllers/http/commands/destroy-customer/destroy-customer.controller';
import { SetCustomerAvailableCreditController } from '@customer/infrastructure/controllers/http/commands/set-available-credit/set-customer-available-credit.controller';

// Controllers - Queries
import { GetCustomerByIdController } from '@customer/infrastructure/controllers/http/queries/get-customer-by-id/get-customer-by-id.controller';
import { GetCustomerByEmailController } from '@customer/infrastructure/controllers/http/queries/get-customer-by-email/get-customer-by-email.controller';
import { ListAllCustomersController } from '@customer/infrastructure/controllers/http/queries/list-all-customers/list-all-customers.controller';
import { ListCustomersByAvailableCreditController } from '@customer/infrastructure/controllers/http/queries/list-customers-by-available-credit/list-customers-by-available-credit.controller';

// Use Cases - Commands
import { CreateCustomerUseCase } from '@customer/application/use-cases/commands/create-customer/create-customer.use-case';
import { UpdateCustomerUseCase } from '@customer/application/use-cases/commands/update-customer/update-customer.use-case';
import { ArchiveCustomerUseCase } from '@customer/application/use-cases/commands/archive-customer/archive-customer.use-case';
import { UnarchiveCustomerUseCase } from '@customer/application/use-cases/commands/unarchive-customer/unarchive-customer.use-case';
import { DestroyCustomerUseCase } from '@customer/application/use-cases/commands/destroy-customer/destroy-customer.use-case';
import { SetCustomerAvailableCreditUseCase } from '@customer/application/use-cases/commands/set-available-credit/set-customer-available-credit.use-case';

// Use Cases - Queries
import { GetCustomerByIdUseCase } from '@customer/application/use-cases/queries/get-customer-by-id/get-customer-by-id.use-case';
import { GetCustomerByEmailUseCase } from '@customer/application/use-cases/queries/get-customer-by-email/get-customer-by-email.use-case';
import { ListAllCustomersUseCase } from '@customer/application/use-cases/queries/list-all-customers/list-all-customers.use-case';
import { ListCustomersByAvailableCreditUseCase } from '@customer/application/use-cases/queries/list-customers-by-available-credit/list-customers-by-available-credit.use-case';

// Event Handlers
import { CustomerCreatedEventHandler } from '@customer/infrastructure/event-handlers/customer-created.event-handler';
import { CustomerUpdatedEventHandler } from '@customer/infrastructure/event-handlers/customer-updated.event-handler';
import { CustomerArchivedEventHandler } from '@customer/infrastructure/event-handlers/customer-archived.event-handler';
import { CustomerUnarchivedEventHandler } from '@customer/infrastructure/event-handlers/customer-unarchived.event-handler';
import { CustomerDestroyedEventHandler } from '@customer/infrastructure/event-handlers/customer-destroyed.event-handler';

const commandHandlers = [
  CreateCustomerUseCase,
  UpdateCustomerUseCase,
  ArchiveCustomerUseCase,
  UnarchiveCustomerUseCase,
  DestroyCustomerUseCase,
  SetCustomerAvailableCreditUseCase,
];

const queryHandlers = [
  GetCustomerByIdUseCase,
  GetCustomerByEmailUseCase,
  ListAllCustomersUseCase,
  ListCustomersByAvailableCreditUseCase,
];

const eventHandlers = [
  CustomerCreatedEventHandler,
  CustomerUpdatedEventHandler,
  CustomerArchivedEventHandler,
  CustomerUnarchivedEventHandler,
  CustomerDestroyedEventHandler,
];

const controllers = [
  // Commands
  CreateCustomerController,
  UpdateCustomerController,
  ArchiveCustomerController,
  UnarchiveCustomerController,
  DestroyCustomerController,
  SetCustomerAvailableCreditController,
  // Queries (specific routes must come before parameterized routes)
  GetCustomerByEmailController,
  ListCustomersByAvailableCreditController,
  ListAllCustomersController,
  GetCustomerByIdController,
];

const repositories = [
  {
    provide: INJ_TOKEN_CUSTOMER_REPOSITORY,
    useClass: CustomerRepositoryTypeOrm,
  },
];

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([CustomerEntityTypeORM])],
  controllers: controllers,
  providers: [...commandHandlers, ...queryHandlers, ...eventHandlers, ...repositories],
  exports: [INJ_TOKEN_CUSTOMER_REPOSITORY],
})
export class CustomerModule {}
