const { OrderRepo } = require("../../../repository/database");
const { ORDER } = require("../../../repository/database/model");
const { ResourceNotFoundError, AuthorisationError } =
  require("../../../commons/errors");

const getOrderService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { getOrder, listOrderItems } = OrderRepo();
  const order = await getOrder.call(knex, {
    input: { filters: { where: { [ORDER.COLUMNS.ORDER_ID]: input.order_id } } }
  });
  if (!order) throw ResourceNotFoundError({ message: "Order not found" });
  if (input.customer_id && order.customer_id !== input.customer_id) throw AuthorisationError();
  const items = await listOrderItems.call(knex, { input: { order_id: order.order_id } });
  return {
    order_id: order.order_id,
    customer_id: order.customer_id,
    currency: order.currency,
    total_cent_amount: Number(order.total_cent_amount),
    payment_status: order.payment_status,
    created_at: order.created_at,
    items: items.map(it => ({
      order_item_id: it.order_item_id,
      product_id: it.product_id,
      product_name: it.product_name,
      quantity: it.quantity,
      unit_cent_amount: Number(it.unit_cent_amount),
      currency: it.currency,
      line_cent_amount: Number(it.line_cent_amount)
    }))
  };
};

module.exports = getOrderService;
