const {
  getCartService,
  clearCartService
} = require("../../modules/cart/services");

function CartApiRepo() {
  // DISTRIBUTED_SEAM
  async function getCart({ input, fastify }) {
    return getCartService({ fastify, input });
  }

  // DISTRIBUTED_SEAM — accepts trx so checkout flow can clear cart in same transaction
  async function clearCart({ input, fastify, trx }) {
    return clearCartService({ fastify, input, trx });
  }

  return { getCart, clearCart };
}

module.exports = { CartApiRepo };
