const { OK } = require("http-status-codes").StatusCodes;
const { placeOrderService } = require("../services");

const placeOrderHandler = fastify => async (request, reply) => {
  const response = await placeOrderService({
    fastify,
    input: { customer_id: request.customer.customer_id }
  });
  return reply.code(OK).send(response);
};

module.exports = placeOrderHandler;
