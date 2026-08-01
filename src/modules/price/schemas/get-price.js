const getPriceSchema = {
  summary: "Get a product's price",
  tags: ["price"],
  headers: { $ref: "request-headers#" },
  params: {
    type: "object",
    required: ["product_id"],
    properties: { product_id: { type: "string", format: "uuid" } }
  },
  querystring: {
    type: "object",
    properties: { currency: { type: "string", minLength: 3, maxLength: 3 } }
  },
  response: {
    200: { type: "object", additionalProperties: true },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { getPriceSchema };
