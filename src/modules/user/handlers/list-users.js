const { OK } = require("http-status-codes").StatusCodes;
const { listUsersService } = require("../services");

const listUsersHandler = fastify => async (request, reply) => {
  const response = await listUsersService({ fastify, input: { ...request.query } });
  return reply.code(OK).send(response);
};

module.exports = listUsersHandler;
