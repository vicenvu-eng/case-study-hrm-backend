export class CreateAuditLogs1730000000005 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE "audit_logs" (
        "id" BIGSERIAL PRIMARY KEY,

        "actor_id" INT,

        "action" VARCHAR(20) NOT NULL,

        "table_name" VARCHAR(50) NOT NULL,

        "record_id" INT NOT NULL,

        "old_value" JSONB,

        "new_value" JSONB,

        "ip_address" VARCHAR(45),

        "timestamp" TIMESTAMP DEFAULT NOW()
      )
    `);
  }

  async down(queryRunner) {
    await queryRunner.query('DROP TABLE "audit_logs"');
  }
}