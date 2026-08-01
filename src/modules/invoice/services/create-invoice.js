const { InvoiceRepo } = require("../../../repository/database");
const { ENTITY_STATUS } = require("../../../repository/database/model");
const { getAuditTimestamps, getCurrentTimestamp } =
  require("../../../commons/mappers/audit-mapper");

const generateInvoiceNumber = () => {
  const ts = Date.now();
  const rand = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");
  return `INV-${ts}-${rand}`;
};

const createInvoiceService = async ({ fastify, input, trx }) => {
  const { knex } = fastify;
  const { createInvoice } = InvoiceRepo();
  const audit = getAuditTimestamps();
  const invoice = await createInvoice.call(knex, {
    input: {
      invoice_number: generateInvoiceNumber(),
      order_id: input.order_id,
      customer_id: input.customer_id,
      currency: input.currency,
      total_cent_amount: input.total_cent_amount,
      issued_at: getCurrentTimestamp(),
      status: ENTITY_STATUS.ACTIVE,
      created_at: audit.created_at,
      last_modified_at: audit.last_modified_at,
      created_by: input.customer_id || "system",
      last_modified_by: input.customer_id || "system"
    },
    trx
  });
  return {
    invoice_id: invoice.invoice_id,
    invoice_number: invoice.invoice_number,
    order_id: invoice.order_id,
    customer_id: invoice.customer_id,
    currency: invoice.currency,
    total_cent_amount: Number(invoice.total_cent_amount),
    issued_at: invoice.issued_at
  };
};

module.exports = createInvoiceService;
