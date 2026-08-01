const getProductSchema = {
  summary: "Get a catalog product by id",
  tags: ["catalog"],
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

module.exports = { getProductSchema };
