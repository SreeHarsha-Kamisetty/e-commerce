const { logQuery } = require("../../commons/utils/common");
const { ORDER, ORDER_ITEM, ENTITY_STATUS } = require("./model");

function OrderRepo() {
  async function createOrder({ input, trx }) {
    const knex = trx || this;
    const query = knex(ORDER.NAME).returning("*").insert(input);
    logQuery({ query, context: "Create Order" });
    const [row] = await query;
    return row;
  }

  async function createOrderItems({ input, trx }) {
    const knex = trx || this;
    if (!input.length) return [];
    const query = knex(ORDER_ITEM.NAME).returning("*").insert(input);
    logQuery({ query, context: "Create Order Items" });
    return query;
  }

  async function updateOrder({ input, trx }) {
    const knex = trx || this;
    const { filters = {}, update } = input;
    const query = knex(ORDER.NAME).update(update).returning("*");
    if (filters.where) query.where(filters.where);
    logQuery({ query, context: "Update Order" });
    const [row] = await query;
    return row;
  }

  async function getOrder({ input }) {
    const knex = this;
    const { filters = {} } = input;
    const query = knex(ORDER.NAME).select("*");
    if (filters.where) query.where(filters.where);
    query.whereNot(ORDER.COLUMNS.STATUS, ENTITY_STATUS.DELETED);
    logQuery({ query, context: "Get Order" });
    const [row] = await query;
    return row;
  }

  async function listOrderItems({ input }) {
    const knex = this;
    const query = knex(ORDER_ITEM.NAME)
      .select("*")
      .where(ORDER_ITEM.COLUMNS.ORDER_ID, input.order_id)
      .whereNot(ORDER_ITEM.COLUMNS.STATUS, ENTITY_STATUS.DELETED);
    logQuery({ query, context: "List Order Items" });
    return query;
  }

  async function listOrdersByCustomer({ input }) {
    const knex = this;
    const { customer_id, limit = 20, offset = 0 } = input;
    const query = knex(ORDER.NAME)
      .select("*")
      .where(ORDER.COLUMNS.CUSTOMER_ID, customer_id)
      .whereNot(ORDER.COLUMNS.STATUS, ENTITY_STATUS.DELETED)
      .orderBy(ORDER.COLUMNS.CREATED_AT, "desc")
      .limit(limit)
      .offset(offset);
    logQuery({ query, context: "List Orders By Customer" });
    return query;
  }

  return {
    createOrder,
    createOrderItems,
    updateOrder,
    getOrder,
    listOrderItems,
    listOrdersByCustomer
  };
}

module.exports = { OrderRepo };
