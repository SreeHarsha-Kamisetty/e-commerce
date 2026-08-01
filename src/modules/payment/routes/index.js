const handlers = require("../handlers");
const { payOrderSchema } = require("../schemas");
const { requireCustomerAuth } = require("../../../commons/utils/jwt-auth");

module.exports = async fastify => {
  fastify.route({
    method: "POST",
    url: "/payment",
    schema: payOrderSchema,
    preHandler: requireCustomerAuth(fastify),
    handler: handlers.payOrderHandler(fastify)
  });
};
