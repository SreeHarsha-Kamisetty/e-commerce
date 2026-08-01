const { logQuery } = require("../../commons/utils/common");
const { PRODUCT, ENTITY_STATUS } = require("./model");

function ProductRepo() {
  async function createProduct({ input }) {
    const knex = this;
    const query = knex(PRODUCT.NAME).returning("*").insert(input);
    logQuery({ query, context: "Create Product" });
    const [row] = await query;
    return row;
  }

  async function getProduct({ input = {} }) {
    const knex = this;
    const { filters = {} } = input;
    const query = knex(PRODUCT.NAME).select("*");
    if (filters.where) query.where(filters.where);
    query.whereNot(`${PRODUCT.NAME}.${PRODUCT.COLUMNS.STATUS}`, ENTITY_STATUS.DELETED);
    logQuery({ query, context: "Get Product" });
    const [row] = await query;
    return row;
  }

  async function listProducts({ input = {} }) {
    const knex = this;
    const { filters = {}, search, limit = 20, offset = 0 } = input;
    const query = knex(PRODUCT.NAME).select("*");
    if (filters.where) query.where(filters.where);
    if (filters.whereIn?.columns && filters.whereIn?.values) {
      query.whereIn(filters.whereIn.columns, filters.whereIn.values);
    }
    if (search) {
      query.where(builder =>
        builder
          .whereILike(PRODUCT.COLUMNS.NAME, `%${search}%`)
          .orWhereILike(PRODUCT.COLUMNS.DESCRIPTION, `%${search}%`)
          .orWhereILike(PRODUCT.COLUMNS.BRAND, `%${search}%`)
          .orWhereILike(PRODUCT.COLUMNS.CATEGORY, `%${search}%`)
      );
    }
    query
      .whereNot(PRODUCT.COLUMNS.STATUS, ENTITY_STATUS.DELETED)
      .orderBy(PRODUCT.COLUMNS.CREATED_AT, "desc")
      .limit(limit)
      .offset(offset);
    logQuery({ query, context: "List Products" });
    return query;
  }

  return { createProduct, getProduct, listProducts };
}

module.exports = { ProductRepo };
