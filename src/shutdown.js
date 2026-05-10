const { logger } = require("./commons/utils/logger");

function setTrapForUncaughtExceptions() {
  process.on("uncaughtException", err => {
    const msg = `[UNCAUGHT_EXCEPTION] ${new Date().toUTCString()} ${err.message}\n${err.stack}\n`;
    process.stderr.write(msg, () => {
      process.exit(1); // Exit only after write finishes
    });
  });
}

module.exports = function setupAllShutdownHandlers({ fastify, pollInternetStatus }) {
  async function closeDbConnection() {
    logger.info({ message: "Closing DB connection..." });
    try {
      if (fastify.knex && typeof fastify.knex.destroy === "function") {
        await fastify.knex.destroy();
      }
      logger.info({ message: "DB connection successfully closed!" });
    } catch (err) {
      logger.error({ message: "SERVER_SHUTDOWN closeDbConnection", err });
    }
  }

  async function closeServer() {
    logger.info({ message: "Closing server connection..." });
    try {
      await fastify.close();
      logger.info({ message: "Server successfully closed!" });
    } catch (err) {
      logger.error({ message: "SERVER_SHUTDOWN closeServer", err });
    }
  }

  function setupShutdownHandlersFor(signal) {
    process.on(signal, async () => {
      try {
        logger.info({
          message: `Got ${signal}. Graceful shutdown start ${new Date().toISOString()}`
        });
        await closeDbConnection();
        await closeServer();
      } catch (err) {
        logger.error({
          message: "SERVER_SHUTDOWN signalHandler Could not shutdown everything cleanly!",
          err
        });
      } finally {
        if (pollInternetStatus) clearInterval(pollInternetStatus);
        process.exit();
      }
    });
  }

  setupShutdownHandlersFor("SIGINT");
  setupShutdownHandlersFor("SIGTERM");
  setTrapForUncaughtExceptions();
};
