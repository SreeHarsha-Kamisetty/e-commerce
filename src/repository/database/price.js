const { logQuery } = require("../../commons/utils/common");
const { PRICE, ENTITY_STATUS } = require("./model");

function PriceRepo() {
  async function upsertPrice({ input }) {
    const knex = this;
    const { audit, updated_audit, ...price } = input;
    const query = knex(PRICE.NAME)
      .returning("*")
      .insert({ ...price, ...audit })
      .onConflict([PRICE.COLUMNS.PRODUCT_ID, PRICE.COLUMNS.CURRENCY])
      .merge({ ...price, ...updated_audit });
    logQuery({ query, context: "Upsert Price" });
    const [row] = await query;
    return row;
  }

  async function getPrice({ input = {} }) {
    const knex = this;
    const { filters = {} } = input;
    const query = knex(PRICE.NAME).select("*");
    if (filters.where) query.where(filters.where);
    query.whereNot(PRICE.COLUMNS.STATUS, ENTITY_STATUS.DELETED);
    logQuery({ query, context: "Get Price" });
    const [row] = await query;
    return row;
  }

  async function listPricesForProducts({ input = {} }) {
    const knex = this;
    const { product_ids = [], currency } = input;
    if (!product_ids.length) return [];
    const query = knex(PRICE.NAME)
      .select("*")
      .whereIn(PRICE.COLUMNS.PRODUCT_ID, product_ids)
      .whereNot(PRICE.COLUMNS.STATUS, ENTITY_STATUS.DELETED);
    if (currency) query.where(PRICE.COLUMNS.CURRENCY, currency);
    logQuery({ query, context: "List Prices For Products" });
    return query;
  }

  return { upsertPrice, getPrice, listPricesForProducts };
}

module.exports = { PriceRepo };
