exports.up = async knex => {
  const exists = await knex.schema.hasTable("payment");
  if (!exists) {
    await knex.schema.createTable("payment", table => {
      table.uuid("payment_id").primary().defaultTo(knex.raw("gen_random_uuid()")).notNullable();
      table.uuid("order_id").notNullable();
      table.uuid("customer_id").notNullable();
      table.string("currency").notNullable();
      table.bigInteger("cent_amount").notNullable();
      table.string("method").notNullable();
      table.string("provider_ref");
      table.string("payment_state").notNullable().defaultTo("INITIATED");
      table.string("status").notNullable().defaultTo("ACTIVE");
      table.timestamp("created_at", { useTz: true }).notNullable();
      table.timestamp("last_modified_at", { useTz: true }).notNullable();
      table.string("created_by");
      table.string("last_modified_by");

      table.index(["order_id"], "idx_payment_order");
    });
  }
};

exports.down = knex => knex.schema.dropTableIfExists("payment");
