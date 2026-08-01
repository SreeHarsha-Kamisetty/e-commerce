/* eslint-disable */
/**
 * Scrape KPN Fresh category listings → products.csv + prices.csv
 *
 *   node scripts/scrape-kpnfresh.js [--limit 1000] [--delay 500]
 *
 * Strategy
 * --------
 * KPN Fresh is a Next.js site that embeds the server payload inside
 *   <script id="__NEXT_DATA__">…</script>
 * on every page. We walk category pages (`/<slug>/c/<id>`), paginate with
 * `?page=N`, parse the JSON, and flatten products into our schema.
 *
 * The shipped product/price schemas already expect
 *   { cent_amount, currency, fraction }
 * which is literally KPN's pricing model, so the mapping is 1:1.
 *
 * NOTE: For private dev seeding only. Do not redistribute the resulting CSVs.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const argv = process.argv.slice(2);
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};

const LIMIT = Number(arg("limit", 1000));
const DELAY_MS = Number(arg("delay", 500));
const MAX_PAGES_PER_CAT = Number(arg("maxPages", 12));
const UA = "Mozilla/5.0 (compatible; KPNDevSeedBot/1.0)";

const ROOT = "https://www.kpnfresh.com";
const OUT_DIR = path.join(__dirname, "..", "seeds", "data");
fs.mkdirSync(OUT_DIR, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fetchText(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html,*/*" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

function extractNextData(html) {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch {
    return null;
  }
}

function nestedPageProps(next) {
  let pp = next?.props?.pageProps;
  while (pp && pp.pageProps) pp = pp.pageProps;
  return pp || {};
}

async function getCategoryUrls() {
  console.log("→ downloading sitemap.xml…");
  const xml = await fetchText(`${ROOT}/sitemap.xml`);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const cats = locs.filter(u => /\/c\/[0-9_]+$/.test(u));
  // Keep only "top-level + second-level" category pages; drop promotional collections
  // by requiring the path to have exactly the `<slug>/c/<id>` shape.
  const clean = cats.filter(u => {
    try {
      const p = new URL(u).pathname.split("/").filter(Boolean);
      return p.length === 3 && p[1] === "c";
    } catch {
      return false;
    }
  });
  // de-dupe while keeping order
  return [...new Set(clean)];
}

function pickProductsFromPage(next) {
  const pp = nestedPageProps(next);
  const pr = pp.productResponse;
  if (!pr || pr.statusCode !== 200) return [];
  const d = pr.data || {};
  return d.products || d.items || d.results || [];
}

function pickPriceFromPack(pack) {
  const prices = pack?.prices || [];
  const incl = prices.find(p => p.type === "PRICE_INCL_TAX");
  return incl?.price || null;
}

function pickImage(pack) {
  const m = (pack?.media || [])[0] || {};
  return m.c2_image_url || m.c1_image_url || m.c3_image_url || null;
}

function csvEscape(v) {
  if (v === null || v === undefined) return "";
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}
function toCsv(rows, cols) {
  return cols.join(",") + "\n" + rows.map(r => cols.map(c => csvEscape(r[c])).join(",")).join("\n") + "\n";
}

(async () => {
  const now = new Date().toISOString();
  const ACTOR = "kpn-scrape";

  const productCols = [
    "product_id",
    "sku",
    "name",
    "description",
    "brand",
    "category",
    "image_url",
    "status",
    "created_at",
    "last_modified_at",
    "created_by",
    "last_modified_by"
  ];
  const priceCols = [
    "price_id",
    "product_id",
    "currency",
    "cent_amount",
    "fraction",
    "status",
    "created_at",
    "last_modified_at",
    "created_by",
    "last_modified_by"
  ];

  const products = [];
  const prices = [];
  const seenSku = new Set();

  const cats = await getCategoryUrls();
  console.log(`→ ${cats.length} category URLs from sitemap`);

  outer: for (const catUrl of cats) {
    for (let page = 1; page <= MAX_PAGES_PER_CAT; page++) {
      const url = `${catUrl}?page=${page}`;
      let html;
      try {
        html = await fetchText(url);
      } catch (e) {
        console.warn(`  ✗ ${url} — ${e.message}`);
        break;
      }
      const next = extractNextData(html);
      const items = pickProductsFromPage(next);
      if (!items.length) break;

      let added = 0;
      for (const it of items) {
        const sku = it.sku_code || it.ksin;
        if (!sku || seenSku.has(sku)) continue;
        const pack = (it.pack_list || [])[0];
        if (!pack) continue;
        const priceObj = pickPriceFromPack(pack);
        if (!priceObj || !priceObj.cent_amount) continue;

        const product_id = crypto.randomUUID();
        const category =
          (it.bread_crumbs && it.bread_crumbs[0]?.category_name) ||
          (it.primary_navigation_category_l0 || "").replace(/\s*\([^)]*\)\s*$/, "") ||
          "Grocery";

        const name = `${it.product_title}${pack.display_name ? ` — ${pack.display_name}` : ""}`;
        const brand = it.brand_name && it.brand_name !== "Unbranded" ? it.brand_name : null;
        const description = `${it.product_title} (${pack.display_name || "pack"})${brand ? ` by ${brand}` : ""}. From KPN Fresh.`;

        products.push({
          product_id,
          sku: String(sku),
          name,
          description,
          brand: brand || "Unbranded",
          category,
          image_url: pickImage(pack),
          status: "ACTIVE",
          created_at: now,
          last_modified_at: now,
          created_by: ACTOR,
          last_modified_by: ACTOR
        });

        prices.push({
          price_id: crypto.randomUUID(),
          product_id,
          currency: priceObj.currency || "INR",
          cent_amount: priceObj.cent_amount,
          fraction: priceObj.fraction || 100,
          status: "ACTIVE",
          created_at: now,
          last_modified_at: now,
          created_by: ACTOR,
          last_modified_by: ACTOR
        });

        seenSku.add(sku);
        added++;
        if (products.length >= LIMIT) break;
      }

      const catName = new URL(catUrl).pathname.split("/")[1];
      console.log(`  ${catName} p${page}: +${added} (total ${products.length})`);

      if (products.length >= LIMIT) break outer;
      if (added === 0) break; // probably duplicates / empty page
      await sleep(DELAY_MS);
    }
  }

  if (products.length < LIMIT) {
    console.warn(`⚠ only collected ${products.length} unique products (target ${LIMIT}).`);
  }

  const productsPath = path.join(OUT_DIR, "products.csv");
  const pricesPath = path.join(OUT_DIR, "prices.csv");
  fs.writeFileSync(productsPath, toCsv(products, productCols));
  fs.writeFileSync(pricesPath, toCsv(prices, priceCols));

  console.log(`\n✔ wrote ${products.length} products → ${productsPath}`);
  console.log(`✔ wrote ${prices.length} prices   → ${pricesPath}`);
  console.log("\nLoad with:");
  console.log(`  \\copy "product" (${productCols.join(",")}) FROM '${productsPath.replace(/\\/g, "/")}' WITH (FORMAT csv, HEADER true);`);
  console.log(`  \\copy "price"   (${priceCols.join(",")})   FROM '${pricesPath.replace(/\\/g, "/")}'   WITH (FORMAT csv, HEADER true);`);
})().catch(err => {
  console.error(err);
  process.exit(1);
});
