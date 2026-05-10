const CACHED_KEY_TIMEOUT = 120;

const SUCCESS_RESPONSE = { success: true };

const FALSE_SUCCESS_RESPONSE = { success: false };

const EXCLUDED_API = ["/health", "/documentation"];

const DATE_TIME_CONFIG = {
  UTC: {
    timeZone: "UTC",
    format: "yyyy-mm-dd",
    locale: "en-US",
    hour12: false
  },
  INDIA: {
    timeZone: "Asia/Kolkata",
    format: "yyyy-mm-dd",
    locale: "en-US",
    hour12: false
  }
};

module.exports = {
  SUCCESS_RESPONSE,
  FALSE_SUCCESS_RESPONSE,
  EXCLUDED_API,
  CACHED_KEY_TIMEOUT,
  DATE_TIME_CONFIG
};
