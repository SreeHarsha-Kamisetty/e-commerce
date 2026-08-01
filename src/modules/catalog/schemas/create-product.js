const createProductSchema = {
  summary: "Create a product (catalog)",
  tags: ["catalog"],
  headers: { $ref: "request-headers#" },
  body: {
    type: "object",
    required: ["sku", "name"],
    additionalProperties: false,
    properties: {
      sku: { type: "string", minLength: 1 },
      name: { type: "string", minLength: 1 },
      description: { type: "string" },
      brand: { type: "string" },
      category: { type: "string" },
      image_url: { type: "string" }
    }
  },
  response: {
    200: {
      type: "object",
      properties: { product_id: { type: "string", format: "uuid" } }
    },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { createProductSchema };
