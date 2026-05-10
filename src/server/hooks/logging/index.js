const { setLogger } = require("../../../commons/utils/logger");

const ignoreLogging = request => {
  return (
    request.raw.url === "/health" ||
    request.raw.url === "/metrics" ||
    request.raw.url.includes("documentation")
  );
};

async function requestLogging(request) {
  if (ignoreLogging(request)) return;

  this.log.info({
    message: "Incoming Request",
    log_trace: request.logTrace,
    request: {
      url: request.url,
      method: request.method,
      query_params: request.query,
      path_params: request.params,
      raw_headers: request.headers,
      body: request.body
    }
  });
}

async function responseLogging(request, reply, payload) {
  if (ignoreLogging(request)) return;
  // Payload can be a string, object, or buffer based on Fastify serializer.
  let responsePayload = payload;
  if (typeof payload === "string") {
    try {
      responsePayload = JSON.parse(payload);
    } catch {
      responsePayload = payload;
    }
  }
  request.responsePayload = responsePayload;

  this.log.info({
    message: "Server Response",
    log_trace: request.logTrace,
    request: {
      url: request.url,
      method: request.method,
      query_params: request.query,
      path_params: request.params,
      body: request.body,
      raw_headers: request.headers
    },
    response: {
      data: responsePayload,
      status_code: reply.statusCode,
      response_time: reply.elapsedTime
    }
  });
}

function buildLogTrace(req, ...headers) {
  return headers.reduce(
    (logTrace, header) =>
      Object.assign(
        logTrace,
        req.headers[header] && {
          [header]: req.headers[header]
        }
      ),
    {}
  );
}

async function extractLogTrace(request) {
  request.logTrace = buildLogTrace(
    request,
    "x-request-id",
    "x-channel-id",
    "x-b3-traceid",
    "x-device-id",
    "x-app-id",
    "x-app-version",
    "x-user-journey-id",
    "x-b3-spanid",
    "x-b3-parentspanid",
    "x-b3-sampled",
    "x-ot-span-context",
    "x-b3-flags"
  );
}

const setChildLogger = (request, reply, done) => {
  if (ignoreLogging(request)) {
    done();
  } else {
    try {
      setLogger({ req: request, log_trace: request.logTrace }, done);
    } catch (error) {
      request.log.error({ error, message: "LoggerProxy Could Not Be Set" });
      done();
    }
  }
};

module.exports = {
  requestLogging,
  responseLogging,
  extractLogTrace,
  setChildLogger
};
