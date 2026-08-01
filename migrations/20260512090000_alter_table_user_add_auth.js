/**
 * Extends the existing `user` table to support back-office authentication
 * with roles. These users are distinct from `customer` (storefront shoppers).
 *
 * Roles: ADMIN | PRICE_MANAGER | CATALOG_MANAGER
 */
exports.up = async knex => {
  const exists = await knex.schema.hasTable("user");
  if (!exists) {
    await knex.schema.createTable("user", table => {
      table.uuid("user_id").primary().defaultTo(knex.raw("gen_random_uuid()")).notNullable();
      table.string("name").notNullable();
      table.string("email").notNullable().unique();
      table.string("phone_number");
      table.string("password_hash").notNullable();
      table.string("role").notNullable();
      table.string("status").notNullable().defaultTo("ACTIVE");
      table.timestamp("created_at", { useTz: true }).notNullable();
      table.timestamp("last_modified_at", { useTz: true }).notNullable();
      table.string("created_by");
      table.string("last_modified_by");
    });
    return;
  }

  // Drop the old unique constraint on phone_number if present, then alter columns.
  await knex.raw('ALTER TABLE "user" DROP CONSTRAINT IF EXISTS user_phone_number_unique');

  const hasPasswordHash = await knex.schema.hasColumn("user", "password_hash");
  const hasRole = await knex.schema.hasColumn("user", "role");
  const hasStatus = await knex.schema.hasColumn("user", "status");

  await knex.schema.alterTable("user", table => {
    table.string("phone_number").nullable().alter();
    if (!hasPasswordHash) table.string("password_hash");
    if (!hasRole) table.string("role");
    if (!hasStatus) table.string("status").defaultTo("ACTIVE");
  });

  // Add unique index on email if not present
  await knex.raw('CREATE UNIQUE INDEX IF NOT EXISTS user_email_unique ON "user" (email)');
};

exports.down = async knex => {
  await knex.raw("DROP INDEX IF EXISTS user_email_unique");
  await knex.schema.alterTable("user", table => {
    table.dropColumn("password_hash");
    table.dropColumn("role");
    table.dropColumn("status");
  });
};
