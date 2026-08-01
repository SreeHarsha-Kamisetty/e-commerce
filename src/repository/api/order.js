const {
  getOrderService,
  markOrderPaidService
} = require("../../modules/order/services");

function OrderApiRepo() {
  // DISTRIBUTED_SEAM
  async function getOrder({ input, fastify }) {
    return getOrderService({ fastify, input });
  }

  // DISTRIBUTED_SEAM — payment service marks order paid in the payment transaction
  async function markOrderPaid({ input, fastify, trx }) {
    return markOrderPaidService({ fastify, input, trx });
  }

  return { getOrder, markOrderPaid };
}

module.exports = { OrderApiRepo };
