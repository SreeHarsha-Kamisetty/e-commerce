exports.up = async knex => {
  const exists = await knex.schema.hasTable("invoice");
  if (!exists) {
    await knex.schema.createTable("invoice", table => {
      table.uuid("invoice_id").primary().defaultTo(knex.raw("gen_random_uuid()")).notNullable();
      table.string("invoice_number").notNullable().unique();
      table.uuid("order_id").notNullable().unique();
      table.uuid("customer_id").notNullable();
      table.string("currency").notNullable();
      table.bigInteger("total_cent_amount").notNullable();
      table.timestamp("issued_at", { useTz: true }).notNullable();
      table.string("status").notNullable().defaultTo("ACTIVE");
      table.timestamp("created_at", { useTz: true }).notNullable();
      table.timestamp("last_modified_at", { useTz: true }).notNullable();
      table.string("created_by");
      table.string("last_modified_by");
    });
  }
};

exports.down = knex => knex.schema.dropTableIfExists("invoice");
