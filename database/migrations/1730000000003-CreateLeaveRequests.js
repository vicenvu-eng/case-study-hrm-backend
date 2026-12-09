export class CreateLeaveRequests1730000000003 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE "leave_requests" (
        "id" SERIAL PRIMARY KEY,

        "employee_id" INT
          REFERENCES "employees"("id") ON DELETE CASCADE,

        "start_date" DATE NOT NULL,
        "end_date" DATE NOT NULL,

        "type" VARCHAR(20)
          CHECK ("type" IN ('SICK', 'CASUAL', 'VACATION')),

        "status" VARCHAR(30) DEFAULT 'PENDING'
          CHECK (
            "status" IN (
              'PENDING',
              'APPROVED_BY_MANAGER',
              'APPROVED_BY_HR',
              'REJECTED'
            )
          ),

        "reason" TEXT,

        "approved_by_manager_id" INT
          REFERENCES "employees"("id"),

        "approved_by_hr_id" INT
          REFERENCES "employees"("id"),

        CONSTRAINT "check_leave_dates"
          CHECK ("end_date" >= "start_date")
      )
    `);
  }

  async down(queryRunner) {
    await queryRunner.query('DROP TABLE "leave_requests"');
  }
}