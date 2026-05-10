const CustomError = require("../custom-error");

// eslint-disable-next-line complexity
module.exports = error => {
  if (error.statusCode) {
    return CustomError.create({
      httpCode: error.statusCode,
      message: error.message || error.detail || "Error",
      property: error.fieldName || error.column,
      code: error.code || "NATIVE_ERROR"
    });
  }

  if (error.fieldName && (error.message || error.detail)) {
    return CustomError.create({
      httpCode: error.code || 400,
      message: error.message || error.detail,
      property: error.fieldName
    });
  }
  return undefined;
};
