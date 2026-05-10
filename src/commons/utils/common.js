const jwt = require("jsonwebtoken");
const { logger } = require("../utils/logger");

exports.connectionCheck = db => db.raw("select 1+1 as result");

exports.logQuery = ({ query, context, logTrace }) => {
  const SQLQueryObj = query.toSQL();
  logger.debug({
    message: "SQL Query",
    context,
    logTrace,
    method: SQLQueryObj.method,
    query: SQLQueryObj.sql,
    bindings: SQLQueryObj.bindings
  });
};

exports.decodeToken = ({ token, fastify }) => {
  const { JWT_SECRET_KEY } = fastify.config;
  const tokenData = jwt.decode(token, JWT_SECRET_KEY);
  return tokenData;
};

exports.getHeaders = ({ request }) => {
  return {
    "x-app-id": request.headers["x-app-id"],
    "x-channel-id": request.headers["x-channel-id"],
    authorization: request.headers.authorization
  };
};

exports.formatNumber = ({ value, precision = 3 }) => Number(Number(value).toFixed(precision));
