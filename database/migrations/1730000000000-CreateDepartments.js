export class CreateDepartments1730000000000 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE "departments" (
        "id" SERIAL PRIMARY KEY,
        "name" VARCHAR(100) NOT NULL UNIQUE,
        "budget" NUMERIC(12, 2) CHECK ("budget" >= 0),
        "location" VARCHAR(150) NOT NULL,
        "created_at" TIMESTAMP DEFAULT NOW()
      )
    `);
  }

  async down(queryRunner) {
    await queryRunner.query(`
      DROP TABLE "departments"
      `);
    }
}

