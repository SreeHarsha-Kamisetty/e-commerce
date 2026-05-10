const ACTOR_TYPES = ["USER", "CUSTOMER", "SYSTEM"];

const createAuditLogSchema = {
  summary: "Create audit log",
  tags: ["audit-log"],
  headers: { $ref: "request-headers#" },
  body: {
    type: "object",
    required: ["actor_type", "action", "created_at"],
    additionalProperties: false,
    properties: {
      actor_type: { type: "string", enum: ACTOR_TYPES },
      actor_id: {
        anyOf: [{ type: "string", format: "uuid" }, { type: "null" }]
      },
      action: { type: "string" },
      entity_type: { type: "string" },
      entity_id: { type: "string", format: "uuid" },
      diff: {
        type: "object",
        required: ["before", "after"],
        additionalProperties: false,
        properties: { before: { type: "object" }, after: { type: "object" } }
      },
      created_at: { type: "string", format: "date-time" }
    },
    allOf: [
      {
        if: {
          properties: {
            actor_type: { const: "SYSTEM" }
          }
        },
        then: {
          required: ["actor_id"],
          properties: {
            actor_id: { type: "null" }
          }
        }
      }
    ]
  },
  response: {
    200: {
      type: "object",
      properties: {
        audit_log_id: { type: "string", format: "uuid" }
      }
    },
    "4xx": { $ref: "error#" },
    500: { $ref: "error#" }
  }
};

module.exports = { createAuditLogSchema };
