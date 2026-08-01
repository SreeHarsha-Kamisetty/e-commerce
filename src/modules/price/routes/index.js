const handlers = require("../handlers");
const { setPriceSchema, getPriceSchema } = require("../schemas");
const { requireUserAuth } = require("../../../commons/utils/jwt-auth");

module.exports = async fastify => {
  const priceEditor = requireUserAuth(fastify, { roles: ["PRICE_MANAGER"] });

  fastify.route({
    method: "POST",
    url: "/price",
    schema: setPriceSchema,
    preHandler: priceEditor,
    handler: handlers.setPriceHandler(fastify)
  });

  fastify.route({
    method: "GET",
    url: "/price/product/:product_id",
    schema: getPriceSchema,
    handler: handlers.getPriceHandler(fastify)
  });
};
