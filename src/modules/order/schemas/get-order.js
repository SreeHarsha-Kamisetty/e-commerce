const getOrderSchema = {
  summary: "Get an order by id (must belong to the authenticated customer)",
  tags: ["order"],
  headers: { $ref: "request-headers#" },
  params: {
    type: "object",
    required: ["order_id"],
    properties: { order_id: { type: "string", format: "uuid" } }
  },
  response: {
    200: { type: "object", additionalProperties: true },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { getOrderSchema };
