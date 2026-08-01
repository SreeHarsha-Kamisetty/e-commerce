const { OK } = require("http-status-codes").StatusCodes;
const { createProductService } = require("../services");

const createProductHandler = fastify => async (request, reply) => {
  const response = await createProductService({ fastify, input: { ...request.body } });
  return reply.code(OK).send(response);
};

module.exports = createProductHandler;
