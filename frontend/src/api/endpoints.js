import { api } from "./client";

export const AuthAPI = {
  signup: body => api.post("/customer/signup", body).then(r => r.data),
  login: body => api.post("/customer/login", body).then(r => r.data),
  me: () => api.get("/customer/me").then(r => r.data)
};

export const ProductAPI = {
  list: params => api.get("/product", { params }).then(r => r.data),
  search: params => api.get("/product/search", { params }).then(r => r.data),
  get: (product_id, params) => api.get(`/product/${product_id}`, { params }).then(r => r.data)
};

export const CatalogAPI = {
  create: body => api.post("/catalog/product", body).then(r => r.data)
};

export const PriceAPI = {
  set: body => api.post("/price", body).then(r => r.data)
};

export const CartAPI = {
  get: () => api.get("/cart").then(r => r.data),
  add: body => api.post("/cart/item", body).then(r => r.data),
  remove: product_id => api.delete(`/cart/item/${product_id}`).then(r => r.data),
  clear: () => api.delete("/cart").then(r => r.data)
};

export const OrderAPI = {
  place: () => api.post("/order", {}).then(r => r.data),
  list: params => api.get("/order", { params }).then(r => r.data),
  get: order_id => api.get(`/order/${order_id}`).then(r => r.data)
};

export const PaymentAPI = {
  pay: body => api.post("/payment", body).then(r => r.data)
};

export const InvoiceAPI = {
  byOrder: order_id => api.get(`/invoice/order/${order_id}`).then(r => r.data),
  get: invoice_id => api.get(`/invoice/${invoice_id}`).then(r => r.data)
};
