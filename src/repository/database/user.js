const { logQuery } = require("../../commons/utils/common");
const { USER } = require("./model");

function UserRepo() {
  async function getUser({ input = {} }) {
    const knex = this;
    const { filters = {}, fieldsToReturn = "*" } = input;
    const { where: whereClause } = filters;
    const query = knex(USER.NAME).select(fieldsToReturn);
    if (whereClause) {
      query.where(whereClause);
    }
    logQuery({ query, context: "Get User" });
    const [user] = await query;
    return user;
  }

  async function createUser({ input }) {
    const knex = this;
    const { audit, updated_audit, ...user } = input;
    const query = knex(USER.NAME)
      .returning("*")
      .insert({ ...user, ...audit })
      .onConflict(USER.COLUMNS.PHONE_NUMBER)
      .merge({ ...user, ...updated_audit });
    logQuery({ query, context: "Create User" });
    const [createdUser] = await query;
    return createdUser;
  }

  async function updateUser({ input = {} }) {
    const knex = this;
    const { user, filters = {} } = input;
    const { where: whereClause } = filters;
    const query = knex(USER.NAME).returning("*").update(user);
    if (whereClause) {
      query.where(whereClause);
    }
    logQuery({ query, context: "Update User" });
    const [updatedUser] = await query;
    return updatedUser;
  }

  // eslint-disable-next-line complexity
  async function deleteUser({ input = {} }) {
    const knex = this;
    const { filters = {} } = input;
    const { where: whereClause, whereIn: whereInClause } = filters;
    const query = knex(USER.NAME).delete();
    if (whereClause) {
      query.where(whereClause);
    }
    if (whereInClause?.columns && whereInClause?.values) {
      query.whereIn(whereInClause.columns, whereInClause.values);
    }
    logQuery({ query, context: "Delete User" });
    const deletedUser = await query;
    return deletedUser;
  }

  return {
    getUser,
    createUser,
    updateUser,
    deleteUser
  };
}

module.exports = { UserRepo };
