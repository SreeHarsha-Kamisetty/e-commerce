const bcrypt = require("bcryptjs");
const { UserRepo } = require("../../../repository/database");
const { USER } = require("../../../repository/database/model");
const { ResourceNotFoundError } = require("../../../commons/errors");
const { getCurrentTimestamp } = require("../../../commons/mappers/audit-mapper");

const updateUserService = async ({ fastify, input, actor }) => {
  const { knex } = fastify;
  const { getUser, updateUser } = UserRepo();

  const existing = await getUser.call(knex, {
    input: { filters: { where: { [USER.COLUMNS.USER_ID]: input.user_id } } }
  });
  if (!existing) throw ResourceNotFoundError({ message: "User not found" });

  const update = {
    last_modified_at: getCurrentTimestamp(),
    last_modified_by: actor.phone_number || "system"
  };
  if (input.name !== undefined) update.name = input.name;
  if (input.phone_number !== undefined) update.phone_number = input.phone_number;
  if (input.role !== undefined) update.role = input.role;
  if (input.status !== undefined) update.status = input.status;
  if (input.password !== undefined) update.password_hash = await bcrypt.hash(input.password, 10);

  const updated = await updateUser.call(knex, {
    input: { filters: { where: { [USER.COLUMNS.USER_ID]: input.user_id } }, update }
  });

  return {
    user_id: updated.user_id,
    phone_number: updated.phone_number,
    name: updated.name,
    role: updated.role,
    status: updated.status
  };
};

module.exports = updateUserService;
