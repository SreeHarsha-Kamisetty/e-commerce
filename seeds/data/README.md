# Seed CSV dump

1000 synthetic products + matching USD prices across 10 categories (Electronics,
Apparel, Home, Beauty, Books, Toys, Sports, Grocery, Office, Pet) using
recognizable brand names (Apple, Nike, IKEA, Dyson, LEGO, Penguin, etc.).

> Note: these are realistic-looking synthetic rows, not scraped from live sites.
> Re-generate with `node scripts/generate-products-csv.js`.

## Files

- `products.csv` — 1000 rows, header included, matches `product` table.
- `prices.csv`   — 1000 rows, one USD price per product, matches `price` table.

Both use the existing schemas (`product_id`/`price_id` are pre-generated UUIDs).

## Load into Postgres

From a `psql` session against your DB:

```sql
\copy "product" (product_id,sku,name,description,brand,category,image_url,status,created_at,last_modified_at,created_by,last_modified_by) FROM 'seeds/data/products.csv' WITH (FORMAT csv, HEADER true);

\copy "price" (price_id,product_id,currency,cent_amount,fraction,status,created_at,last_modified_at,created_by,last_modified_by) FROM 'seeds/data/prices.csv' WITH (FORMAT csv, HEADER true);
```

Or one-shot from your shell (Windows PowerShell, adjust DB env vars):

```powershell
psql -h $env:DB_HOST -U $env:DB_USER -d $env:DB_NAME -c "\copy \"product\" FROM 'seeds/data/products.csv' WITH (FORMAT csv, HEADER true)"
psql -h $env:DB_HOST -U $env:DB_USER -d $env:DB_NAME -c "\copy \"price\"   FROM 'seeds/data/prices.csv'   WITH (FORMAT csv, HEADER true)"
```

After loading, the storefront PLP at `GET /api/v1/product?currency=USD` returns
populated results and the frontend will render them.

## Regenerate

```
node scripts/generate-products-csv.js
```

The generator uses a stable PRNG seed, so re-running produces a different set of
UUIDs but the same shape and category distribution.
