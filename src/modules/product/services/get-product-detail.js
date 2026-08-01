const { CatalogApiRepo } = require("../../../repository/api/catalog");
const { PriceApiRepo } = require("../../../repository/api/price");

const getProductDetailService = async ({ fastify, input }) => {
  const { getProduct } = CatalogApiRepo();
  const { listPrices } = PriceApiRepo();
  const product = await getProduct({ fastify, input: { product_id: input.product_id } });
  const prices = await listPrices({
    fastify,
    input: { product_ids: [product.product_id], currency: input.currency || "USD" }
  });
  return { ...product, price: prices[0] || null };
};

module.exports = getProductDetailService;
