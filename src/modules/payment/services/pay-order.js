const { randomUUID } = require("crypto");
const { PaymentRepo } = require("../../../repository/database");
const {
  ENTITY_STATUS,
  PAYMENT_STATE,
  ORDER_PAYMENT_STATUS
} = require("../../../repository/database/model");
const { getAuditTimestamps } = require("../../../commons/mappers/audit-mapper");
const { OrderApiRepo } = require("../../../repository/api/order");
const { InvoiceApiRepo } = require("../../../repository/api/invoice");
const { ResourceNotFoundError, ActionNotAllowedError, AuthorisationError } =
  require("../../../commons/errors");

const stubProviderCharge = ({ order_id, method }) => {
  // Stub: always succeeds. Real impl would call Stripe/Razorpay/etc.
  return { provider_ref: `stub_${method}_${randomUUID()}`, success: true, order_id };
};

const payOrderService = async ({ fastify, input }) => {
  const { knex } = fastify;

  const { getOrder, markOrderPaid } = OrderApiRepo();
  const order = await getOrder({ fastify, input: { order_id: input.order_id } });
  if (!order) throw ResourceNotFoundError({ message: "Order not found" });
  if (order.customer_id !== input.customer_id) throw AuthorisationError();
  if (order.payment_status === ORDER_PAYMENT_STATUS.PAID) {
    throw ActionNotAllowedError({ message: "Order already paid" });
  }

  const charge = stubProviderCharge({ order_id: input.order_id, method: input.method });
  const audit = getAuditTimestamps();

  const result = await knex.transaction(async trx => {
    const { createPayment } = PaymentRepo();
    const payment = await createPayment({
      input: {
        order_id: input.order_id,
        customer_id: input.customer_id,
        currency: order.currency,
        cent_amount: order.total_cent_amount,
        method: input.method,
        provider_ref: charge.provider_ref,
        payment_state: charge.success ? PAYMENT_STATE.SUCCEEDED : PAYMENT_STATE.FAILED,
        status: ENTITY_STATUS.ACTIVE,
        created_at: audit.created_at,
        last_modified_at: audit.last_modified_at,
        created_by: input.customer_id,
        last_modified_by: input.customer_id
      },
      trx
    });

    if (!charge.success) return { payment, invoice: null };

    await markOrderPaid({
      fastify,
      input: { order_id: input.order_id, customer_id: input.customer_id },
      trx
    });

    const { createInvoice } = InvoiceApiRepo();
    const invoice = await createInvoice({
      fastify,
      input: {
        order_id: input.order_id,
        customer_id: input.customer_id,
        currency: order.currency,
        total_cent_amount: order.total_cent_amount
      },
      trx
    });

    return { payment, invoice };
  });

  return {
    payment_id: result.payment.payment_id,
    order_id: result.payment.order_id,
    payment_state: result.payment.payment_state,
    method: result.payment.method,
    currency: result.payment.currency,
    cent_amount: Number(result.payment.cent_amount),
    provider_ref: result.payment.provider_ref,
    invoice: result.invoice
      ? {
          invoice_id: result.invoice.invoice_id,
          invoice_number: result.invoice.invoice_number
        }
      : null
  };
};

module.exports = payOrderService;
