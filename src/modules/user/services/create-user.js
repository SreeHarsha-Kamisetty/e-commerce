const { UserRepo } = require("../../../repository/database");
const { mapUserToDb } = require("../mappers/user");

const createUserService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { createUser } = UserRepo();
  const mappedUser = mapUserToDb({ user: input });
  const user = await createUser.call(knex, { input: mappedUser });
  return user;
};

module.exports = createUserService;
