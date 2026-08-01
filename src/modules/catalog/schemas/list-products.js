const listProductsSchema = {
  summary: "List catalog products",
  tags: ["catalog"],
  headers: { $ref: "request-headers#" },
  querystring: {
    type: "object",
    properties: {
      category: { type: "string" },
      brand: { type: "string" },
      search: { type: "string" },
      limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
      offset: { type: "integer", minimum: 0, default: 0 }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        items: { type: "array", items: { type: "object", additionalProperties: true } },
        limit: { type: "integer" },
        offset: { type: "integer" }
      }
    },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { listProductsSchema };
