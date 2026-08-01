const { UserRepo } = require("../../../repository/database");
const { USER } = require("../../../repository/database/model");
const { ResourceNotFoundError } = require("../../../commons/errors");

const getMeService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { getUser } = UserRepo();
  const user = await getUser.call(knex, {
    input: { filters: { where: { [USER.COLUMNS.USER_ID]: input.user_id } } }
  });
  if (!user) throw ResourceNotFoundError({ message: "User not found" });
  return {
    user_id: user.user_id,
    phone_number: user.phone_number,
    name: user.name,
    role: user.role,
    status: user.status
  };
};

module.exports = getMeService;
