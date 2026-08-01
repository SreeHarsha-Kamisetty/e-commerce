const { CatalogApiRepo } = require("../../../repository/api/catalog");
const { PriceApiRepo } = require("../../../repository/api/price");

const listProductPageService = async ({ fastify, input = {} }) => {
  const { listProducts } = CatalogApiRepo();
  const { listPrices } = PriceApiRepo();
  const { items } = await listProducts({
    fastify,
    input: {
      category: input.category,
      brand: input.brand,
      limit: input.limit ?? 20,
      offset: input.offset ?? 0
    }
  });
  const productIds = items.map(p => p.product_id);
  const prices = await listPrices({
    fastify,
    input: { product_ids: productIds, currency: input.currency || "USD" }
  });
  const priceByProduct = new Map(prices.map(p => [p.product_id, p]));
  const enriched = items.map(p => ({ ...p, price: priceByProduct.get(p.product_id) || null }));
  return { items: enriched, limit: input.limit ?? 20, offset: input.offset ?? 0 };
};

module.exports = listProductPageService;
