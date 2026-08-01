const { ProductRepo } = require("../../../repository/database");
const { PRODUCT } = require("../../../repository/database/model");

const listProductsService = async ({ fastify, input = {} }) => {
  const { knex } = fastify;
  const { listProducts } = ProductRepo();
  const where = {};
  if (input.category) where[PRODUCT.COLUMNS.CATEGORY] = input.category;
  if (input.brand) where[PRODUCT.COLUMNS.BRAND] = input.brand;
  const filters = Object.keys(where).length ? { where } : {};
  const items = await listProducts.call(knex, {
    input: {
      filters,
      search: input.search,
      limit: input.limit ?? 20,
      offset: input.offset ?? 0
    }
  });
  return { items, limit: input.limit ?? 20, offset: input.offset ?? 0 };
};

module.exports = listProductsService;
