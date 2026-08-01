const { PriceRepo } = require("../../../repository/database");
const { PRICE } = require("../../../repository/database/model");
const { ResourceNotFoundError } = require("../../../commons/errors");

const getPriceService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { getPrice } = PriceRepo();
  const where = { [PRICE.COLUMNS.PRODUCT_ID]: input.product_id };
  if (input.currency) where[PRICE.COLUMNS.CURRENCY] = input.currency;
  const price = await getPrice.call(knex, { input: { filters: { where } } });
  if (!price) throw ResourceNotFoundError({ message: "Price not found" });
  return { ...price, cent_amount: Number(price.cent_amount) };
};

module.exports = getPriceService;
