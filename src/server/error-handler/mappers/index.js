const basic = require("./basic");
const paramsValidation = require("./params-validation");
const postgresError = require("./postgres-error");
const unstructuredError = require("./unstructured-error");

module.exports = {
  DEFAULT_MAPPERS: [basic, paramsValidation, postgresError, unstructuredError]
};
