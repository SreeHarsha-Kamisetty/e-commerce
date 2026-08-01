const { createUserSchema } = require("./create-user");
const { loginUserSchema } = require("./login-user");
const { getMeSchema } = require("./get-me");
const { listUsersSchema } = require("./list-users");
const { updateUserSchema } = require("./update-user");

module.exports = {
  createUserSchema,
  loginUserSchema,
  getMeSchema,
  listUsersSchema,
  updateUserSchema
};
