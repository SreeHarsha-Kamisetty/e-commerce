const { OK } = require("http-status-codes").StatusCodes;
const { createAuditLogService } = require("../services");

const createAuditLogHandler = fastify => async (request, reply) => {
  const { logTrace, body, params, query } = request;
  const response = await createAuditLogService({
    fastify,
    logTrace,
    input: { ...body, ...params, ...query }
  });
  return reply.code(OK).send(response);
};

module.exports = createAuditLogHandler;
