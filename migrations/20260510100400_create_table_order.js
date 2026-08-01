exports.up = async knex => {
  const orderExists = await knex.schema.hasTable("customer_order");
  if (!orderExists) {
    await knex.schema.createTable("customer_order", table => {
      table.uuid("order_id").primary().defaultTo(knex.raw("gen_random_uuid()")).notNullable();
      table.uuid("customer_id").notNullable();
      table.string("currency").notNullable();
      table.bigInteger("total_cent_amount").notNullable();
      table.string("payment_status").notNullable().defaultTo("PENDING");
      table.string("status").notNullable().defaultTo("ACTIVE");
      table.timestamp("created_at", { useTz: true }).notNullable();
      table.timestamp("last_modified_at", { useTz: true }).notNullable();
      table.string("created_by");
      table.string("last_modified_by");

      table.index(["customer_id", "created_at"], "idx_order_customer_created");
    });
  }

  const itemExists = await knex.schema.hasTable("order_item");
  if (!itemExists) {
    await knex.schema.createTable("order_item", table => {
      table.uuid("order_item_id").primary().defaultTo(knex.raw("gen_random_uuid()")).notNullable();
      table.uuid("order_id").notNullable();
      table.uuid("product_id").notNullable();
      table.string("product_name").notNullable();
      table.integer("quantity").notNullable();
      table.bigInteger("unit_cent_amount").notNullable();
      table.string("currency").notNullable();
      table.bigInteger("line_cent_amount").notNullable();
      table.string("status").notNullable().defaultTo("ACTIVE");
      table.timestamp("created_at", { useTz: true }).notNullable();
      table.timestamp("last_modified_at", { useTz: true }).notNullable();
      table.string("created_by");
      table.string("last_modified_by");

      table.index(["order_id"], "idx_order_item_order");
    });
  }
};

exports.down = async knex => {
  await knex.schema.dropTableIfExists("order_item");
  await knex.schema.dropTableIfExists("customer_order");
};
