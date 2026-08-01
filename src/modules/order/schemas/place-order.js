const placeOrderSchema = {
  summary: "Place an order from the authenticated customer's cart",
  tags: ["order"],
  headers: { $ref: "request-headers#" },
  response: {
    200: { type: "object", additionalProperties: true },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { placeOrderSchema };
