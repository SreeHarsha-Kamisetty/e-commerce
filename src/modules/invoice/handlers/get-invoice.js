const { OK } = require("http-status-codes").StatusCodes;
const { getInvoiceService } = require("../services");

const getInvoiceHandler = fastify => async (request, reply) => {
  const response = await getInvoiceService({
    fastify,
    input: { ...request.params, customer_id: request.customer.customer_id }
  });
  return reply.code(OK).send(response);
};

module.exports = getInvoiceHandler;
