const handlers = require("../handlers");
const {
  listProductPageSchema,
  getProductDetailSchema,
  searchProductsSchema
} = require("../schemas");

module.exports = async fastify => {
  fastify.route({
    method: "GET",
    url: "/product",
    schema: listProductPageSchema,
    handler: handlers.listProductPageHandler(fastify)
  });

  fastify.route({
    method: "GET",
    url: "/product/search",
    schema: searchProductsSchema,
    handler: handlers.searchProductsHandler(fastify)
  });

  fastify.route({
    method: "GET",
    url: "/product/:product_id",
    schema: getProductDetailSchema,
    handler: handlers.getProductDetailHandler(fastify)
  });
};
