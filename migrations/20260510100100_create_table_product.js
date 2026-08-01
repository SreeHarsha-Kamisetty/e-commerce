exports.up = async knex => {
  const exists = await knex.schema.hasTable("product");
  if (!exists) {
    await knex.schema.createTable("product", table => {
      table.uuid("product_id").primary().defaultTo(knex.raw("gen_random_uuid()")).notNullable();
      table.string("sku").notNullable().unique();
      table.string("name").notNullable();
      table.text("description");
      table.string("brand");
      table.string("category");
      table.string("image_url");
      table.string("status").notNullable().defaultTo("ACTIVE");
      table.timestamp("created_at", { useTz: true }).notNullable();
      table.timestamp("last_modified_at", { useTz: true }).notNullable();
      table.string("created_by");
      table.string("last_modified_by");

      table.index(["category"], "idx_product_category");
      table.index(["brand"], "idx_product_brand");
    });
  }
};

exports.down = knex => knex.schema.dropTableIfExists("product");
