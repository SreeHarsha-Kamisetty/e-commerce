const { UserRepo } = require("../../../repository/database");
const { USER } = require("../../../repository/database/model");

const listUsersService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { listUsers, countUsers } = UserRepo();
  const filters = input.role ? { where: { [USER.COLUMNS.ROLE]: input.role } } : {};
  const limit = input.limit ?? 50;
  const offset = input.offset ?? 0;
  const [items, total] = await Promise.all([
    listUsers.call(knex, { input: { filters, limit, offset } }),
    countUsers.call(knex, { input: { filters } })
  ]);
  return {
    items: items.map(u => ({
      user_id: u.user_id,
      phone_number: u.phone_number,
      name: u.name,
      role: u.role,
      status: u.status,
      created_at: u.created_at
    })),
    limit,
    offset,
    total
  };
};

module.exports = listUsersService;
