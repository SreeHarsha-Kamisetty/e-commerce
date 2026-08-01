const { OK } = require("http-status-codes").StatusCodes;
const { createUserService } = require("../services");

const createUserHandler = fastify => async (request, reply) => {
  const response = await createUserService({
    fastify,
    input: { ...request.body },
    headers: request.headers
  });
  return reply.code(OK).send(response);
};

module.exports = createUserHandler;
