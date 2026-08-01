const { OrderRepo } = require("../../../repository/database");
const { ORDER, ORDER_PAYMENT_STATUS } = require("../../../repository/database/model");
const { getAuditTimestamps } = require("../../../commons/mappers/audit-mapper");

const markOrderPaidService = async ({ fastify, input, trx }) => {
  const { knex } = fastify;
  const { updateOrder } = OrderRepo();
  const audit = getAuditTimestamps();
  return updateOrder.call(knex, {
    input: {
      filters: { where: { [ORDER.COLUMNS.ORDER_ID]: input.order_id } },
      update: {
        payment_status: ORDER_PAYMENT_STATUS.PAID,
        last_modified_at: audit.last_modified_at,
        last_modified_by: input.customer_id || "system"
      }
    },
    trx
  });
};

module.exports = markOrderPaidService;
