const clearCartSchema = {
  summary: "Clear all items from the authenticated customer's cart",
  tags: ["cart"],
  headers: { $ref: "request-headers#" },
  response: {
    200: { type: "object", additionalProperties: true },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { clearCartSchema };
