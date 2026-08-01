const { logQuery } = require("../../commons/utils/common");
const { INVOICE, ENTITY_STATUS } = require("./model");

function InvoiceRepo() {
  async function createInvoice({ input, trx }) {
    const knex = trx || this;
    const query = knex(INVOICE.NAME).returning("*").insert(input);
    logQuery({ query, context: "Create Invoice" });
    const [row] = await query;
    return row;
  }

  async function getInvoice({ input }) {
    const knex = this;
    const { filters = {} } = input;
    const query = knex(INVOICE.NAME).select("*");
    if (filters.where) query.where(filters.where);
    query.whereNot(INVOICE.COLUMNS.STATUS, ENTITY_STATUS.DELETED);
    logQuery({ query, context: "Get Invoice" });
    const [row] = await query;
    return row;
  }

  return { createInvoice, getInvoice };
}

module.exports = { InvoiceRepo };
