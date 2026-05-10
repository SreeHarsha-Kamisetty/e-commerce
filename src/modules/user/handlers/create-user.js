const { OK } = require("http-status-codes").StatusCodes;
const { createUserService } = require("../services");

const createUserHandler = fastify => async (request, reply) => {
  const { logTrace, body, params, query } = request;
  const response = await createUserService({
    fastify,
    logTrace,
    input: { ...body, ...params, ...query }
  });
  return reply.code(OK).send(response);
};

module.exports = createUserHandler;
