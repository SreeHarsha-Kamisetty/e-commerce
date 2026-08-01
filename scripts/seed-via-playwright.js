/* eslint-disable */
/**
 * Mock real customer journeys via Playwright's HTTP client (same Playwright,
 * no Chrome — 1000+ orders through a browser would take hours; this hits the
 * same endpoints the SPA hits and finishes in minutes).
 *
 *   node scripts/seed-via-playwright.js \
 *     [--base http://localhost:4444] \
 *     [--customers 100] [--orders 1000] [--items 10] \
 *     [--concurrency 8]
 *
 * What it does, per customer:
 *   POST /customer/signup  (fall back to /login if phone exists)
 *   loop (≈ orders/customer times):
 *     POST /cart/item × N   (until ≥ N items AND ≥ ₹300–400 total)
 *     POST /order
 *     POST /payment         (random method)
 *
 * Self-healing auth: any 401 triggers a silent re-login + single retry,
 * so JWT expiry or a backend secret rotation mid-run won't kill the run.
 */
const { request } = require("@playwright/test");
const { performance } = require("perf_hooks");

const argv = process.argv.slice(2);
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};

const BASE_URL = arg("base", "http://localhost:4444");
const N_CUSTOMERS = Number(arg("customers", 100));
const N_ORDERS = Number(arg("orders", 1000));
const MIN_ITEMS = Number(arg("items", 10));
const MIN_RUPEES_LO = 300;
const MIN_RUPEES_HI = 800;
const CONCURRENCY = Number(arg("concurrency", 8));
const PASSWORD = arg("password", "Password@123");
const PHONE_BASE = BigInt(arg("phoneBase", "9000000000"));
// When set, skip signup entirely — log in to the first N customers in the
// phone range that authenticate successfully. Useful when the rows already
// exist (e.g. between re-runs) or you have your own seed accounts.
const USE_EXISTING = argv.includes("--existing") || argv.includes("--use-existing");
const SCAN_LIMIT = Number(arg("scanLimit", N_CUSTOMERS * 5));
const METHODS = ["CARD", "UPI", "WALLET", "COD"];

const rand = arr => arr[Math.floor(Math.random() * arr.length)];
const randInt = (lo, hi) => Math.floor(Math.random() * (hi - lo + 1)) + lo;
const shuffle = a =>
  a
    .map(v => [Math.random(), v])
    .sort((x, y) => x[0] - y[0])
    .map(x => x[1]);

async function loadCatalog(api) {
  const products = [];
  for (let offset = 0; offset < 10000; offset += 100) {
    const r = await api.get("/api/v1/product", {
      params: { limit: 100, offset, currency: "INR" }
    });
    if (!r.ok()) break;
    const body = await r.json();
    if (!Array.isArray(body.items) || body.items.length === 0) break;
    for (const p of body.items) {
      if (p && p.price && p.price.cent_amount > 0) products.push(p);
    }
    if (body.items.length < 100) break;
  }
  return products;
}

async function login(api, phone) {
  const r = await api.post("/api/v1/customer/login", {
    data: { phone_number: phone, password: PASSWORD }
  });
  if (!r.ok()) throw new Error(`login ${r.status()}: ${await r.text()}`);
  return (await r.json()).access_token;
}

async function signupOrLogin(api, phone, name) {
  const sr = await api.post("/api/v1/customer/signup", {
    data: { customer_name: name, phone_number: phone, password: PASSWORD }
  });
  if (sr.ok()) return (await sr.json()).access_token;
  // Phone collision (re-run) → log in instead
  return login(api, phone);
}

/**
 * Authed HTTP call with automatic re-login on 401.
 * Mutates cust.token in place so subsequent calls use the fresh one.
 */
async function authed(api, cust, method, path, opts = {}) {
  const send = () =>
    api[method](path, {
      ...opts,
      headers: { ...(opts.headers || {}), Authorization: `Bearer ${cust.token}` }
    });

  let r = await send();
  if (r.status() === 401) {
    // Token went stale (expired, secret rotated, etc) — refresh and retry once.
    cust.token = await login(api, cust.phone);
    r = await send();
  }
  return r;
}

async function placeOneOrder({ api, cust, products }) {
  const targetMinCents = randInt(MIN_RUPEES_LO, MIN_RUPEES_HI) * 100;
  const picks = shuffle(products);

  let totalCents = 0;
  let itemCount = 0;
  let i = 0;
  while (i < picks.length && (itemCount < MIN_ITEMS || totalCents < targetMinCents)) {
    const p = picks[i++];
    const r = await authed(api, cust, "post", "/api/v1/cart/item", {
      data: {
        product_id: p.product_id,
        quantity: 1,
        currency: p.price.currency || "INR"
      }
    });
    if (!r.ok()) continue;
    totalCents += p.price.cent_amount;
    itemCount += 1;
  }

  const or = await authed(api, cust, "post", "/api/v1/order", { data: {} });
  if (!or.ok()) throw new Error(`order ${or.status()}: ${await or.text()}`);
  const order = await or.json();

  const pr = await authed(api, cust, "post", "/api/v1/payment", {
    data: { order_id: order.order_id, method: rand(METHODS) }
  });
  if (!pr.ok()) throw new Error(`payment ${pr.status()}: ${await pr.text()}`);

  return { itemCount, totalCents };
}

async function main() {
  const api = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: { "x-channel-id": "WEB" },
    timeout: 30000
  });

  console.log(`→ loading catalog from ${BASE_URL}`);
  const products = await loadCatalog(api);
  console.log(`  loaded ${products.length} priced products`);
  if (products.length < MIN_ITEMS + 5) {
    throw new Error(
      `not enough priced products (need ≥ ${MIN_ITEMS + 5}, have ${products.length})`
    );
  }

  const customers = [];
  if (USE_EXISTING) {
    // Scan forward from PHONE_BASE, logging in to the first N_CUSTOMERS that
    // authenticate. Phones whose login fails (don't exist, wrong password)
    // are skipped silently up to SCAN_LIMIT.
    console.log(
      `→ logging in to ${N_CUSTOMERS} existing customers ` +
        `(from phone ${PHONE_BASE}, scan ≤ ${SCAN_LIMIT})`
    );
    let scanned = 0;
    for (let i = 0n; customers.length < N_CUSTOMERS && scanned < SCAN_LIMIT; i++, scanned++) {
      const phone = String(PHONE_BASE + i);
      try {
        const token = await login(api, phone);
        customers.push({ phone, name: `existing-${phone}`, token });
        if (customers.length % 25 === 0) console.log(`  ${customers.length} found`);
      } catch {
        // not a usable account — skip
      }
    }
    if (!customers.length) {
      throw new Error(
        `no existing customers logged in (scanned ${scanned} phones from ${PHONE_BASE}). ` +
          `Drop --existing to create new ones, or pass --phoneBase / --password.`
      );
    }
    console.log(`  ready with ${customers.length} customers (scanned ${scanned})`);
  } else {
    console.log(`→ creating ${N_CUSTOMERS} customers (phone base ${PHONE_BASE})`);
    for (let i = 0n; i < BigInt(N_CUSTOMERS); i++) {
      const phone = String(PHONE_BASE + i);
      const name = `Seed User ${String(Number(i) + 1).padStart(3, "0")}`;
      try {
        const token = await signupOrLogin(api, phone, name);
        customers.push({ phone, name, token });
      } catch (e) {
        console.warn(`  ! ${phone}: ${e.message}`);
      }
      if ((Number(i) + 1) % 25 === 0) console.log(`  ${Number(i) + 1} done`);
    }
    console.log(`  ready with ${customers.length} customers`);
    if (!customers.length) throw new Error("no usable customers");
  }

  const ordersPerCustomer = Math.ceil(N_ORDERS / customers.length);
  console.log(
    `→ placing ${N_ORDERS} orders ` +
      `(~${ordersPerCustomer}/customer, concurrency ${CONCURRENCY}, ` +
      `min ${MIN_ITEMS} items, target ₹${MIN_RUPEES_LO}-${MIN_RUPEES_HI})`
  );

  let placed = 0;
  let failed = 0;
  let refreshed = 0;
  let custCursor = 0;
  const t0 = performance.now();
  const totals = [];

  async function worker() {
    while (true) {
      const idx = custCursor++;
      if (idx >= customers.length) return;
      const cust = customers[idx];
      const originalToken = cust.token;
      for (let o = 0; o < ordersPerCustomer; o++) {
        if (placed + failed >= N_ORDERS) return;
        try {
          const { totalCents } = await placeOneOrder({ api, cust, products });
          placed++;
          totals.push(totalCents);
          if (cust.token !== originalToken && o === 0) refreshed++;
          if (placed % 100 === 0) {
            const secs = ((performance.now() - t0) / 1000).toFixed(1);
            const rate = (placed / Number(secs)).toFixed(1);
            console.log(
              `  ${placed}/${N_ORDERS}  (${secs}s, ${rate}/s, ${refreshed} token refreshes)`
            );
          }
        } catch (e) {
          failed++;
          if (failed <= 10) console.warn(`  ! ${cust.phone}: ${e.message}`);
        }
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const secs = ((performance.now() - t0) / 1000).toFixed(1);
  const avg = totals.length ? totals.reduce((a, b) => a + b, 0) / totals.length / 100 : 0;
  const min = totals.length ? Math.min(...totals) / 100 : 0;
  const max = totals.length ? Math.max(...totals) / 100 : 0;
  console.log(
    `\n✔ placed ${placed} orders (${failed} failed, ${refreshed} token refreshes) in ${secs}s`
  );
  console.log(
    `  order total: min ₹${min.toFixed(2)}  avg ₹${avg.toFixed(2)}  max ₹${max.toFixed(2)}`
  );

  await api.dispose();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
