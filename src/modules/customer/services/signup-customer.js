const bcrypt = require("bcryptjs");
const { CustomerRepo } = require("../../../repository/database");
const { CUSTOMER, ENTITY_STATUS } = require("../../../repository/database/model");
const { ResourceConflictError } = require("../../../commons/errors");
const { getAuditTimestamps } = require("../../../commons/mappers/audit-mapper");
const { issueToken } = require("../../../commons/utils/jwt-auth");

const signupCustomerService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { createCustomer, getCustomer } = CustomerRepo();

  const existing = await getCustomer.call(knex, {
    input: { filters: { where: { [CUSTOMER.COLUMNS.PHONE_NUMBER]: input.phone_number } } }
  });
  if (existing) {
    throw ResourceConflictError({
      message: "Phone number already registered",
      property: "phone_number"
    });
  }

  const password_hash = await bcrypt.hash(input.password, 10);
  const audit = getAuditTimestamps();

  const created = await createCustomer.call(knex, {
    input: {
      customer_name: input.customer_name,
      phone_number: input.phone_number,
      password_hash,
      status: ENTITY_STATUS.ACTIVE,
      created_at: audit.created_at,
      last_modified_at: audit.last_modified_at,
      created_by: input.phone_number,
      last_modified_by: input.phone_number
    }
  });

  const access_token = issueToken({
    fastify,
    payload: { customer_id: created.customer_id, phone_number: created.phone_number }
  });

  return {
    customer_id: created.customer_id,
    phone_number: created.phone_number,
    customer_name: created.customer_name,
    access_token
  };
};

module.exports = signupCustomerService;
