const { ProductRepo } = require("../../../repository/database");
const { ENTITY_STATUS } = require("../../../repository/database/model");
const { getAuditTimestamps } = require("../../../commons/mappers/audit-mapper");

const createProductService = async ({ fastify, input }) => {
  const { knex } = fastify;
  const { createProduct } = ProductRepo();
  const audit = getAuditTimestamps();
  const created = await createProduct.call(knex, {
    input: {
      sku: input.sku,
      name: input.name,
      description: input.description,
      brand: input.brand,
      category: input.category,
      image_url: input.image_url,
      status: ENTITY_STATUS.ACTIVE,
      created_at: audit.created_at,
      last_modified_at: audit.last_modified_at,
      created_by: input.created_by || "system",
      last_modified_by: input.created_by || "system"
    }
  });
  return { product_id: created.product_id };
};

module.exports = createProductService;
