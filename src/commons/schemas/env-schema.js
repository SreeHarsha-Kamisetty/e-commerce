exports.envSchema = {
  type: "object",
  additionalProperties: false,
  required: ["DB_USER", "DB_PASSWORD", "DB_NAME", "DB_HOST", "DB_PORT"],
  properties: {
    NODE_ENV: { type: "string", default: "development" },
    ENVIRONMENT: { type: "string", default: "DEV" },
    HOST: { type: "string", default: "0.0.0.0" },
    PORT: { type: "integer", default: 4444 },
    LOG_LEVEL: { type: "string", default: "info" },

    GCP_ZONE: { type: "string" },
    GCP_PROJECT_ID: { type: "string" },

    DB_USER: { type: "string", default: "postgres" },
    DB_PASSWORD: { type: "string", default: "postgres" },
    DB_NAME: { type: "string", default: "postgres" },
    DB_HOST: { type: "string", default: "localhost" },
    DB_PORT: { type: "integer", default: 5432 },
    DB_MIN_CONNECTION: { type: "integer", default: 2 },
    DB_MAX_CONNECTION: { type: "integer", default: 10 },
    DB_CONNECTION_TIMEOUT: { type: "integer", default: 60000 },
    DB_STATEMENT_TIMEOUT: { type: "integer", default: 30000 },

    AUTH_TOKEN: { type: "string" },
    JWT_SECRET_KEY: { type: "string", default: "change-me-in-production" },
    AUTH_TOKEN_TTL: { type: "string", default: "7d" },
    STATIC_AUTH_TOKEN: { type: "string" },

    APPLICATION_BASE_URL: { type: "string" },
    CORE_USER_URL: { type: "string", default: "http://localhost:4444" }
  }
};
