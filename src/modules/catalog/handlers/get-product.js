const { OK } = require("http-status-codes").StatusCodes;
const { getProductService } = require("../services");

const getProductHandler = fastify => async (request, reply) => {
  const response = await getProductService({ fastify, input: { ...request.params } });
  return reply.code(OK).send(response);
};

module.exports = getProductHandler;
