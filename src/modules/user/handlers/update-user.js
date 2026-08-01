const { OK } = require("http-status-codes").StatusCodes;
const { updateUserService } = require("../services");

const updateUserHandler = fastify => async (request, reply) => {
  const response = await updateUserService({
    fastify,
    input: { ...request.body, user_id: request.params.user_id },
    actor: request.user
  });
  return reply.code(OK).send(response);
};

module.exports = updateUserHandler;
