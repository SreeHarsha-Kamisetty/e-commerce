const { CartRepo } = require("../../../repository/database");
const { getAuditTimestamps } = require("../../../commons/mappers/audit-mapper");
const { ensureOpenCart, buildCartView } = require("./_helpers");

const removeFromCartService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const cart = await ensureOpenCart({ fastify, customer_id: input.customer_id });
  const { deleteCartItem, listCartItems } = CartRepo();
  const audit = getAuditTimestamps();
  await deleteCartItem.call(knex, {
    input: {
      cart_id: cart.cart_id,
      product_id: input.product_id,
      last_modified_at: audit.last_modified_at,
      last_modified_by: input.customer_id
    }
  });
  const items = await listCartItems.call(knex, { input: { cart_id: cart.cart_id } });
  return buildCartView({ cart, items });
};

module.exports = removeFromCartService;
