exports.up = async knex => {
  const tableExists = await knex.schema.hasTable("user");
  if (!tableExists) {
    await knex.schema.createTable("user", table => {
      table.uuid("user_id").primary().defaultTo(knex.raw("gen_random_uuid()")).notNullable();
      table.string("phone_number").notNullable().unique();
      table.string("name");
      table.string("email");
      table.timestamp("created_at").notNullable();
      table.timestamp("last_modified_at").notNullable();
      table.string("created_by");
      table.string("last_modified_by");
    });
  }
};

exports.down = knex => {
  return knex.schema.dropTable("user");
};
