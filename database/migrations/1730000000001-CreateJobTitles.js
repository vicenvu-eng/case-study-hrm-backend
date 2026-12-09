export class CreateJobTitles1730000000001 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE "job_titles" (
        "id" SERIAL PRIMARY KEY,
        "title" VARCHAR(100) NOT NULL UNIQUE,
        "salary_range_min" NUMERIC(10, 2)
          CHECK ("salary_range_min" > 0),
        "salary_range_max" NUMERIC(10, 2),
        CONSTRAINT "check_salary_range"
          CHECK ("salary_range_max" >= "salary_range_min")
      )
    `);
  }

  async down(queryRunner) {
    await queryRunner.query('DROP TABLE "job_titles"');
  }
}