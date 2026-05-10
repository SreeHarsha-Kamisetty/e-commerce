const CustomError = require("../custom-error");

module.exports = error => {
  if (error instanceof CustomError) {
    return error;
  }
  return undefined;
};
