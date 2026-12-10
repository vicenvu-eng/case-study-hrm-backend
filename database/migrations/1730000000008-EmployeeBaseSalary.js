export class EmployeeBaseSalary1730000000008 {
  async up(queryRunner) {
    await queryRunner.query(`ALTER TABLE employees ADD COLUMN base_salary NUMERIC(10,2) CHECK (base_salary > 0)`);
  }

  async down(queryRunner) {
    await queryRunner.query('ALTER TABLE employees DROP COLUMN base_salary');
  }
}
