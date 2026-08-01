const handlers = require("../handlers");
const {
  createUserSchema,
  loginUserSchema,
  getMeSchema,
  listUsersSchema,
  updateUserSchema
} = require("../schemas");
const { requireUserAuth } = require("../../../commons/utils/jwt-auth");

module.exports = async fastify => {
  const adminOnly = requireUserAuth(fastify, { roles: ["ADMIN"] });
  const anyUser = requireUserAuth(fastify);

  // Open: first ADMIN bootstrap is allowed without auth; service enforces it.
  fastify.route({
    method: "POST",
    url: "/user",
    schema: createUserSchema,
    handler: handlers.createUserHandler(fastify)
  });

  fastify.route({
    method: "POST",
    url: "/user/login",
    schema: loginUserSchema,
    handler: handlers.loginUserHandler(fastify)
  });

  fastify.route({
    method: "GET",
    url: "/user/me",
    schema: getMeSchema,
    preHandler: anyUser,
    handler: handlers.getMeHandler(fastify)
  });

  fastify.route({
    method: "GET",
    url: "/user",
    schema: listUsersSchema,
    preHandler: adminOnly,
    handler: handlers.listUsersHandler(fastify)
  });

  fastify.route({
    method: "PATCH",
    url: "/user/:user_id",
    schema: updateUserSchema,
    preHandler: adminOnly,
    handler: handlers.updateUserHandler(fastify)
  });
};
