const setPriceSchema = {
  summary: "Set the price for a product (upsert)",
  tags: ["price"],
  headers: { $ref: "request-headers#" },
  body: {
    type: "object",
    required: ["product_id", "currency", "cent_amount"],
    additionalProperties: false,
    properties: {
      product_id: { type: "string", format: "uuid" },
      currency: { type: "string", minLength: 3, maxLength: 3 },
      cent_amount: { type: "integer", minimum: 0 },
      fraction: { type: "integer", default: 2 }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        price_id: { type: "string", format: "uuid" },
        product_id: { type: "string", format: "uuid" },
        currency: { type: "string" },
        cent_amount: { type: "integer" },
        fraction: { type: "integer" }
      }
    },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { setPriceSchema };
