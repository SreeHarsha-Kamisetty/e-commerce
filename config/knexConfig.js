require("dotenv").config({ quiet: true });
const path = require("path");

const defaultDbConfig = {
  client: "postgres",
  pool: {
    min: Number(process.env.DB_MIN_CONNECTION || 2),
    max: Number(process.env.DB_MAX_CONNECTION || 10)
  },
  acquireConnectionTimeout: 60000,
  migrations: {
    tableName: "knex_migrations",
    directory: path.resolve(__dirname, "../migrations")
  },
  seeds: {
    directory: path.resolve(__dirname, "../seeds")
  }
};

module.exports = {
  ...defaultDbConfig,
  connection: {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: `${process.env.DB_PASSWORD}`,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 5432),
    connectionTimeoutMillis: Number(process.env.DB_CONNECTION_TIMEOUT || 60000),
    statementTimeout: Number(process.env.DB_STATEMENT_TIMEOUT || 30000)
  },
  asyncStackTraces: false,
  debug: false
};
