const { OK } = require("http-status-codes").StatusCodes;
const { signupCustomerService } = require("../services");

const signupCustomerHandler = fastify => async (request, reply) => {
  const response = await signupCustomerService({ fastify, input: { ...request.body } });
  return reply.code(OK).send(response);
};

module.exports = signupCustomerHandler;
