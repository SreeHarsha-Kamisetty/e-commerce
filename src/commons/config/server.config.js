const { loggerPino } = require("../utils/logger");

const SWAGGER_CONFIGS = {
  routePrefix: "/documentation",
  openapi: {
    info: {
      title: "Fastify Boilerplate API",
      description: "API Documentation for the Fastify Application",
      version: "0.1.0"
    },
    externalDocs: {
      url: "https://swagger.io",
      description: "Find more info here"
    },
    host: "localhost:4444",
    schemes: ["http"],
    consumes: ["application/json"],
    produces: ["application/json"],
    tags: [{ name: "Fastify Boilerplate API's" }]
  },
  exposeRoute: true
};

const SERVER_CONFIGS = {
  loggerInstance: process.env.NODE_ENV !== "test" ? loggerPino : false,
  disableRequestLogging: true,
  keepAliveTimeout: 10000,
  pluginTimeout: 0
};

module.exports = { SWAGGER_CONFIGS, SERVER_CONFIGS };
