const jwt = require("jsonwebtoken");
const { AuthenticationError, AuthorisationError } = require("../errors");

const DEFAULT_TTL = "7d";

const issueToken = ({ fastify, payload }) => {
  const secret = fastify.config.JWT_SECRET_KEY;
  const ttl = fastify.config.AUTH_TOKEN_TTL || DEFAULT_TTL;
  return jwt.sign(payload, secret, { expiresIn: ttl });
};

const verifyToken = ({ fastify, token }) => {
  const secret = fastify.config.JWT_SECRET_KEY;
  return jwt.verify(token, secret);
};

const extractBearer = authHeader => {
  if (!authHeader || typeof authHeader !== "string") return null;
  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer") return null;
  return parts[1];
};

const requireCustomerAuth = fastify => async request => {
  const token = extractBearer(request.headers.authorization);
  if (!token) throw AuthenticationError();
  try {
    const decoded = verifyToken({ fastify, token });
    if (!decoded || !decoded.customer_id) throw AuthenticationError();
    request.customer = {
      customer_id: decoded.customer_id,
      phone_number: decoded.phone_number
    };
  } catch (err) {
    if (err && err.httpCode) throw err;
    throw AuthenticationError();
  }
};

/**
 * Verifies a JWT issued for a back-office user and (optionally) checks role.
 *
 * @param {object} fastify
 * @param {{ roles?: string[] }} [opts] when `roles` is provided, the user
 *   must have one of those roles (ADMIN always passes).
 */
const requireUserAuth = (fastify, { roles } = {}) => async request => {
  const token = extractBearer(request.headers.authorization);
  if (!token) throw AuthenticationError();
  let decoded;
  try {
    decoded = verifyToken({ fastify, token });
  } catch {
    throw AuthenticationError();
  }
  if (!decoded || !decoded.user_id || !decoded.role) throw AuthenticationError();

  request.user = {
    user_id: decoded.user_id,
    phone_number: decoded.phone_number,
    role: decoded.role
  };

  if (roles && roles.length) {
    const allowed = new Set(["ADMIN", ...roles]);
    if (!allowed.has(decoded.role)) throw AuthorisationError();
  }
};

module.exports = { issueToken, verifyToken, requireCustomerAuth, requireUserAuth };
