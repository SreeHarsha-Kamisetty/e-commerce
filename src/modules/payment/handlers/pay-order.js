const { OK } = require("http-status-codes").StatusCodes;
const { payOrderService } = require("../services");

const payOrderHandler = fastify => async (request, reply) => {
  const response = await payOrderService({
    fastify,
    input: { ...request.body, customer_id: request.customer.customer_id }
  });
  return reply.code(OK).send(response);
};

module.exports = payOrderHandler;
