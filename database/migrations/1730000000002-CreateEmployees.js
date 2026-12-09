export class CreateEmployees1730000000002 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE "employees" (
        "id" SERIAL PRIMARY KEY,
        "first_name" VARCHAR(50) NOT NULL,
        "last_name" VARCHAR(50) NOT NULL,
        "email" VARCHAR(150) NOT NULL UNIQUE,
        "password" VARCHAR(255) NOT NULL,

        "role" VARCHAR(20) NOT NULL
          CHECK ("role" IN ('USER', 'MANAGER', 'HR_MANAGER', 'ADMIN')),

        "department_id" INT
          REFERENCES "departments"("id") ON DELETE RESTRICT,

        "job_title_id" INT
          REFERENCES "job_titles"("id") ON DELETE RESTRICT,

        "manager_id" INT
          REFERENCES "employees"("id") ON DELETE SET NULL,

        "status" VARCHAR(20) DEFAULT 'ACTIVE'
          CHECK ("status" IN ('ACTIVE', 'INACTIVE', 'TERMINATED')),

        "created_at" TIMESTAMP DEFAULT NOW()
      )
    `);
  }

  async down(queryRunner) {
    await queryRunner.query('DROP TABLE "employees"');
  }
}