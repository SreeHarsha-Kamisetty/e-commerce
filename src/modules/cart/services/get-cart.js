const { CartRepo } = require("../../../repository/database");
const { ensureOpenCart, buildCartView } = require("./_helpers");

const getCartService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const cart = await ensureOpenCart({ fastify, customer_id: input.customer_id });
  const { listCartItems } = CartRepo();
  const items = await listCartItems.call(knex, { input: { cart_id: cart.cart_id } });
  return buildCartView({ cart, items });
};

module.exports = getCartService;
