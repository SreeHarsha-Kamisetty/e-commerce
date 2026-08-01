const listUsersSchema = {
  summary: "List back-office users (admin only)",
  tags: ["user"],
  headers: { $ref: "request-headers#" },
  querystring: {
    type: "object",
    additionalProperties: false,
    properties: {
      role: { type: "string", enum: ["ADMIN", "PRICE_MANAGER", "CATALOG_MANAGER"] },
      limit: { type: "integer", minimum: 1, maximum: 200, default: 50 },
      offset: { type: "integer", minimum: 0, default: 0 }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        items: {
          type: "array",
          items: {
            type: "object",
            properties: {
              user_id: { type: "string", format: "uuid" },
              phone_number: { type: "string" },
              name: { type: "string" },
              role: { type: "string" },
              status: { type: "string" },
              created_at: { type: "string" }
            }
          }
        },
        limit: { type: "integer" },
        offset: { type: "integer" },
        total: { type: "integer" }
      }
    },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { listUsersSchema };
