const { NOT_FOUND, INTERNAL_SERVER_ERROR } = require("http-status-codes").StatusCodes;

const Errors = require("../../commons/errors");
const CustomError = require("../../server/error-handler/custom-error");

const DOWNSTREAM_CONFIG = {
  GET_USER: {
    downstream_system: "",
    source_system: "",
    domain: "",
    functionality: "fetch-user-by-phone-number"
  }
};
// eslint-disable-next-line complexity
const handleError = ({ error, response }) => {
  if (!error) return { data: response.data };
  if (error && (!response || response?.status >= INTERNAL_SERVER_ERROR)) {
    return { mappedError: Errors.DownstreamServiceNetworkError(error) };
  }
  const mappedError = new CustomError(response?.status, response?.data?.errors);
  return { data: response.data, mappedError };
};

async function fetchUserByPhoneNumber({ input, fastify }) {
  const { CORE_USER_URL } = fastify.config;
  const URL = `${CORE_USER_URL}/v1/users/phone_number/${input.phone_number}?schema=SUMMARY`;

  const { response, error } = await fastify.request({
    url: URL,
    method: "GET",
    headers: { Authorization: "Bearer <TOKEN>" },
    path: URL,
    ...DOWNSTREAM_CONFIG.GET_USER
  });
  if (error && response.status === NOT_FOUND) return null;

  const { data: responseData, mappedError } = handleError({
    error,
    response,
    downstream_system: DOWNSTREAM_CONFIG.GET_USER.downstream_system
  });

  if (mappedError) throw mappedError;

  return responseData;
}

async function createUser({ input, fastify }) {
  const { CORE_USER_URL } = fastify.config;
  const URL = `${CORE_USER_URL}/v1/users`;

  const { response, error } = await fastify.request({
    url: URL,
    method: "POST",
    headers: { Authorization: "Bearer <TOKEN>" },
    body: input,
    path: URL,
    ...DOWNSTREAM_CONFIG.GET_USER
  });

  const { data: responseData, mappedError } = handleError({
    error,
    response,
    downstream_system: DOWNSTREAM_CONFIG.GET_USER.downstream_system
  });

  if (mappedError) throw mappedError;

  return responseData;
}

module.exports = { fetchUserByPhoneNumber, createUser };
