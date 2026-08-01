const { createProductSchema } = require("./create-product");
const { listProductsSchema } = require("./list-products");
const { getProductSchema } = require("./get-product");

module.exports = { createProductSchema, listProductsSchema, getProductSchema };
