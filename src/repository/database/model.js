const USER = {
  NAME: "user",
  COLUMNS: {
    USER_ID: "user_id",
    PHONE_NUMBER: "phone_number",
    NAME: "name",
    EMAIL: "email",
    CREATED_AT: "created_at",
    LAST_MODIFIED_AT: "last_modified_at",
    CREATED_BY: "created_by",
    LAST_MODIFIED_BY: "last_modified_by"
  }
};

const ROLE = {
  NAME: "role",
  COLUMNS: {
    ROLE_ID: "role_id",
    ROLE_NAME: "role_name"
  }
};

const PRIVILEGE = {
  NAME: "privilege",
  COLUMNS: {
    PRIVILEGE_ID: "privilege_id",
    PRIVILEGE_NAME: "privilege_name"
  }
};

const ROLE_PRIVILEGE = {
  NAME: "role_privilege",
  COLUMNS: {
    ROLE_ID: "role_id",
    PRIVILEGE_ID: "privilege_id"
  }
};

const USER_ROLE = {
  NAME: "user_role",
  COLUMNS: {
    USER_ID: "user_id",
    ROLE_ID: "role_id"
  }
};

const CUSTOMER = {
  NAME: "customer",
  COLUMNS: {
    CUSTOMER_ID: "customer_id",
    CUSTOMER_NAME: "customer_name",
    EMAIL: "email",
    PHONE_NUMBER: "phone_number"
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

module.exports = { USER, ROLE, PRIVILEGE, ROLE_PRIVILEGE, USER_ROLE, CUSTOMER, AUDIT_LOG };
