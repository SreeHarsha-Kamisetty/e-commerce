const bcrypt = require("bcryptjs");
const { UserRepo } = require("../../../repository/database");
const { USER, ENTITY_STATUS, USER_ROLES } = require("../../../repository/database/model");
const {
  ResourceConflictError,
  AuthorisationError,
  AuthenticationError
} = require("../../../commons/errors");
const { getAuditTimestamps } = require("../../../commons/mappers/audit-mapper");
const { verifyToken } = require("../../../commons/utils/jwt-auth");

const extractBearer = h => {
  if (!h || typeof h !== "string") return null;
  const [scheme, token] = h.split(" ");
  return scheme?.toLowerCase() === "bearer" ? token : null;
};

const createUserService = async ({ fastify, input, headers = {} }) => {
  const { knex } = fastify;
  const { createUser, getUser, countUsers } = UserRepo();

  // Authorisation rule:
  //   - If at least one ADMIN already exists, only an authenticated ADMIN can create users.
  //   - If no ADMIN exists yet, anyone can bootstrap the first ADMIN (role must be ADMIN).
  const adminCount = await countUsers.call(knex, {
    input: { filters: { where: { [USER.COLUMNS.ROLE]: USER_ROLES.ADMIN } } }
  });

  let actorPhone = "system";
  if (adminCount === 0) {
    if (input.role !== USER_ROLES.ADMIN) throw AuthorisationError();
  } else {
    const token = extractBearer(headers.authorization);
    if (!token) throw AuthenticationError();
    let decoded;
    try {
      decoded = verifyToken({ fastify, token });
    } catch {
      throw AuthenticationError();
    }
    if (!decoded?.user_id || decoded.role !== USER_ROLES.ADMIN) throw AuthorisationError();
    actorPhone = decoded.phone_number || "system";
  }

  const existing = await getUser.call(knex, {
    input: { filters: { where: { [USER.COLUMNS.PHONE_NUMBER]: input.phone_number } } }
  });
  if (existing) {
    throw ResourceConflictError({
      message: "Phone number already registered",
      property: "phone_number"
    });
  }

  const password_hash = await bcrypt.hash(input.password, 10);
  const audit = getAuditTimestamps();

  const created = await createUser.call(knex, {
    input: {
      name: input.name,
      phone_number: input.phone_number,
      password_hash,
      role: input.role,
      status: ENTITY_STATUS.ACTIVE,
      created_at: audit.created_at,
      last_modified_at: audit.last_modified_at,
      created_by: actorPhone,
      last_modified_by: actorPhone
    }
  });

  return {
    user_id: created.user_id,
    phone_number: created.phone_number,
    name: created.name,
    role: created.role,
    status: created.status
  };
};

module.exports = createUserService;
