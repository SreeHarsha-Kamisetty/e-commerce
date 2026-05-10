const { apiToDb } = require("../../../commons/mappers/audit-mapper");

const mapUserToDb = ({ user }) => {
  const audit = apiToDb({ audit: user.audit });
  return {
    phone_number: user.phone_number,
    name: user.name,
    email: user.email,
    ...audit
  };
};

module.exports = { mapUserToDb };
