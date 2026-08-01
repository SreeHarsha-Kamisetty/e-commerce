/**
 * Switch sign-in identifier from email → phone_number for both `customer` and
 * back-office `user`. Indian phone format (10 digits, starts with 6/7/8/9) is
 * enforced at the API layer; DB just keeps it unique + not null.
 */
exports.up = async knex => {
  // ---------------- customer ----------------
  await knex.raw("ALTER TABLE customer DROP CONSTRAINT IF EXISTS customer_email_unique");
  await knex.raw("DROP INDEX IF EXISTS customer_email_unique");
  const customerHasEmail = await knex.schema.hasColumn("customer", "email");
  if (customerHasEmail) {
    await knex.schema.alterTable("customer", t => t.dropColumn("email"));
  }
  // Backfill any null phone_number so the not-null + unique constraint can be added.
  await knex.raw(
    `UPDATE customer SET phone_number = '9' || lpad((floor(random()*999999999))::text, 9, '0')
     WHERE phone_number IS NULL`
  );
  await knex.schema.alterTable("customer", t => {
    t.string("phone_number").notNullable().alter();
  });
  await knex.raw(
    "CREATE UNIQUE INDEX IF NOT EXISTS customer_phone_number_unique ON customer (phone_number)"
  );

  // ---------------- user ----------------
  await knex.raw("DROP INDEX IF EXISTS user_email_unique");
  await knex.raw('ALTER TABLE "user" DROP CONSTRAINT IF EXISTS user_email_unique');
  const userHasEmail = await knex.schema.hasColumn("user", "email");
  if (userHasEmail) {
    await knex.schema.alterTable("user", t => t.dropColumn("email"));
  }
  await knex.raw(
    `UPDATE "user" SET phone_number = '9' || lpad((floor(random()*999999999))::text, 9, '0')
     WHERE phone_number IS NULL`
  );
  await knex.schema.alterTable("user", t => {
    t.string("phone_number").notNullable().alter();
  });
  await knex.raw(
    'CREATE UNIQUE INDEX IF NOT EXISTS user_phone_number_unique ON "user" (phone_number)'
  );
};

exports.down = async knex => {
  await knex.raw("DROP INDEX IF EXISTS customer_phone_number_unique");
  await knex.raw("DROP INDEX IF EXISTS user_phone_number_unique");
  await knex.schema.alterTable("customer", t => {
    t.string("email");
    t.string("phone_number").nullable().alter();
  });
  await knex.schema.alterTable("user", t => {
    t.string("email");
    t.string("phone_number").nullable().alter();
  });
};
