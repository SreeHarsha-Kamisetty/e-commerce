const { OK } = require("http-status-codes").StatusCodes;
const { getOrderService } = require("../services");

const getOrderHandler = fastify => async (request, reply) => {
  const response = await getOrderService({
    fastify,
    input: { ...request.params, customer_id: request.customer.customer_id }
  });
  return reply.code(OK).send(response);
};

module.exports = getOrderHandler;
