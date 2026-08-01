const { getPriceService, listPricesService } = require("../../modules/price/services");

function PriceApiRepo() {
  // DISTRIBUTED_SEAM
  async function getPrice({ input, fastify }) {
    return getPriceService({ fastify, input });
  }

  // DISTRIBUTED_SEAM
  async function listPrices({ input, fastify }) {
    return listPricesService({ fastify, input });
  }

  return { getPrice, listPrices };
}

module.exports = { PriceApiRepo };
