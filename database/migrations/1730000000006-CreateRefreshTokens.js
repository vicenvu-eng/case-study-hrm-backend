export class CreateRefreshTokens1730000000006 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE "refresh_tokens" (
        "id" SERIAL PRIMARY KEY,

        "employee_id" INT NOT NULL
          REFERENCES "employees"("id") ON DELETE CASCADE,

        "token_hash" VARCHAR(64) NOT NULL UNIQUE,

        "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,

        "created_at" TIMESTAMP WITH TIME ZONE
          NOT NULL DEFAULT NOW()
      )
    `);
  }

  async down(queryRunner) {
    await queryRunner.query('DROP TABLE "refresh_tokens"');
  }
}