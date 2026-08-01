const { getProductService, listProductsService } = require("../../modules/catalog/services");

function CatalogApiRepo() {
  // DISTRIBUTED_SEAM — replace direct service calls with HTTP when catalog is extracted
  async function getProduct({ input, fastify }) {
    return getProductService({ fastify, input });
  }

  // DISTRIBUTED_SEAM
  async function listProducts({ input, fastify }) {
    return listProductsService({ fastify, input });
  }

  return { getProduct, listProducts };
}

module.exports = { CatalogApiRepo };
