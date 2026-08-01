const listOrdersSchema = {
  summary: "List orders for the authenticated customer",
  tags: ["order"],
  headers: { $ref: "request-headers#" },
  querystring: {
    type: "object",
    properties: {
      limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
      offset: { type: "integer", minimum: 0, default: 0 }
    }
  },
  response: {
    200: { type: "object", additionalProperties: true },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { listOrdersSchema };
