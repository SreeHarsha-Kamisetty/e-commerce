exports.up = async knex => {
  const exists = await knex.schema.hasTable("price");
  if (!exists) {
    await knex.schema.createTable("price", table => {
      table.uuid("price_id").primary().defaultTo(knex.raw("gen_random_uuid()")).notNullable();
      table.uuid("product_id").notNullable();
      table.string("currency").notNullable();
      table.bigInteger("cent_amount").notNullable();
      table.integer("fraction").notNullable().defaultTo(2);
      table.string("status").notNullable().defaultTo("ACTIVE");
      table.timestamp("created_at", { useTz: true }).notNullable();
      table.timestamp("last_modified_at", { useTz: true }).notNullable();
      table.string("created_by");
      table.string("last_modified_by");

      table.unique(["product_id", "currency"], { indexName: "uq_price_product_currency" });
    });
  }
};

exports.down = knex => knex.schema.dropTableIfExists("price");
