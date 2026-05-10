const axios = require("axios");
const http = require("http");
const https = require("https");

const httpHttpAgentOpts = {
  keepAlive: true
};
const httpHttpsAgentOpts = {
  keepAlive: true
};

const client = axios.create({
  httpAgent: new http.Agent(httpHttpAgentOpts),
  httpsAgent: new https.Agent(httpHttpsAgentOpts),
  timeout: 10000
});

// eslint-disable-next-line complexity
const httpClient = ({ url, method, body, params, headers = {}, timeout, responseType }) => {
  return client({
    url,
    method,
    ...(body && { data: body }),
    ...(params && { params }),
    ...(headers && { headers }),
    ...(timeout && { timeout }),
    ...(responseType && { responseType })
  });
};

module.exports = httpClient;
