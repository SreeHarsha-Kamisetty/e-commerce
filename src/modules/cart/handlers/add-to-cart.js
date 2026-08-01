const { OK } = require("http-status-codes").StatusCodes;
const { addToCartService } = require("../services");

const addToCartHandler = fastify => async (request, reply) => {
  const response = await addToCartService({
    fastify,
    input: { ...request.body, customer_id: request.customer.customer_id }
  });
  return reply.code(OK).send(response);
};

module.exports = addToCartHandler;
