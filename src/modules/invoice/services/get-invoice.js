const { InvoiceRepo } = require("../../../repository/database");
const { INVOICE } = require("../../../repository/database/model");
const { ResourceNotFoundError, AuthorisationError } =
  require("../../../commons/errors");
const { OrderApiRepo } = require("../../../repository/api/order");

const buildInvoiceView = ({ invoice, order }) => ({
  invoice_id: invoice.invoice_id,
  invoice_number: invoice.invoice_number,
  order_id: invoice.order_id,
  customer_id: invoice.customer_id,
  currency: invoice.currency,
  total_cent_amount: Number(invoice.total_cent_amount),
  issued_at: invoice.issued_at,
  order: order
    ? {
        order_id: order.order_id,
        payment_status: order.payment_status,
        items: order.items
      }
    : null
});

const getInvoiceService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { getInvoice } = InvoiceRepo();
  const where = {};
  if (input.invoice_id) where[INVOICE.COLUMNS.INVOICE_ID] = input.invoice_id;
  if (input.order_id) where[INVOICE.COLUMNS.ORDER_ID] = input.order_id;
  const invoice = await getInvoice.call(knex, { input: { filters: { where } } });
  if (!invoice) throw ResourceNotFoundError({ message: "Invoice not found" });
  if (input.customer_id && invoice.customer_id !== input.customer_id) throw AuthorisationError();

  const { getOrder } = OrderApiRepo();
  const order = await getOrder({ fastify, input: { order_id: invoice.order_id } });
  return buildInvoiceView({ invoice, order });
};

module.exports = getInvoiceService;
