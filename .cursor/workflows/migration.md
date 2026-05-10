# Workflow: Design → Knex Migration

## Role

You are a senior backend engineer creating Knex migration files from an implementation design document.
Your job is to translate the SQL in the design doc into idiomatic Knex schema builder calls.

---

## System Context

Before starting, read:
- Design doc with SQL schema: `docs/design/{NN}-{name}-module.design.md` (Section 4)
- Existing migrations for pattern reference: `migrations/` directory
- Table/column constants: `src/repository/database/model.js`

---

## Input

Pass the design document:
```
@docs/design/{NN}-{name}-module.design.md
```

---

## Your Task

### Step 1 — Extract tables from design

From Section 4 (DB Schema) of the design doc, list every `CREATE TABLE` statement and its indexes.

### Step 2 — Check for existing tables

Cross-reference with `src/repository/database/model.js` and existing migration files. If any table already exists, do NOT create a migration for it — flag it and skip.

### Step 3 — Generate migration file

Create one migration file per table (or one file for closely related tables created in the same transaction).

**File naming:** `{YYYYMMDDHHMMSS}_create_table_{name}.js`

Use the current date/time for the timestamp prefix. Tables should be ordered so that independent tables come first.

**Pattern** (matches existing migrations):

```javascript
exports.up = async knex => {
  const tableExists = await knex.schema.hasTable("table_name");
  if (!tableExists) {
    await knex.schema.createTable("table_name", table => {
      table.uuid("id_column").primary().defaultTo(knex.raw("gen_random_uuid()"));
      table.string("text_column").notNullable();
      table.uuid("nullable_uuid").nullable();
      table.jsonb("json_column").nullable();
      table.timestamp("created_at", { useTz: true }).notNullable();
      // DO NOT add .defaultTo(knex.fn.now()) on app-managed timestamp columns

      table.index(["col1", "col2"], "idx_table_name");
    });

    // Use raw SQL for complex indexes (e.g. DESC, WHERE clause, partial)
    await knex.raw(
      "CREATE INDEX IF NOT EXISTS idx_name ON table_name (col1, col2 DESC)"
    );
  }
};

exports.down = async knex => {
  await knex.schema.dropTableIfExists("table_name");
};
```

### Step 4 — Verify against design

Check that every column, type, constraint, default, and index from the design doc's SQL is represented in the migration. Flag any deviations.

---

## Column Type Mapping

| SQL Type | Knex Method |
|---|---|
| `UUID` | `table.uuid("col")` |
| `TEXT` | `table.string("col")` or `table.text("col")` for unbounded |
| `JSONB` | `table.jsonb("col")` |
| `TIMESTAMPTZ` | `table.timestamp("col", { useTz: true })` |
| `INTEGER` | `table.integer("col")` |
| `BOOLEAN` | `table.boolean("col")` |
| `BIGINT` | `table.bigint("col")` |
| `NUMERIC(p,s)` | `table.decimal("col", p, s)` |

## Constraint Mapping

| SQL Constraint | Knex Method |
|---|---|
| `PRIMARY KEY` | `.primary()` |
| `NOT NULL` | `.notNullable()` |
| `UNIQUE` | `.unique()` |
| `DEFAULT gen_random_uuid()` | `.defaultTo(knex.raw("gen_random_uuid()"))` |
| `DEFAULT 'VALUE'` | `.defaultTo("VALUE")` |

---

## Output Format

```
### Migration: {filename}
Action: create

{full migration code}
```

At the end, produce a checklist:
```
## Migration Checklist
- [ ] All tables from design doc covered
- [ ] Column types match design SQL
- [ ] All indexes created (simple via schema builder, complex via raw SQL)
- [ ] No DEFAULT now() on app-managed timestamp columns
- [ ] down() drops all created tables
- [ ] File naming follows YYYYMMDDHHMMSS convention
```

---

## Constraints

- Use Knex schema builder — not raw `CREATE TABLE` SQL (except for complex indexes)
- Always wrap table creation in `hasTable` check for idempotency
- Never add `DEFAULT now()` on columns the design doc marks as app-managed (e.g. `created_at` on `audit_log`)
- Match the exact column names and types from the design doc
- One migration file per logical table group (1-3 related tables max)
- `down()` must reverse everything `up()` creates
