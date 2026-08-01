const getInvoiceByOrderSchema = {
  summary: "Get invoice for an order (must belong to authenticated customer)",
  tags: ["invoice"],
  headers: { $ref: "request-headers#" },
  params: {
    type: "object",
    required: ["order_id"],
    properties: { order_id: { type: "string", format: "uuid" } }
  },
  response: {
    200: { type: "object", additionalProperties: true },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { getInvoiceByOrderSchema };
