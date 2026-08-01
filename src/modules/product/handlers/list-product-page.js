const { OK } = require("http-status-codes").StatusCodes;
const { listProductPageService } = require("../services");

const listProductPageHandler = fastify => async (request, reply) => {
  const response = await listProductPageService({ fastify, input: { ...request.query } });
  return reply.code(OK).send(response);
};

module.exports = listProductPageHandler;
