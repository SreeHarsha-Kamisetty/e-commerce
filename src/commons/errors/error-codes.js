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
  }
};
