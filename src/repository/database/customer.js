const { logQuery } = require("../../commons/utils/common");
const { CUSTOMER, ENTITY_STATUS } = require("./model");

function CustomerRepo() {
  async function createCustomer({ input }) {
    const knex = this;
    const query = knex(CUSTOMER.NAME).returning("*").insert(input);
    logQuery({ query, context: "Create Customer" });
    const [row] = await query;
    return row;
  }

  async function getCustomer({ input = {} }) {
    const knex = this;
    const { filters = {}, fieldsToReturn = "*" } = input;
    const query = knex(CUSTOMER.NAME).select(fieldsToReturn);
    if (filters.where) query.where(filters.where);
    query.whereNot(CUSTOMER.COLUMNS.STATUS, ENTITY_STATUS.DELETED);
    logQuery({ query, context: "Get Customer" });
    const [row] = await query;
    return row;
  }

  return { createCustomer, getCustomer };
}

module.exports = { CustomerRepo };
