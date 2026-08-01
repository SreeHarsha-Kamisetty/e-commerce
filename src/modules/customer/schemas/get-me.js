const getMeSchema = {
  summary: "Get the authenticated customer's profile",
  tags: ["customer"],
  headers: { $ref: "request-headers#" },
  response: {
    200: {
      type: "object",
      properties: {
        customer_id: { type: "string", format: "uuid" },
        customer_name: { type: "string" },
        phone_number: { type: "string" }
      }
    },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { getMeSchema };
