/**
 * Indian mobile number: exactly 10 digits, starts with 6/7/8/9.
 * Used both as an AJV `pattern` and at runtime where needed.
 */
const IN_PHONE_PATTERN = "^[6-9][0-9]{9}$";
const IN_PHONE_REGEX = new RegExp(IN_PHONE_PATTERN);

const isValidIndianPhone = v => typeof v === "string" && IN_PHONE_REGEX.test(v);

module.exports = { IN_PHONE_PATTERN, IN_PHONE_REGEX, isValidIndianPhone };
