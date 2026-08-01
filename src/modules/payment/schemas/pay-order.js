const payOrderSchema = {
  summary: "Pay for an order (stub provider; always succeeds)",
  tags: ["payment"],
  headers: { $ref: "request-headers#" },
  body: {
    type: "object",
    required: ["order_id", "method"],
    additionalProperties: false,
    properties: {
      order_id: { type: "string", format: "uuid" },
      method: { type: "string", enum: ["CARD", "UPI", "WALLET", "COD"] }
    }
  },
  response: {
    200: { type: "object", additionalProperties: true },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { payOrderSchema };
