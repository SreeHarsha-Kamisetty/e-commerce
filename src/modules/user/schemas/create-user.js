const createUserSchema = {
  summary: "Create user",
  tags: ["user"],
  headers: { $ref: "request-headers#" },
  body: {
    type: "object",
    required: ["phone_number", "name", "email"],
    properties: {
      phone_number: { type: "string" },
      name: { type: "string" },
      email: { type: "string" }
    }
  },
  response: {
    200: {
      type: "object",
      properties: { user_id: { type: "string" } }
    },
    400: { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { createUserSchema };
