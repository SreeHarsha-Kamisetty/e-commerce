const handlers = require("../handlers");
const { getInvoiceSchema, getInvoiceByOrderSchema } = require("../schemas");
const { requireCustomerAuth } = require("../../../commons/utils/jwt-auth");

module.exports = async fastify => {
  const auth = requireCustomerAuth(fastify);

  fastify.route({
    method: "GET",
    url: "/invoice/:invoice_id",
    schema: getInvoiceSchema,
    preHandler: auth,
    handler: handlers.getInvoiceHandler(fastify)
  });

  fastify.route({
    method: "GET",
    url: "/invoice/order/:order_id",
    schema: getInvoiceByOrderSchema,
    preHandler: auth,
    handler: handlers.getInvoiceHandler(fastify)
  });
};
