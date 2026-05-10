const fp = require("fastify-plugin");
const knex = require("knex");
const setupPaginator = require("./paginator");
const { connectionCheck } = require("../../../commons/utils/common");

const knexPlugin = async (fastify, options) => {
  try {
    const { skipConnectionCheck = false, ...knexOptions } = options;
    const db = knex({ ...knexOptions });
    setupPaginator(db);
    if (!skipConnectionCheck) {
      await connectionCheck(db);
    }
    fastify.decorate("knex", db);
  } catch (e) {
    fastify.log.error(`DB connection failed`);
    throw Error(`Connection Failed ${e}`);
  }
};

module.exports = fp(knexPlugin);
