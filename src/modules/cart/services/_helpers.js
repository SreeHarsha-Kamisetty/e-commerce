const { CartRepo } = require("../../../repository/database");
const { CART_STATUS } = require("../../../repository/database/model");
const { getAuditTimestamps } = require("../../../commons/mappers/audit-mapper");

const ensureOpenCart = async ({ fastify, customer_id }) => {
  const { knex } = fastify;
  const { getOpenCartByCustomer, createCart } = CartRepo();
  const existing = await getOpenCartByCustomer.call(knex, { input: { customer_id } });
  if (existing) return existing;
  const audit = getAuditTimestamps();
  return createCart.call(knex, {
    input: {
      customer_id,
      status: CART_STATUS.OPEN,
      created_at: audit.created_at,
      last_modified_at: audit.last_modified_at,
      created_by: customer_id,
      last_modified_by: customer_id
    }
  });
};

const buildCartView = ({ cart, items }) => {
  const totals = items.reduce(
    (acc, it) => {
      const line = Number(it.unit_cent_amount) * it.quantity;
      acc.cent_amount += line;
      acc.currency = it.currency;
      acc.item_count += it.quantity;
      return acc;
    },
    { cent_amount: 0, currency: null, item_count: 0 }
  );
  return {
    cart_id: cart.cart_id,
    customer_id: cart.customer_id,
    status: cart.status,
    items: items.map(it => ({
      cart_item_id: it.cart_item_id,
      product_id: it.product_id,
      quantity: it.quantity,
      unit_cent_amount: Number(it.unit_cent_amount),
      currency: it.currency,
      line_cent_amount: Number(it.unit_cent_amount) * it.quantity
    })),
    totals
  };
};

module.exports = { ensureOpenCart, buildCartView };
