const { AuditLogRepo } = require("../../../repository/database");
const { AuditLogValidationError } = require("../../../commons/errors");
const { mapAuditLogToDb } = require("../mappers/audit-log");

const createAuditLogService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { createAuditLog } = AuditLogRepo();

  if (input.diff) {
    const beforeKeys = Object.keys(input.diff.before).sort();
    const afterKeys = Object.keys(input.diff.after).sort();
    if (JSON.stringify(beforeKeys) !== JSON.stringify(afterKeys)) {
      throw AuditLogValidationError({
        property: "diff",
        message: "diff.before and diff.after must have identical key sets"
      });
    }
  }

  const mappedAuditLog = mapAuditLogToDb({ auditLog: input });
  const auditLog = await createAuditLog.call(knex, { input: mappedAuditLog });
  return { audit_log_id: auditLog.audit_log_id };
};

module.exports = createAuditLogService;
