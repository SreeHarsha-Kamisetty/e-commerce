const { logQuery } = require("../../commons/utils/common");
const { AUDIT_LOG } = require("./model");

function AuditLogRepo() {
  async function createAuditLog({ input }) {
    const knex = this;
    const query = knex(AUDIT_LOG.NAME)
      .returning([AUDIT_LOG.COLUMNS.AUDIT_LOG_ID])
      .insert(input);
    logQuery({ query, context: "Create Audit Log" });
    const [createdAuditLog] = await query;
    return createdAuditLog;
  }

  return {
    createAuditLog
  };
}

module.exports = { AuditLogRepo };
