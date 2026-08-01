const { logQuery } = require("../../commons/utils/common");
const { CART, CART_ITEM, ENTITY_STATUS, CART_STATUS } = require("./model");

function CartRepo() {
  async function getOpenCartByCustomer({ input }) {
    const knex = this;
    const query = knex(CART.NAME)
      .select("*")
      .where(CART.COLUMNS.CUSTOMER_ID, input.customer_id)
      .where(CART.COLUMNS.STATUS, CART_STATUS.OPEN);
    logQuery({ query, context: "Get Open Cart" });
    const [row] = await query;
    return row;
  }

  async function createCart({ input, trx }) {
    const knex = trx || this;
    const query = knex(CART.NAME).returning("*").insert(input);
    logQuery({ query, context: "Create Cart" });
    const [row] = await query;
    return row;
  }

  async function updateCart({ input, trx }) {
    const knex = trx || this;
    const { filters = {}, update } = input;
    const query = knex(CART.NAME).update(update).returning("*");
    if (filters.where) query.where(filters.where);
    logQuery({ query, context: "Update Cart" });
    const [row] = await query;
    return row;
  }

  async function listCartItems({ input }) {
    const knex = this;
    const query = knex(CART_ITEM.NAME)
      .select("*")
      .where(CART_ITEM.COLUMNS.CART_ID, input.cart_id)
      .whereNot(CART_ITEM.COLUMNS.STATUS, ENTITY_STATUS.DELETED);
    logQuery({ query, context: "List Cart Items" });
    return query;
  }

  async function upsertCartItem({ input, trx }) {
    const knex = trx || this;
    const { audit, updated_audit, ...item } = input;
    const query = knex(CART_ITEM.NAME)
      .returning("*")
      .insert({ ...item, ...audit })
      .onConflict([CART_ITEM.COLUMNS.CART_ID, CART_ITEM.COLUMNS.PRODUCT_ID])
      .merge({
        quantity: item.quantity,
        unit_cent_amount: item.unit_cent_amount,
        currency: item.currency,
        status: ENTITY_STATUS.ACTIVE,
        ...updated_audit
      });
    logQuery({ query, context: "Upsert Cart Item" });
    const [row] = await query;
    return row;
  }

  async function deleteCartItem({ input, trx }) {
    const knex = trx || this;
    const query = knex(CART_ITEM.NAME)
      .update({
        status: ENTITY_STATUS.DELETED,
        last_modified_at: input.last_modified_at,
        last_modified_by: input.last_modified_by
      })
      .where(CART_ITEM.COLUMNS.CART_ID, input.cart_id)
      .where(CART_ITEM.COLUMNS.PRODUCT_ID, input.product_id);
    logQuery({ query, context: "Delete Cart Item" });
    return query;
  }

  async function clearCart({ input, trx }) {
    const knex = trx || this;
    const query = knex(CART_ITEM.NAME)
      .update({
        status: ENTITY_STATUS.DELETED,
        last_modified_at: input.last_modified_at,
        last_modified_by: input.last_modified_by
      })
      .where(CART_ITEM.COLUMNS.CART_ID, input.cart_id);
    logQuery({ query, context: "Clear Cart" });
    return query;
  }

  return {
    getOpenCartByCustomer,
    createCart,
    updateCart,
    listCartItems,
    upsertCartItem,
    deleteCartItem,
    clearCart
  };
}

module.exports = { CartRepo };
