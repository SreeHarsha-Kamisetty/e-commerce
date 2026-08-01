const handlers = require("../handlers");
const { signupCustomerSchema, loginCustomerSchema, getMeSchema } = require("../schemas");
const { requireCustomerAuth } = require("../../../commons/utils/jwt-auth");

module.exports = async fastify => {
  fastify.route({
    method: "POST",
    url: "/customer/signup",
    schema: signupCustomerSchema,
    handler: handlers.signupCustomerHandler(fastify)
  });

  fastify.route({
    method: "POST",
    url: "/customer/login",
    schema: loginCustomerSchema,
    handler: handlers.loginCustomerHandler(fastify)
  });

  fastify.route({
    method: "GET",
    url: "/customer/me",
    schema: getMeSchema,
    preHandler: requireCustomerAuth(fastify),
    handler: handlers.getMeHandler(fastify)
  });
};
