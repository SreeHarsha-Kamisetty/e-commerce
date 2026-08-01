const handlers = require("../handlers");
const { createProductSchema, getProductSchema, listProductsSchema } = require("../schemas");
const { requireUserAuth } = require("../../../commons/utils/jwt-auth");

module.exports = async fastify => {
  const catalogEditor = requireUserAuth(fastify, { roles: ["CATALOG_MANAGER"] });

  fastify.route({
    method: "POST",
    url: "/catalog/product",
    schema: createProductSchema,
    preHandler: catalogEditor,
    handler: handlers.createProductHandler(fastify)
  });

  fastify.route({
    method: "GET",
    url: "/catalog/product",
    schema: listProductsSchema,
    handler: handlers.listProductsHandler(fastify)
  });

  fastify.route({
    method: "GET",
    url: "/catalog/product/:product_id",
    schema: getProductSchema,
    handler: handlers.getProductHandler(fastify)
  });
};
