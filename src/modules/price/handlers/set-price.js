const { OK } = require("http-status-codes").StatusCodes;
const { setPriceService } = require("../services");

const setPriceHandler = fastify => async (request, reply) => {
  const response = await setPriceService({ fastify, input: { ...request.body } });
  return reply.code(OK).send(response);
};

module.exports = setPriceHandler;
