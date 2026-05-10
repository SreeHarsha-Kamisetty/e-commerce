// Cross-module interface for Auth module.
// Becomes functional when src/modules/auth/ is implemented.
// Until then, this file serves as the reference pattern for repository/api/ stubs.

// const { createCredentialService } = require('../../modules/auth/services');

function AuthApiRepo() {
  // eslint-disable-next-line no-unused-vars
  async function createCredential({ input = {}, trx }) {
    // DISTRIBUTED_SEAM — trx is used for same-process consistency.
    // If Auth is extracted to a separate service:
    //   1. Remove trx parameter — HTTP calls cannot share transactions
    //   2. Implement saga pattern for operations that require consistency
    //   3. Replace this function body with an HTTP call via fastify.request()
    throw new Error("Auth module not yet implemented — uncomment import above when ready");
    // return createCredentialService({ input, trx });
  }

  return { createCredential };
}

module.exports = { AuthApiRepo };
