const { IN_PHONE_PATTERN } = require("../../../commons/utils/phone");

const ROLES = ["ADMIN", "PRICE_MANAGER", "CATALOG_MANAGER"];

const createUserSchema = {
  summary: "Create a back-office user (admin only, except first ADMIN bootstrap)",
  tags: ["user"],
  headers: { $ref: "request-headers#" },
  body: {
    type: "object",
    required: ["phone_number", "password", "name", "role"],
    additionalProperties: false,
    properties: {
      phone_number: {
        type: "string",
        pattern: IN_PHONE_PATTERN,
        errorMessage: "phone_number must be a 10-digit Indian mobile starting with 6, 7, 8 or 9"
      },
      password: { type: "string", minLength: 6 },
      name: { type: "string", minLength: 1 },
      role: { type: "string", enum: ROLES }
    }
  },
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

module.exports = { createUserSchema, ROLES };
