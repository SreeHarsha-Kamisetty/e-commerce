const { logQuery } = require("../../commons/utils/common");
const { PAYMENT, ENTITY_STATUS } = require("./model");

function PaymentRepo() {
  async function createPayment({ input, trx }) {
    const knex = trx || this;
    const query = knex(PAYMENT.NAME).returning("*").insert(input);
    logQuery({ query, context: "Create Payment" });
    const [row] = await query;
    return row;
  }

  async function getPayment({ input }) {
    const knex = this;
    const { filters = {} } = input;
    const query = knex(PAYMENT.NAME).select("*");
    if (filters.where) query.where(filters.where);
    query.whereNot(PAYMENT.COLUMNS.STATUS, ENTITY_STATUS.DELETED);
    logQuery({ query, context: "Get Payment" });
    const [row] = await query;
    return row;
  }

  return { createPayment, getPayment };
}

module.exports = { PaymentRepo };
