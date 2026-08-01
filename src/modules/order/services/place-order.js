const { OrderRepo, CartRepo, ProductRepo } = require("../../../repository/database");
const {
  ORDER_PAYMENT_STATUS,
  ENTITY_STATUS,
  CART_STATUS,
  PRODUCT
} = require("../../../repository/database/model");
const { getAuditTimestamps } = require("../../../commons/mappers/audit-mapper");
const { ActionNotAllowedError, ResourceNotFoundError } =
  require("../../../commons/errors");
const { CartApiRepo } = require("../../../repository/api/cart");

const placeOrderService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { getCart } = CartApiRepo();
  const cartView = await getCart({ fastify, input: { customer_id: input.customer_id } });

  if (!cartView.items.length) {
    throw ActionNotAllowedError({ message: "Cart is empty" });
  }

  const { listProducts } = ProductRepo();
  const productRows = await listProducts.call(knex, {
    input: {
      filters: {
        whereIn: { columns: PRODUCT.COLUMNS.PRODUCT_ID, values: cartView.items.map(i => i.product_id) }
      },
      limit: cartView.items.length
    }
  });
  const productById = new Map(productRows.map(p => [p.product_id, p]));
  for (const it of cartView.items) {
    if (!productById.get(it.product_id)) {
      throw ResourceNotFoundError({ message: `Product ${it.product_id} not found` });
    }
  }

  const audit = getAuditTimestamps();
  const result = await knex.transaction(async trx => {
    const { createOrder, createOrderItems } = OrderRepo();
    const { clearCart, updateCart } = CartRepo();

    const order = await createOrder({
      input: {
        customer_id: input.customer_id,
        currency: cartView.totals.currency,
        total_cent_amount: cartView.totals.cent_amount,
        payment_status: ORDER_PAYMENT_STATUS.PENDING,
        status: ENTITY_STATUS.ACTIVE,
        created_at: audit.created_at,
        last_modified_at: audit.last_modified_at,
        created_by: input.customer_id,
        last_modified_by: input.customer_id
      },
      trx
    });

    const orderItems = cartView.items.map(it => ({
      order_id: order.order_id,
      product_id: it.product_id,
      product_name: productById.get(it.product_id).name,
      quantity: it.quantity,
      unit_cent_amount: it.unit_cent_amount,
      currency: it.currency,
      line_cent_amount: it.line_cent_amount,
      status: ENTITY_STATUS.ACTIVE,
      created_at: audit.created_at,
      last_modified_at: audit.last_modified_at,
      created_by: input.customer_id,
      last_modified_by: input.customer_id
    }));
    const items = await createOrderItems({ input: orderItems, trx });

    await clearCart.call(knex, {
      input: {
        cart_id: cartView.cart_id,
        last_modified_at: audit.last_modified_at,
        last_modified_by: input.customer_id
      },
      trx
    });

    await updateCart.call(knex, {
      input: {
        filters: { where: { cart_id: cartView.cart_id } },
        update: {
          status: CART_STATUS.CHECKED_OUT,
          last_modified_at: audit.last_modified_at,
          last_modified_by: input.customer_id
        }
      },
      trx
    });

    return { order, items };
  });

  return {
    order_id: result.order.order_id,
    customer_id: result.order.customer_id,
    currency: result.order.currency,
    total_cent_amount: Number(result.order.total_cent_amount),
    payment_status: result.order.payment_status,
    items: result.items.map(it => ({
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

module.exports = placeOrderService;
