const {
  createInvoiceService,
  getInvoiceService
} = require("../../modules/invoice/services");

function InvoiceApiRepo() {
  // DISTRIBUTED_SEAM
  async function createInvoice({ input, fastify, trx }) {
    return createInvoiceService({ fastify, input, trx });
  }

  // DISTRIBUTED_SEAM
  async function getInvoice({ input, fastify }) {
    return getInvoiceService({ fastify, input });
  }

  return { createInvoice, getInvoice };
}

module.exports = { InvoiceApiRepo };
