import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    // -----------------------------------------------------------------------
    // users
    // -----------------------------------------------------------------------
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id"            UUID NOT NULL DEFAULT gen_random_uuid(),
        "email"         VARCHAR NOT NULL,
        "password_hash" VARCHAR NOT NULL,
        "created_at"    TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      )
    `);

    // -----------------------------------------------------------------------
    // cards
    // -----------------------------------------------------------------------
    await queryRunner.query(`
      CREATE TABLE "cards" (
        "id"             UUID NOT NULL DEFAULT gen_random_uuid(),
        "user_id"        UUID NOT NULL,
        "token"          UUID NOT NULL,
        "pan_encrypted"  VARCHAR NOT NULL,
        "pan_iv"         VARCHAR NOT NULL,
        "pan_tag"        VARCHAR NOT NULL,
        "last4"          VARCHAR(4) NOT NULL,
        "expiry_month"   SMALLINT NOT NULL,
        "expiry_year"    SMALLINT NOT NULL,
        "cardholder_name" VARCHAR NOT NULL,
        "brand"          VARCHAR(20) NOT NULL,
        "created_at"     TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at"     TIMESTAMP,
        CONSTRAINT "PK_cards" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_cards_token" UNIQUE ("token"),
        CONSTRAINT "FK_cards_user" FOREIGN KEY ("user_id")
          REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_cards_token" ON "cards" ("token")`);
    await queryRunner.query(`CREATE INDEX "IDX_cards_user_id" ON "cards" ("user_id")`);

    // -----------------------------------------------------------------------
    // transaction status enum
    // -----------------------------------------------------------------------
    await queryRunner.query(`
      CREATE TYPE "transaction_status_enum" AS ENUM (
        'INITIATED', 'PROCESSING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'RETRYING'
      )
    `);

    // -----------------------------------------------------------------------
    // transactions
    // -----------------------------------------------------------------------
    await queryRunner.query(`
      CREATE TABLE "transactions" (
        "id"                UUID NOT NULL DEFAULT gen_random_uuid(),
        "user_id"           UUID NOT NULL,
        "card_token"        VARCHAR NOT NULL,
        "amount"            NUMERIC(12, 2) NOT NULL,
        "currency"          VARCHAR(3) NOT NULL,
        "status"            "transaction_status_enum" NOT NULL DEFAULT 'INITIATED',
        "idempotency_key"   VARCHAR NOT NULL,
        "auth_code"         VARCHAR,
        "error_code"        VARCHAR,
        "retry_count"       INTEGER NOT NULL DEFAULT 0,
        "response_snapshot" TEXT,
        "created_at"        TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at"        TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_transactions" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_transactions_idempotency_key" UNIQUE ("idempotency_key"),
        CONSTRAINT "FK_transactions_user" FOREIGN KEY ("user_id")
          REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_transactions_idempotency_key" ON "transactions" ("idempotency_key")`);
    await queryRunner.query(`CREATE INDEX "IDX_transactions_user_id" ON "transactions" ("user_id")`);

    // -----------------------------------------------------------------------
    // transaction_history
    // -----------------------------------------------------------------------
    await queryRunner.query(`
      CREATE TABLE "transaction_history" (
        "id"             UUID NOT NULL DEFAULT gen_random_uuid(),
        "transaction_id" UUID NOT NULL,
        "from_status"    "transaction_status_enum" NOT NULL,
        "to_status"      "transaction_status_enum" NOT NULL,
        "reason"         VARCHAR,
        "created_at"     TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_transaction_history" PRIMARY KEY ("id"),
        CONSTRAINT "FK_transaction_history_transaction" FOREIGN KEY ("transaction_id")
          REFERENCES "transactions"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_th_transaction_id" ON "transaction_history" ("transaction_id")`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "transaction_history"`);
    await queryRunner.query(`DROP TABLE "transactions"`);
    await queryRunner.query(`DROP TYPE "transaction_status_enum"`);
    await queryRunner.query(`DROP TABLE "cards"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
