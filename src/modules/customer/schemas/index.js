const { signupCustomerSchema } = require("./signup-customer");
const { loginCustomerSchema } = require("./login-customer");
const { getMeSchema } = require("./get-me");

module.exports = { signupCustomerSchema, loginCustomerSchema, getMeSchema };
