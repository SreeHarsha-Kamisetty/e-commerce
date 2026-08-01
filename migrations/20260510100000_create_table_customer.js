exports.up = async knex => {
  const exists = await knex.schema.hasTable("customer");
  if (!exists) {
    await knex.schema.createTable("customer", table => {
      table.uuid("customer_id").primary().defaultTo(knex.raw("gen_random_uuid()")).notNullable();
      table.string("customer_name").notNullable();
      table.string("email").notNullable().unique();
      table.string("phone_number");
      table.string("password_hash").notNullable();
      table.string("status").notNullable().defaultTo("ACTIVE");
      table.timestamp("created_at", { useTz: true }).notNullable();
      table.timestamp("last_modified_at", { useTz: true }).notNullable();
      table.string("created_by");
      table.string("last_modified_by");
    });
  }
};

exports.down = knex => knex.schema.dropTableIfExists("customer");
