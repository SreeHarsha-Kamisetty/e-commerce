const { IN_PHONE_PATTERN } = require("../../../commons/utils/phone");

const updateUserSchema = {
  summary: "Update a back-office user (admin only)",
  tags: ["user"],
  headers: { $ref: "request-headers#" },
  params: {
    type: "object",
    required: ["user_id"],
    properties: { user_id: { type: "string", format: "uuid" } }
  },
  body: {
    type: "object",
    additionalProperties: false,
    minProperties: 1,
    properties: {
      name: { type: "string", minLength: 1 },
      phone_number: {
        type: "string",
        pattern: IN_PHONE_PATTERN,
        errorMessage: "phone_number must be a 10-digit Indian mobile starting with 6, 7, 8 or 9"
      },
      role: { type: "string", enum: ["ADMIN", "PRICE_MANAGER", "CATALOG_MANAGER"] },
      status: { type: "string", enum: ["ACTIVE", "INACTIVE", "DELETED"] },
      password: { type: "string", minLength: 6 }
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

module.exports = { updateUserSchema };
