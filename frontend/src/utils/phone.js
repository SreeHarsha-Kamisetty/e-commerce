export const IN_PHONE_REGEX = /^[6-9]\d{9}$/;

export const isValidIndianPhone = v => typeof v === "string" && IN_PHONE_REGEX.test(v);

export const PHONE_HELPER_TEXT =
  "10-digit Indian mobile starting with 6, 7, 8 or 9";
