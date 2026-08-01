const addToCartSchema = {
  summary: "Add a product to the authenticated customer's cart",
  tags: ["cart"],
  headers: { $ref: "request-headers#" },
  body: {
    type: "object",
    required: ["product_id", "quantity"],
    additionalProperties: false,
    properties: {
      product_id: { type: "string", format: "uuid" },
      quantity: { type: "integer", minimum: 1 },
      currency: { type: "string", minLength: 3, maxLength: 3, default: "USD" }
    }
  },
  response: {
    200: { type: "object", additionalProperties: true },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { addToCartSchema };
