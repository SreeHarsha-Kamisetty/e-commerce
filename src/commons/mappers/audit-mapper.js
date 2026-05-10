const mapper = require("object-mapper");
const moment = require("moment-timezone");
const _ = require("lodash");

const getCurrentTimestamp = () => moment().toISOString();

const auditDbToApiMapping = {
  created_by: "audit.created_by",
  created_at: "audit.created_at",
  last_modified_by: "audit.last_modified_by",
  last_modified_at: "audit.last_modified_at"
};

// eslint-disable-next-line complexity
const apiToDb = ({ audit = {} }) => {
  const currentTimestamp = getCurrentTimestamp();
  return {
    created_by: audit.created_by || "system",
    created_at: audit.created_at || currentTimestamp,
    last_modified_by: audit.last_modified_by || "system",
    last_modified_at: audit.last_modified_at || currentTimestamp
  };
};

const dbToApi = dbObject => {
  return mapper(dbObject, auditDbToApiMapping);
};

const updatedAudit = ({ audit }) => {
  const currentTimestamp = getCurrentTimestamp();
  return {
    ...(audit?.last_modified_by && { last_modified_by: audit.last_modified_by }),
    ...{ last_modified_at: audit?.last_modified_at || currentTimestamp }
  };
};

const getAuditTimestamps = () => {
  const currentTimestamp = getCurrentTimestamp();
  return { created_at: currentTimestamp, last_modified_at: currentTimestamp };
};

const formatyyyymmdd = ({ date }) => {
  const dateObj = new Date(date);
  const yyyy = dateObj.getFullYear();
  const mm = `0${dateObj.getMonth() + 1}`.slice(-2);
  const dd = `0${dateObj.getDate()}`.slice(-2);
  return `${yyyy}-${mm}-${dd}`;
};

module.exports = {
  apiToDb,
  dbToApi,
  updatedAudit,
  getAuditTimestamps,
  getCurrentTimestamp,
  formatyyyymmdd
};
