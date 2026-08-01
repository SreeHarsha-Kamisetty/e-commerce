const { PriceRepo } = require("../../../repository/database");

/**
 * Returns at most one price row per product_id from the input list.
 *
 * Matching is done strictly on `price.product_id = product.product_id`.
 * `currency` is treated as a preference, not a filter — if a row exists for the
 * requested currency it wins; otherwise we fall back to whatever price the
 * product has (so a product with only an INR price still resolves when the
 * caller asks for USD, instead of disappearing from the PLP).
 */
const listPricesService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { listPricesForProducts } = PriceRepo();

  if (!input.product_ids || !input.product_ids.length) return [];

  // Fetch every active price for the requested products — no currency filter.
  const rows = await listPricesForProducts.call(knex, {
    input: { product_ids: input.product_ids }
  });

  const preferredCurrency = input.currency;
  const byProduct = new Map();

  for (const row of rows) {
    const existing = byProduct.get(row.product_id);
    if (!existing) {
      byProduct.set(row.product_id, row);
      continue;
    }
    // Prefer the row whose currency matches the caller's preference.
    if (preferredCurrency && row.currency === preferredCurrency && existing.currency !== preferredCurrency) {
      byProduct.set(row.product_id, row);
    }
  }

  return [...byProduct.values()].map(p => ({ ...p, cent_amount: Number(p.cent_amount) }));
};

module.exports = listPricesService;
