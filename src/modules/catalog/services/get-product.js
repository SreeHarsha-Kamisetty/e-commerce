const { ProductRepo } = require("../../../repository/database");
const { PRODUCT } = require("../../../repository/database/model");
const { ResourceNotFoundError } = require("../../../commons/errors");

const getProductService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { getProduct } = ProductRepo();
  const product = await getProduct.call(knex, {
    input: { filters: { where: { [PRODUCT.COLUMNS.PRODUCT_ID]: input.product_id } } }
  });
  if (!product) throw ResourceNotFoundError({ message: "Product not found" });
  return product;
};

module.exports = getProductService;
