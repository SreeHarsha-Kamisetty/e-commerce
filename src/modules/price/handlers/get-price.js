const { OK } = require("http-status-codes").StatusCodes;
const { getPriceService } = require("../services");

const getPriceHandler = fastify => async (request, reply) => {
  const response = await getPriceService({
    fastify,
    input: { ...request.params, ...request.query }
  });
  return reply.code(OK).send(response);
};

module.exports = getPriceHandler;
