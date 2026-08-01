const handlers = require("../handlers");
const { placeOrderSchema, getOrderSchema, listOrdersSchema } = require("../schemas");
const { requireCustomerAuth } = require("../../../commons/utils/jwt-auth");

module.exports = async fastify => {
  const auth = requireCustomerAuth(fastify);

  fastify.route({
    method: "POST",
    url: "/order",
    schema: placeOrderSchema,
    preHandler: auth,
    handler: handlers.placeOrderHandler(fastify)
  });

  fastify.route({
    method: "GET",
    url: "/order",
    schema: listOrdersSchema,
    preHandler: auth,
    handler: handlers.listOrdersHandler(fastify)
  });

  fastify.route({
    method: "GET",
    url: "/order/:order_id",
    schema: getOrderSchema,
    preHandler: auth,
    handler: handlers.getOrderHandler(fastify)
  });
};
