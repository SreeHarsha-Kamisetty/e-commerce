exports.up = async knex => {
  const cartExists = await knex.schema.hasTable("cart");
  if (!cartExists) {
    await knex.schema.createTable("cart", table => {
      table.uuid("cart_id").primary().defaultTo(knex.raw("gen_random_uuid()")).notNullable();
      table.uuid("customer_id").notNullable();
      table.string("status").notNullable().defaultTo("OPEN");
      table.timestamp("created_at", { useTz: true }).notNullable();
      table.timestamp("last_modified_at", { useTz: true }).notNullable();
      table.string("created_by");
      table.string("last_modified_by");

      table.index(["customer_id", "status"], "idx_cart_customer_status");
    });
  }

  const itemExists = await knex.schema.hasTable("cart_item");
  if (!itemExists) {
    await knex.schema.createTable("cart_item", table => {
      table.uuid("cart_item_id").primary().defaultTo(knex.raw("gen_random_uuid()")).notNullable();
      table.uuid("cart_id").notNullable();
      table.uuid("product_id").notNullable();
      table.integer("quantity").notNullable();
      table.bigInteger("unit_cent_amount").notNullable();
      table.string("currency").notNullable();
      table.string("status").notNullable().defaultTo("ACTIVE");
      table.timestamp("created_at", { useTz: true }).notNullable();
      table.timestamp("last_modified_at", { useTz: true }).notNullable();
      table.string("created_by");
      table.string("last_modified_by");

      table.unique(["cart_id", "product_id"], { indexName: "uq_cart_item_cart_product" });
    });
  }
};

exports.down = async knex => {
  await knex.schema.dropTableIfExists("cart_item");
  await knex.schema.dropTableIfExists("cart");
};
