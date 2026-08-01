const removeFromCartSchema = {
  summary: "Remove a product from the authenticated customer's cart",
  tags: ["cart"],
  headers: { $ref: "request-headers#" },
  params: {
    type: "object",
    required: ["product_id"],
    properties: { product_id: { type: "string", format: "uuid" } }
  },
  response: {
    200: { type: "object", additionalProperties: true },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { removeFromCartSchema };
