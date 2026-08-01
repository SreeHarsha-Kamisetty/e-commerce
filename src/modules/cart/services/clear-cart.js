const { CartRepo } = require("../../../repository/database");
const { CART_STATUS } = require("../../../repository/database/model");
const { getAuditTimestamps } = require("../../../commons/mappers/audit-mapper");
const { ensureOpenCart, buildCartView } = require("./_helpers");

const clearCartService = async ({ fastify, input, trx }) => {
  const { knex } = fastify;
  const cart = await ensureOpenCart({ fastify, customer_id: input.customer_id });
  const { clearCart, updateCart, listCartItems } = CartRepo();
  const audit = getAuditTimestamps();

  await clearCart.call(knex, {
    input: {
      cart_id: cart.cart_id,
      last_modified_at: audit.last_modified_at,
      last_modified_by: input.customer_id
    },
    trx
  });

  if (input.mark_checked_out) {
    await updateCart.call(knex, {
      input: {
        filters: { where: { cart_id: cart.cart_id } },
        update: {
          status: CART_STATUS.CHECKED_OUT,
          last_modified_at: audit.last_modified_at,
          last_modified_by: input.customer_id
        }
      },
      trx
    });
  }

  const items = await listCartItems.call(knex, { input: { cart_id: cart.cart_id } });
  return buildCartView({ cart, items });
};

module.exports = clearCartService;
