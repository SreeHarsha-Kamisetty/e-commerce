const handlers = require("../handlers");
const { createAuditLogSchema } = require("../schemas");

module.exports = async fastify => {
  fastify.route({
    method: "POST",
    url: "/audit-log",
    schema: createAuditLogSchema,
    handler: handlers.createAuditLogHandler(fastify)
  });
};
