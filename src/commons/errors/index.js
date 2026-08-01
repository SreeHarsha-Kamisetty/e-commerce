const ErrorCodes = require("./error-codes");
const { CustomError } = require("../../server/error-handler");

const fromCode = (codeKey, overrides = {}) => {
  const def = ErrorCodes[codeKey];
  return CustomError.create({
    httpCode: overrides.httpCode || def.httpStatusCode,
    message: overrides.message || def.message,
    title: overrides.title || def.title,
    code: overrides.code || def.code,
    property: overrides.property
  });
};

module.exports = {
  AuthenticationError: () => fromCode("AUTHENTICATION_ERROR"),
  AuthorisationError: () => fromCode("AUTHORISATION_ERROR"),
  ActionNotAllowedError: () => fromCode("ACTION_NOT_ALLOWED_ERROR"),

  DownstreamServiceNetworkError: error =>
    CustomError.create({
      httpCode: ErrorCodes.DOWNSTREAM_ERROR.httpStatusCode,
      message: ErrorCodes.DOWNSTREAM_ERROR.message,
      title: ErrorCodes.DOWNSTREAM_ERROR.title,
      code: ErrorCodes.DOWNSTREAM_ERROR.code,
      error
    }),

  AuditLogValidationError: ({ message, property }) =>
    fromCode("AUDIT_LOG_VALIDATION_ERROR", { message, property }),

  ResourceNotFoundError: ({ message, property } = {}) =>
    fromCode("RESOURCE_NOT_FOUND", { message, property }),

  ResourceConflictError: ({ message, property } = {}) =>
    fromCode("RESOURCE_CONFLICT", { message, property }),

  InvalidCredentialsError: () => fromCode("INVALID_CREDENTIALS"),

  ValidationError: ({ message, property } = {}) =>
    fromCode("VALIDATION_ERROR", { message, property })
};
