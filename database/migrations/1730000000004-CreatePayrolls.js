export class CreatePayrolls1730000000004 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE "payrolls" (
        "id" SERIAL PRIMARY KEY,

        "employee_id" INT
          REFERENCES "employees"("id") ON DELETE CASCADE,

        "base_salary" NUMERIC(10, 2)
          CHECK ("base_salary" > 0),

        "bonuses" NUMERIC(10, 2) DEFAULT 0
          CHECK ("bonuses" >= 0),

        "deductions" NUMERIC(10, 2) DEFAULT 0
          CHECK ("deductions" >= 0),

        "total_salary" NUMERIC(10, 2)
          GENERATED ALWAYS AS (
            "base_salary" + "bonuses" - "deductions"
          ) STORED,

        "pay_period_start" DATE NOT NULL,
        "pay_period_end" DATE NOT NULL,

        "status" VARCHAR(20) DEFAULT 'PENDING'
          CHECK ("status" IN ('PENDING', 'PAID')),

        "created_at" TIMESTAMP DEFAULT NOW()
      )
    `);
  }

  async down(queryRunner) {
    await queryRunner.query('DROP TABLE "payrolls"');
  }
}