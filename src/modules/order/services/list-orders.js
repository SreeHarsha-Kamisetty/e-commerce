const { OrderRepo } = require("../../../repository/database");

const listOrdersService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { listOrdersByCustomer } = OrderRepo();
  const rows = await listOrdersByCustomer.call(knex, {
    input: {
      customer_id: input.customer_id,
      limit: input.limit ?? 20,
      offset: input.offset ?? 0
    }
  });
  return {
    items: rows.map(o => ({
      order_id: o.order_id,
      currency: o.currency,
      total_cent_amount: Number(o.total_cent_amount),
      payment_status: o.payment_status,
      created_at: o.created_at
    })),
    limit: input.limit ?? 20,
    offset: input.offset ?? 0
  };
};

module.exports = listOrdersService;
