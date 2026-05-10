const handlers = require("../handlers");
const { createUserSchema } = require("../schemas");

module.exports = async fastify => {
  fastify.route({
    method: "POST",
    url: "/user",
    schema: createUserSchema,
    handler: handlers.createUserHandler(fastify)
  });
};
