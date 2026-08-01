const { OK } = require("http-status-codes").StatusCodes;
const { listProductsService } = require("../services");

const listProductsHandler = fastify => async (request, reply) => {
  const response = await listProductsService({ fastify, input: { ...request.query } });
  return reply.code(OK).send(response);
};

module.exports = listProductsHandler;
