export class AddAuditTriggers1730000000007 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE FUNCTION hrm_audit_sensitive_changes() RETURNS trigger AS $$
      DECLARE
        previous_value JSONB;
        current_value JSONB;
        affected_id INT;
        actor_text TEXT;
      BEGIN
        IF TG_OP <> 'INSERT' THEN
          previous_value := to_jsonb(OLD) - 'password';
        END IF;
        IF TG_OP <> 'DELETE' THEN
          current_value := to_jsonb(NEW) - 'password';
        END IF;
        IF TG_OP = 'DELETE' THEN
          affected_id := OLD.id;
        ELSE
          affected_id := NEW.id;
        END IF;
        actor_text := NULLIF(current_setting('app.current_user_id', true), '');
        INSERT INTO audit_logs (actor_id, action, table_name, record_id, old_value, new_value)
        VALUES (actor_text::integer, TG_OP, TG_TABLE_NAME, affected_id, previous_value, current_value);
        IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql
    `);
    await queryRunner.query(`CREATE TRIGGER audit_employees AFTER INSERT OR UPDATE OR DELETE ON employees FOR EACH ROW EXECUTE FUNCTION hrm_audit_sensitive_changes()`);
    await queryRunner.query(`CREATE TRIGGER audit_payrolls AFTER INSERT OR UPDATE OR DELETE ON payrolls FOR EACH ROW EXECUTE FUNCTION hrm_audit_sensitive_changes()`);
  }

  async down(queryRunner) {
    await queryRunner.query('DROP TRIGGER IF EXISTS audit_payrolls ON payrolls');
    await queryRunner.query('DROP TRIGGER IF EXISTS audit_employees ON employees');
    await queryRunner.query('DROP FUNCTION IF EXISTS hrm_audit_sensitive_changes()');
  }
}
