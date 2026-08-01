const bcrypt = require("bcryptjs");
const { UserRepo } = require("../../../repository/database");
const { USER, ENTITY_STATUS } = require("../../../repository/database/model");
const { InvalidCredentialsError } = require("../../../commons/errors");
const { issueToken } = require("../../../commons/utils/jwt-auth");

const loginUserService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { getUser } = UserRepo();

  const user = await getUser.call(knex, {
    input: { filters: { where: { [USER.COLUMNS.PHONE_NUMBER]: input.phone_number } } }
  });
  if (!user) throw InvalidCredentialsError();
  if (user.status !== ENTITY_STATUS.ACTIVE) throw InvalidCredentialsError();

  const ok = await bcrypt.compare(input.password, user.password_hash);
  if (!ok) throw InvalidCredentialsError();

  const access_token = issueToken({
    fastify,
    payload: {
      user_id: user.user_id,
      phone_number: user.phone_number,
      role: user.role
    }
  });

  return {
    user_id: user.user_id,
    phone_number: user.phone_number,
    role: user.role,
    access_token
  };
};

module.exports = loginUserService;
