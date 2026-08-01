const { OK } = require("http-status-codes").StatusCodes;
const { getProductDetailService } = require("../services");

const getProductDetailHandler = fastify => async (request, reply) => {
  const response = await getProductDetailService({
    fastify,
    input: { ...request.params, ...request.query }
  });
  return reply.code(OK).send(response);
};

module.exports = getProductDetailHandler;
