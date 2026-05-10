const { formatDetail } = require("./helpers");
const { STATUS_CODES, STATUS_TEXTS } = require("./constants");

module.exports = class CustomError extends Error {
  constructor(httpCode, errors) {
    super();
    this._code = httpCode;
    this._errors = this.getErrorArr(errors);
  }

  getErrorArr(errors) {
    if (!errors || !errors?.length) {
      return [
        {
          code: STATUS_CODES[this._code],
          title: STATUS_CODES[this._code],
          message: STATUS_TEXTS[this._code]
        }
      ];
    }
    return errors;
  }

  get code() {
    return this._code;
  }

  get response() {
    return {
      errors: this._errors
    };
  }

  static create({ error_class, httpCode, message, property, code, title }) {
    const errors = [this.parse({ error_class, message, property, code, title })];
    return new CustomError(httpCode, errors);
  }

  static parse({ error_class, message, property, code, title }) {
    return {
      message: formatDetail(message),
      title: formatDetail(title),
      ...(property && { property }),
      ...(error_class && { error_class }),
      code
    };
  }
};
