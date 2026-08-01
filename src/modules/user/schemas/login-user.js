const { IN_PHONE_PATTERN } = require("../../../commons/utils/phone");

const loginUserSchema = {
  summary: "Log in a back-office user",
  tags: ["user"],
  headers: { $ref: "request-headers#" },
  body: {
    type: "object",
    required: ["phone_number", "password"],
    additionalProperties: false,
    properties: {
      phone_number: {
        type: "string",
        pattern: IN_PHONE_PATTERN,
        errorMessage: "phone_number must be a 10-digit Indian mobile starting with 6, 7, 8 or 9"
      },
      password: { type: "string", minLength: 1 }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        user_id: { type: "string", format: "uuid" },
        phone_number: { type: "string" },
        role: { type: "string" },
        access_token: { type: "string" }
      }
    },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { loginUserSchema };
