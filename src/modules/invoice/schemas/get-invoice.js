const getInvoiceSchema = {
  summary: "Get invoice by id (must belong to authenticated customer)",
  tags: ["invoice"],
  headers: { $ref: "request-headers#" },
  params: {
    type: "object",
    required: ["invoice_id"],
    properties: { invoice_id: { type: "string", format: "uuid" } }
  },
  response: {
    200: { type: "object", additionalProperties: true },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { getInvoiceSchema };
