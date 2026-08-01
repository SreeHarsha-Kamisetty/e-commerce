const { OK } = require("http-status-codes").StatusCodes;
const { searchProductsService } = require("../services");

const searchProductsHandler = fastify => async (request, reply) => {
  const response = await searchProductsService({ fastify, input: { ...request.query } });
  return reply.code(OK).send(response);
};

module.exports = searchProductsHandler;
