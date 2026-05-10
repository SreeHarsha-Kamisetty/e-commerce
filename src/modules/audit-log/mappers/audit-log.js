const { getCurrentTimestamp } = require("../../../commons/mappers/audit-mapper");

const mapAuditLogToDb = ({ auditLog }) => {
  const currentTimestamp = getCurrentTimestamp();
  return {
    actor_type: auditLog.actor_type,
    actor_id: auditLog.actor_id,
    action: auditLog.action,
    entity_type: auditLog.entity_type,
    entity_id: auditLog.entity_id,
    diff: auditLog.diff,
    created_at: auditLog.created_at || currentTimestamp
  };
};

module.exports = { mapAuditLogToDb };
