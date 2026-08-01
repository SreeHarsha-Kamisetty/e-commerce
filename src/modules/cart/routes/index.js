const handlers = require("../handlers");
const { addToCartSchema, getCartSchema, removeFromCartSchema, clearCartSchema } =
  require("../schemas");
const { requireCustomerAuth } = require("../../../commons/utils/jwt-auth");

module.exports = async fastify => {
  const auth = requireCustomerAuth(fastify);

  fastify.route({
    method: "GET",
    url: "/cart",
    schema: getCartSchema,
    preHandler: auth,
    handler: handlers.getCartHandler(fastify)
  });

  fastify.route({
    method: "POST",
    url: "/cart/item",
    schema: addToCartSchema,
    preHandler: auth,
    handler: handlers.addToCartHandler(fastify)
  });

  fastify.route({
    method: "DELETE",
    url: "/cart/item/:product_id",
    schema: removeFromCartSchema,
    preHandler: auth,
    handler: handlers.removeFromCartHandler(fastify)
  });

  fastify.route({
    method: "DELETE",
    url: "/cart",
    schema: clearCartSchema,
    preHandler: auth,
    handler: handlers.clearCartHandler(fastify)
  });
};
