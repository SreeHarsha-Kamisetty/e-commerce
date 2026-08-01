const { OK } = require("http-status-codes").StatusCodes;
const { removeFromCartService } = require("../services");

const removeFromCartHandler = fastify => async (request, reply) => {
  const response = await removeFromCartService({
    fastify,
    input: { ...request.params, customer_id: request.customer.customer_id }
  });
  return reply.code(OK).send(response);
};

module.exports = removeFromCartHandler;
