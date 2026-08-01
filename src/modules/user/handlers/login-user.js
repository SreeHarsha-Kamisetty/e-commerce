const { OK } = require("http-status-codes").StatusCodes;
const { loginUserService } = require("../services");

const loginUserHandler = fastify => async (request, reply) => {
  const response = await loginUserService({ fastify, input: { ...request.body } });
  return reply.code(OK).send(response);
};

module.exports = loginUserHandler;
