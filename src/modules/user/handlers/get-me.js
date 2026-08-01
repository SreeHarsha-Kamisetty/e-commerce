const { OK } = require("http-status-codes").StatusCodes;
const { getMeService } = require("../services");

const getMeHandler = fastify => async (request, reply) => {
  const response = await getMeService({
    fastify,
    input: { user_id: request.user.user_id }
  });
  return reply.code(OK).send(response);
};

module.exports = getMeHandler;
