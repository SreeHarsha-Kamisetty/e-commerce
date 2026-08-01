const { OK } = require("http-status-codes").StatusCodes;
const { listOrdersService } = require("../services");

const listOrdersHandler = fastify => async (request, reply) => {
  const response = await listOrdersService({
    fastify,
    input: { ...request.query, customer_id: request.customer.customer_id }
  });
  return reply.code(OK).send(response);
};

module.exports = listOrdersHandler;
