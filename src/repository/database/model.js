const USER = {
  NAME: "user",
  COLUMNS: {
    USER_ID: "user_id",
    PHONE_NUMBER: "phone_number",
    NAME: "name",
    PASSWORD_HASH: "password_hash",
    ROLE: "role",
    STATUS: "status",
    CREATED_AT: "created_at",
    LAST_MODIFIED_AT: "last_modified_at",
    CREATED_BY: "created_by",
    LAST_MODIFIED_BY: "last_modified_by"
  }
};

const USER_ROLES = {
  ADMIN: "ADMIN",
  PRICE_MANAGER: "PRICE_MANAGER",
  CATALOG_MANAGER: "CATALOG_MANAGER"
};

const ROLE = {
  NAME: "role",
  COLUMNS: { ROLE_ID: "role_id", ROLE_NAME: "role_name" }
};

const PRIVILEGE = {
  NAME: "privilege",
  COLUMNS: { PRIVILEGE_ID: "privilege_id", PRIVILEGE_NAME: "privilege_name" }
};

const ROLE_PRIVILEGE = {
  NAME: "role_privilege",
  COLUMNS: { ROLE_ID: "role_id", PRIVILEGE_ID: "privilege_id" }
};

const USER_ROLE = {
  NAME: "user_role",
  COLUMNS: { USER_ID: "user_id", ROLE_ID: "role_id" }
};

const CUSTOMER = {
  NAME: "customer",
  COLUMNS: {
    CUSTOMER_ID: "customer_id",
    CUSTOMER_NAME: "customer_name",
    PHONE_NUMBER: "phone_number",
    PASSWORD_HASH: "password_hash",
    STATUS: "status",
    CREATED_AT: "created_at",
    LAST_MODIFIED_AT: "last_modified_at",
    CREATED_BY: "created_by",
    LAST_MODIFIED_BY: "last_modified_by"
  }
};

const AUDIT_LOG = {
  NAME: "audit_log",
  COLUMNS: {
    AUDIT_LOG_ID: "audit_log_id",
    ACTOR_TYPE: "actor_type",
    ACTOR_ID: "actor_id",
    ACTION: "action",
    ENTITY_TYPE: "entity_type",
    ENTITY_ID: "entity_id",
    DIFF: "diff",
    CREATED_AT: "created_at"
  }
};

const PRODUCT = {
  NAME: "product",
  COLUMNS: {
    PRODUCT_ID: "product_id",
    SKU: "sku",
    NAME: "name",
    DESCRIPTION: "description",
    BRAND: "brand",
    CATEGORY: "category",
    IMAGE_URL: "image_url",
    STATUS: "status",
    CREATED_AT: "created_at",
    LAST_MODIFIED_AT: "last_modified_at",
    CREATED_BY: "created_by",
    LAST_MODIFIED_BY: "last_modified_by"
  }
};

const PRICE = {
  NAME: "price",
  COLUMNS: {
    PRICE_ID: "price_id",
    PRODUCT_ID: "product_id",
    CURRENCY: "currency",
    CENT_AMOUNT: "cent_amount",
    FRACTION: "fraction",
    STATUS: "status",
    CREATED_AT: "created_at",
    LAST_MODIFIED_AT: "last_modified_at",
    CREATED_BY: "created_by",
    LAST_MODIFIED_BY: "last_modified_by"
  }
};

const CART = {
  NAME: "cart",
  COLUMNS: {
    CART_ID: "cart_id",
    CUSTOMER_ID: "customer_id",
    STATUS: "status",
    CREATED_AT: "created_at",
    LAST_MODIFIED_AT: "last_modified_at",
    CREATED_BY: "created_by",
    LAST_MODIFIED_BY: "last_modified_by"
  }
};

const CART_ITEM = {
  NAME: "cart_item",
  COLUMNS: {
    CART_ITEM_ID: "cart_item_id",
    CART_ID: "cart_id",
    PRODUCT_ID: "product_id",
    QUANTITY: "quantity",
    UNIT_CENT_AMOUNT: "unit_cent_amount",
    CURRENCY: "currency",
    STATUS: "status",
    CREATED_AT: "created_at",
    LAST_MODIFIED_AT: "last_modified_at",
    CREATED_BY: "created_by",
    LAST_MODIFIED_BY: "last_modified_by"
  }
};

const ORDER = {
  NAME: "customer_order",
  COLUMNS: {
    ORDER_ID: "order_id",
    CUSTOMER_ID: "customer_id",
    CURRENCY: "currency",
    TOTAL_CENT_AMOUNT: "total_cent_amount",
    PAYMENT_STATUS: "payment_status",
    STATUS: "status",
    CREATED_AT: "created_at",
    LAST_MODIFIED_AT: "last_modified_at",
    CREATED_BY: "created_by",
    LAST_MODIFIED_BY: "last_modified_by"
  }
};

const ORDER_ITEM = {
  NAME: "order_item",
  COLUMNS: {
    ORDER_ITEM_ID: "order_item_id",
    ORDER_ID: "order_id",
    PRODUCT_ID: "product_id",
    PRODUCT_NAME: "product_name",
    QUANTITY: "quantity",
    UNIT_CENT_AMOUNT: "unit_cent_amount",
    CURRENCY: "currency",
    LINE_CENT_AMOUNT: "line_cent_amount",
    STATUS: "status",
    CREATED_AT: "created_at",
    LAST_MODIFIED_AT: "last_modified_at",
    CREATED_BY: "created_by",
    LAST_MODIFIED_BY: "last_modified_by"
  }
};

const PAYMENT = {
  NAME: "payment",
  COLUMNS: {
    PAYMENT_ID: "payment_id",
    ORDER_ID: "order_id",
    CUSTOMER_ID: "customer_id",
    CURRENCY: "currency",
    CENT_AMOUNT: "cent_amount",
    METHOD: "method",
    PROVIDER_REF: "provider_ref",
    PAYMENT_STATE: "payment_state",
    STATUS: "status",
    CREATED_AT: "created_at",
    LAST_MODIFIED_AT: "last_modified_at",
    CREATED_BY: "created_by",
    LAST_MODIFIED_BY: "last_modified_by"
  }
};

const INVOICE = {
  NAME: "invoice",
  COLUMNS: {
    INVOICE_ID: "invoice_id",
    INVOICE_NUMBER: "invoice_number",
    ORDER_ID: "order_id",
    CUSTOMER_ID: "customer_id",
    CURRENCY: "currency",
    TOTAL_CENT_AMOUNT: "total_cent_amount",
    ISSUED_AT: "issued_at",
    STATUS: "status",
    CREATED_AT: "created_at",
    LAST_MODIFIED_AT: "last_modified_at",
    CREATED_BY: "created_by",
    LAST_MODIFIED_BY: "last_modified_by"
  }
};

const ENTITY_STATUS = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  DELETED: "DELETED"
};

const ORDER_PAYMENT_STATUS = {
  PENDING: "PENDING",
  PAID: "PAID",
  FAILED: "FAILED"
};

const PAYMENT_STATE = {
  INITIATED: "INITIATED",
  SUCCEEDED: "SUCCEEDED",
  FAILED: "FAILED"
};

const CART_STATUS = {
  OPEN: "OPEN",
  CHECKED_OUT: "CHECKED_OUT",
  ABANDONED: "ABANDONED"
};

module.exports = {
  USER,
  ROLE,
  PRIVILEGE,
  ROLE_PRIVILEGE,
  USER_ROLE,
  CUSTOMER,
  AUDIT_LOG,
  PRODUCT,
  PRICE,
  CART,
  CART_ITEM,
  ORDER,
  ORDER_ITEM,
  PAYMENT,
  INVOICE,
  ENTITY_STATUS,
  ORDER_PAYMENT_STATUS,
  PAYMENT_STATE,
  CART_STATUS,
  USER_ROLES
};
