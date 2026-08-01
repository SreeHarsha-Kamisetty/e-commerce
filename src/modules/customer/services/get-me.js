const { CustomerRepo } = require("../../../repository/database");
const { CUSTOMER } = require("../../../repository/database/model");
const { ResourceNotFoundError } = require("../../../commons/errors");

const getMeService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { getCustomer } = CustomerRepo();
  const customer = await getCustomer.call(knex, {
    input: { filters: { where: { [CUSTOMER.COLUMNS.CUSTOMER_ID]: input.customer_id } } }
  });
  if (!customer) throw ResourceNotFoundError({ message: "Customer not found" });
  return {
    customer_id: customer.customer_id,
    customer_name: customer.customer_name,
    phone_number: customer.phone_number
  };
};

module.exports = getMeService;
