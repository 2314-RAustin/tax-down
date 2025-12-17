import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAvailableCreditToCustomerTable1765969000000 implements MigrationInterface {
  name = 'AddAvailableCreditToCustomerTable1765969000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "customers" ADD "available_credit" numeric(15,2) NOT NULL DEFAULT \'0\'',
    );
    await queryRunner.query(
      'COMMENT ON COLUMN "customers"."available_credit" IS \'Available credit for the customer\'',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "customers" DROP COLUMN "available_credit"');
  }
}
