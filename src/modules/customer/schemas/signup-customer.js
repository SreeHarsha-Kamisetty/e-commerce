const { IN_PHONE_PATTERN } = require("../../../commons/utils/phone");

const signupCustomerSchema = {
  summary: "Sign up a new customer",
  tags: ["customer"],
  headers: { $ref: "request-headers#" },
  body: {
    type: "object",
    required: ["phone_number", "password", "customer_name"],
    additionalProperties: false,
    properties: {
      phone_number: {
        type: "string",
        pattern: IN_PHONE_PATTERN,
        errorMessage: "phone_number must be a 10-digit Indian mobile starting with 6, 7, 8 or 9"
      },
      password: { type: "string", minLength: 6 },
      customer_name: { type: "string", minLength: 1 }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        customer_id: { type: "string", format: "uuid" },
        phone_number: { type: "string" },
        customer_name: { type: "string" },
        access_token: { type: "string" }
      }
    },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { signupCustomerSchema };
