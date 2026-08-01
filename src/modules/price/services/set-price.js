const { PriceRepo } = require("../../../repository/database");
const { ENTITY_STATUS } = require("../../../repository/database/model");
const { apiToDb, updatedAudit } = require("../../../commons/mappers/audit-mapper");

const setPriceService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { upsertPrice } = PriceRepo();
  const audit = apiToDb({ audit: {} });
  const updated = updatedAudit({ audit: {} });
  const row = await upsertPrice.call(knex, {
    input: {
      product_id: input.product_id,
      currency: input.currency,
      cent_amount: input.cent_amount,
      fraction: input.fraction ?? 2,
      status: ENTITY_STATUS.ACTIVE,
      audit,
      updated_audit: updated
    }
  });
  return {
    price_id: row.price_id,
    product_id: row.product_id,
    currency: row.currency,
    cent_amount: Number(row.cent_amount),
    fraction: row.fraction
  };
};

module.exports = setPriceService;
