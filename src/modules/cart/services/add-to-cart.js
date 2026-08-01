const { CartRepo } = require("../../../repository/database");
const { ENTITY_STATUS } = require("../../../repository/database/model");
const { getAuditTimestamps } = require("../../../commons/mappers/audit-mapper");
const { PriceApiRepo } = require("../../../repository/api/price");
const { CatalogApiRepo } = require("../../../repository/api/catalog");
const { ResourceNotFoundError } = require("../../../commons/errors");
const { ensureOpenCart, buildCartView } = require("./_helpers");

const addToCartService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const currency = input.currency || "USD";

  const { getProduct } = CatalogApiRepo();
  const product = await getProduct({ fastify, input: { product_id: input.product_id } });
  if (!product) throw ResourceNotFoundError({ message: "Product not found" });

  const { listPrices } = PriceApiRepo();
  const prices = await listPrices({
    fastify,
    input: { product_ids: [input.product_id], currency }
  });
  if (!prices.length) throw ResourceNotFoundError({ message: "Price not set for product" });
  const price = prices[0];

  const cart = await ensureOpenCart({ fastify, customer_id: input.customer_id });

  const { upsertCartItem, listCartItems } = CartRepo();
  const audit = getAuditTimestamps();
  await upsertCartItem.call(knex, {
    input: {
      cart_id: cart.cart_id,
      product_id: input.product_id,
      quantity: input.quantity,
      unit_cent_amount: price.cent_amount,
      currency: price.currency,
      status: ENTITY_STATUS.ACTIVE,
      audit: {
        created_at: audit.created_at,
        last_modified_at: audit.last_modified_at,
        created_by: input.customer_id,
        last_modified_by: input.customer_id
      },
      updated_audit: {
        last_modified_at: audit.last_modified_at,
        last_modified_by: input.customer_id
      }
    }
  });

  const items = await listCartItems.call(knex, { input: { cart_id: cart.cart_id } });
  return buildCartView({ cart, items });
};

module.exports = addToCartService;
