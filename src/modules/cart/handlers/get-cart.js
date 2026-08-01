const { OK } = require("http-status-codes").StatusCodes;
const { getCartService } = require("../services");

const getCartHandler = fastify => async (request, reply) => {
  const response = await getCartService({
    fastify,
    input: { customer_id: request.customer.customer_id }
  });
  return reply.code(OK).send(response);
};

module.exports = getCartHandler;
