require("dotenv").config({ quiet: true });

const fastifyEnv = require("@fastify/env");
const fastifyHealthcheck = require("fastify-healthcheck");
const swagger = require("@fastify/swagger");
const swaggerUI = require("@fastify/swagger-ui");
const fastifyMetrics = require("fastify-metrics");
const helmet = require("@fastify/helmet");
const cors = require("@fastify/cors");

const { envSchema: schema } = require("./commons/schemas/env-schema");
const { knexConfig } = require("../config/index");

const userRoutes = require("./modules/user/routes");
const auditLogRoutes = require("./modules/audit-log/routes");
const customerRoutes = require("./modules/customer/routes");
const catalogRoutes = require("./modules/catalog/routes");
const priceRoutes = require("./modules/price/routes");
const productRoutes = require("./modules/product/routes");
const cartRoutes = require("./modules/cart/routes");
const orderRoutes = require("./modules/order/routes");
const paymentRoutes = require("./modules/payment/routes");
const invoiceRoutes = require("./modules/invoice/routes");

// PLUGINS
const ajv = require("./server/plugins/ajv");
const memCache = require("./server/plugins/mem-cache");
const knex = require("./server/plugins/knex");
const httpClient = require("./server/plugins/http-client");

const { SWAGGER_CONFIGS, SERVER_CONFIGS } = require("./commons/config/server.config");
const { METRICS_CONFIGS } = require("./commons/config/metrics.config");

const { errorHandler } = require("./server/error-handler");

const setupAllShutdownHandlers = require("./shutdown");

// hooks function import

const {
  extractLogTrace,
  requestLogging,
  responseLogging,
  setChildLogger
} = require("./server/hooks/logging");

async function create() {
  const fastify = require("fastify")(SERVER_CONFIGS);

  // Env vars plugin
  await fastify.register(fastifyEnv, { dotenv: true, schema });

  fastify.setErrorHandler(errorHandler());
  await fastify.register(fastifyHealthcheck);

  // HOOKS
  fastify.addHook("onRequest", extractLogTrace);
  fastify.addHook("preValidation", requestLogging);
  fastify.addHook("preValidation", setChildLogger);
  fastify.addHook("onSend", responseLogging);

  // PLUGINS
  await fastify.register(cors);
  await fastify.register(helmet, {
    noCache: true,
    policy: "same-origin",
    contentSecurityPolicy: {
      useDefaults: true,
      directives: { imgSrc: ["'self'", "data:"], scriptSrc: ["'self' 'unsafe-inline'"] }
    }
  });
  await fastify.register(ajv);
  await fastify.register(httpClient);
  await fastify.register(knex, {
    ...knexConfig,
    skipConnectionCheck: process.env.NODE_ENV === "test"
  });
  await fastify.register(memCache);

  await fastify.register(swagger, SWAGGER_CONFIGS);
  await fastify.register(swaggerUI, SWAGGER_CONFIGS);

  // ROUTES
  await fastify.register(userRoutes, { prefix: "/api/v1" });
  await fastify.register(auditLogRoutes, { prefix: "/api/v1" });
  await fastify.register(customerRoutes, { prefix: "/api/v1" });
  await fastify.register(catalogRoutes, { prefix: "/api/v1" });
  await fastify.register(priceRoutes, { prefix: "/api/v1" });
  await fastify.register(productRoutes, { prefix: "/api/v1" });
  await fastify.register(cartRoutes, { prefix: "/api/v1" });
  await fastify.register(orderRoutes, { prefix: "/api/v1" });
  await fastify.register(paymentRoutes, { prefix: "/api/v1" });
  await fastify.register(invoiceRoutes, { prefix: "/api/v1" });

  // Fastify-metrics
  if (process.env.NODE_ENV !== "test") {
    await fastify.register(fastifyMetrics, METRICS_CONFIGS);
  }

  return fastify;
}

async function start() {
  const fastify = await create();
  await fastify.ready();

  setupAllShutdownHandlers({ fastify });

  // Run the server!
  fastify.listen({ port: fastify?.config?.PORT, host: fastify?.config?.HOST }, err => {
    if (err) {
      fastify.log.error(err);
      process.exit(1);
    }
  });
}

if (process.env.NODE_ENV !== "test") start();

module.exports = { create, start };
