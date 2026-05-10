const dispatchAuditLog = async ({ fastify, payload }) => {
  // MECHANISM: today HTTP POST to /api/v1/audit-log
  // Replace this implementation with an event emitter without changing callers
  await fastify.request({
    method: "POST",
    url: `${fastify.config.APPLICATION_BASE_URL}/api/v1/audit-log`,
    body: payload,
  });
};

module.exports = { dispatchAuditLog };
