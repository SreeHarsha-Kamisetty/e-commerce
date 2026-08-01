const { OK } = require("http-status-codes").StatusCodes;
const { loginCustomerService } = require("../services");

const loginCustomerHandler = fastify => async (request, reply) => {
  const response = await loginCustomerService({ fastify, input: { ...request.body } });
  return reply.code(OK).send(response);
};

module.exports = loginCustomerHandler;
