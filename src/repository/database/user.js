const { logQuery } = require("../../commons/utils/common");
const { USER, ENTITY_STATUS } = require("./model");

function UserRepo() {
  async function getUser({ input = {} }) {
    const knex = this;
    const { filters = {}, fieldsToReturn = "*", includeDeleted = false } = input;
    const { where: whereClause } = filters;
    const query = knex(USER.NAME).select(fieldsToReturn);
    if (whereClause) query.where(whereClause);
    if (!includeDeleted) query.whereNot(USER.COLUMNS.STATUS, ENTITY_STATUS.DELETED);
    logQuery({ query, context: "Get User" });
    const [user] = await query;
    return user;
  }

  async function listUsers({ input = {} }) {
    const knex = this;
    const { filters = {}, limit = 50, offset = 0 } = input;
    const query = knex(USER.NAME)
      .select("*")
      .whereNot(USER.COLUMNS.STATUS, ENTITY_STATUS.DELETED)
      .orderBy(USER.COLUMNS.CREATED_AT, "desc")
      .limit(limit)
      .offset(offset);
    if (filters.where) query.where(filters.where);
    logQuery({ query, context: "List Users" });
    return query;
  }

  async function countUsers({ input = {} }) {
    const knex = this;
    const { filters = {} } = input;
    const query = knex(USER.NAME)
      .count({ count: "*" })
      .whereNot(USER.COLUMNS.STATUS, ENTITY_STATUS.DELETED);
    if (filters.where) query.where(filters.where);
    logQuery({ query, context: "Count Users" });
    const [row] = await query;
    return Number(row.count);
  }

  async function createUser({ input }) {
    const knex = this;
    const query = knex(USER.NAME).returning("*").insert(input);
    logQuery({ query, context: "Create User" });
    const [createdUser] = await query;
    return createdUser;
  }

  async function updateUser({ input = {} }) {
    const knex = this;
    const { filters = {}, update } = input;
    const query = knex(USER.NAME).returning("*").update(update);
    if (filters.where) query.where(filters.where);
    logQuery({ query, context: "Update User" });
    const [updatedUser] = await query;
    return updatedUser;
  }

  return { getUser, listUsers, countUsers, createUser, updateUser };
}

module.exports = { UserRepo };
