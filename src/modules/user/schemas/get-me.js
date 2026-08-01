const getMeSchema = {
  summary: "Get the authenticated user's profile",
  tags: ["user"],
  headers: { $ref: "request-headers#" },
  response: {
    200: {
      type: "object",
      properties: {
        user_id: { type: "string", format: "uuid" },
        phone_number: { type: "string" },
        name: { type: "string" },
        role: { type: "string" },
        status: { type: "string" }
      }
    },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { getMeSchema };
