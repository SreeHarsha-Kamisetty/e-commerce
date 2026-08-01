const { OK } = require("http-status-codes").StatusCodes;
const { clearCartService } = require("../services");

const clearCartHandler = fastify => async (request, reply) => {
  const response = await clearCartService({
    fastify,
    input: { customer_id: request.customer.customer_id }
  });
  return reply.code(OK).send(response);
};

module.exports = clearCartHandler;
