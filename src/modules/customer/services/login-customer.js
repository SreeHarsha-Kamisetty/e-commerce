const bcrypt = require("bcryptjs");
const { CustomerRepo } = require("../../../repository/database");
const { CUSTOMER } = require("../../../repository/database/model");
const { InvalidCredentialsError } = require("../../../commons/errors");
const { issueToken } = require("../../../commons/utils/jwt-auth");

const loginCustomerService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { getCustomer } = CustomerRepo();

  const customer = await getCustomer.call(knex, {
    input: { filters: { where: { [CUSTOMER.COLUMNS.PHONE_NUMBER]: input.phone_number } } }
  });
  if (!customer) throw InvalidCredentialsError();

  const ok = await bcrypt.compare(input.password, customer.password_hash);
  if (!ok) throw InvalidCredentialsError();

  const access_token = issueToken({
    fastify,
    payload: { customer_id: customer.customer_id, phone_number: customer.phone_number }
  });

  return {
    customer_id: customer.customer_id,
    phone_number: customer.phone_number,
    access_token
  };
};

module.exports = loginCustomerService;
