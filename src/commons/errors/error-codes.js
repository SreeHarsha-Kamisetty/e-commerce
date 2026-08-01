const HttpStatus = require("http-status-codes").StatusCodes;

module.exports = {
  AUTHENTICATION_ERROR: {
    code: "UNAUTHORIZED",
    title: "User Authorization Failed",
    message: "User Authorization Failed, Kindly try again",
    httpStatusCode: HttpStatus.UNAUTHORIZED
  },

  AUTHORISATION_ERROR: {
    code: "AUTHORISATION_ERROR",
    title: "User Authorization Failed",
    message: "You have not permission to perform this operation",
    httpStatusCode: HttpStatus.NOT_FOUND
  },

  ACTION_NOT_ALLOWED_ERROR: {
    code: "ACTION_NOT_ALLOWED_ERROR",
    title: "Action not allowed",
    message: "This Terminal is already getting used",
    httpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY
  },

  DOWNSTREAM_ERROR: {
    code: "DOWNSTREAM_ERROR",
    title: "Downstream Service Error",
    message: "Downstream Service Error",
    httpStatusCode: HttpStatus.BAD_GATEWAY
  },

  AUDIT_LOG_VALIDATION_ERROR: {
    code: "REQUEST_VALIDATION_ERROR",
    title: "Audit Log Validation Error",
    message: "Audit log payload validation failed",
    httpStatusCode: HttpStatus.BAD_REQUEST
  },

  RESOURCE_NOT_FOUND: {
    code: "RESOURCE_NOT_FOUND",
    title: "Resource Not Found",
    message: "Requested resource was not found",
    httpStatusCode: HttpStatus.NOT_FOUND
  },

  RESOURCE_CONFLICT: {
    code: "RESOURCE_CONFLICT",
    title: "Resource Conflict",
    message: "Resource already exists",
    httpStatusCode: HttpStatus.CONFLICT
  },

  INVALID_CREDENTIALS: {
    code: "INVALID_CREDENTIALS",
    title: "Invalid Credentials",
    message: "Email or password is incorrect",
    httpStatusCode: HttpStatus.UNAUTHORIZED
  },

  VALIDATION_ERROR: {
    code: "VALIDATION_ERROR",
    title: "Validation Error",
    message: "Request validation failed",
    httpStatusCode: HttpStatus.BAD_REQUEST
  }
};
