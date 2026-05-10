const ErrorCodes = require("./error-codes");
const { CustomError } = require("../../server/error-handler");

module.exports = {
  AuthenticationError: () =>
    CustomError.create({
      httpCode: ErrorCodes.AUTHENTICATION_ERROR.httpStatusCode,
      message: ErrorCodes.AUTHENTICATION_ERROR.message,
      title: ErrorCodes.AUTHENTICATION_ERROR.title,
      code: ErrorCodes.AUTHENTICATION_ERROR.code
    }),

  AuthorisationError: () =>
    CustomError.create({
      httpCode: ErrorCodes.AUTHORISATION_ERROR.httpStatusCode,
      message: ErrorCodes.AUTHORISATION_ERROR.message,
      title: ErrorCodes.AUTHORISATION_ERROR.title,
      code: ErrorCodes.AUTHORISATION_ERROR.code
    }),

  ActionNotAllowedError: () =>
    CustomError.create({
      httpCode: ErrorCodes.ACTION_NOT_ALLOWED_ERROR.httpStatusCode,
      message: ErrorCodes.ACTION_NOT_ALLOWED_ERROR.message,
      title: ErrorCodes.ACTION_NOT_ALLOWED_ERROR.title,
      code: ErrorCodes.ACTION_NOT_ALLOWED_ERROR.code
    }),

  DownstreamServiceNetworkError: error =>
    CustomError.create({
      httpCode: ErrorCodes.DOWNSTREAM_ERROR.httpStatusCode,
      message: ErrorCodes.DOWNSTREAM_ERROR.message,
      title: ErrorCodes.DOWNSTREAM_ERROR.title,
      code: ErrorCodes.DOWNSTREAM_ERROR.code,
      error
    }),

  AuditLogValidationError: ({ message, property }) =>
    CustomError.create({
      httpCode: ErrorCodes.AUDIT_LOG_VALIDATION_ERROR.httpStatusCode,
      message,
      property,
      title: ErrorCodes.AUDIT_LOG_VALIDATION_ERROR.title,
      code: ErrorCodes.AUDIT_LOG_VALIDATION_ERROR.code
    })
};
