exports.up = async knex => {
  const tableExists = await knex.schema.hasTable("audit_log");
  if (!tableExists) {
    await knex.schema.createTable("audit_log", table => {
      table.uuid("audit_log_id").primary().defaultTo(knex.raw("gen_random_uuid()"));
      table.string("actor_type").notNullable();
      table.uuid("actor_id").nullable();
      table.string("action").notNullable();
      table.string("entity_type").nullable();
      table.uuid("entity_id").nullable();
      table.jsonb("diff").nullable();
      table.timestamp("created_at", { useTz: true }).notNullable();

      table.index(["actor_id", "actor_type"], "idx_audit_actor");
      table.index(["entity_id", "entity_type"], "idx_audit_entity");
    });

    await knex.raw(
      "CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_log (action, created_at DESC)"
    );
  }
};

exports.down = async knex => {
  await knex.schema.dropTableIfExists("audit_log");
};
