/* eslint-disable */
/**
 * Generates 1000 products + matching USD prices as CSV files
 * shaped for direct `\copy` into the `product` and `price` tables.
 *
 *   node scripts/generate-products-csv.js
 *
 * Outputs:
 *   seeds/data/products.csv
 *   seeds/data/prices.csv
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const OUT_DIR = path.join(__dirname, "..", "seeds", "data");
fs.mkdirSync(OUT_DIR, { recursive: true });

const now = new Date().toISOString();
const ACTOR = "seed";

// Category → { brands, templates, descriptors, priceRange (USD cents) }
const CATALOG = {
  Electronics: {
    brands: ["Apple", "Samsung", "Sony", "LG", "Bose", "Dell", "HP", "Lenovo", "Asus", "Anker"],
    templates: [
      "Wireless Earbuds Pro",
      "Noise Cancelling Headphones",
      "4K Ultra HD Smart TV 55\"",
      "Bluetooth Soundbar",
      "Gaming Laptop 15.6\"",
      "Ultrabook 14\"",
      "Smartphone Pro Max",
      "Tablet 11\" 256GB",
      "Smartwatch Series 9",
      "Mechanical Keyboard RGB",
      "Wireless Mouse",
      "Portable SSD 1TB",
      "USB-C Hub 7-in-1",
      "65W Fast Charger",
      "Action Camera 4K"
    ],
    descriptors: ["Pro", "Lite", "Max", "Ultra", "Gen 5", "2025 Edition", "Limited"],
    priceRange: [4999, 199999]
  },
  Apparel: {
    brands: ["Nike", "Adidas", "Puma", "Levi's", "Uniqlo", "Zara", "H&M", "Under Armour", "Reebok", "Calvin Klein"],
    templates: [
      "Performance Running Shoes",
      "Classic Sneakers",
      "Slim Fit Jeans",
      "Cotton Crew T-Shirt",
      "Hooded Sweatshirt",
      "Bomber Jacket",
      "Athletic Shorts",
      "Polo Shirt",
      "Down Puffer Jacket",
      "Yoga Leggings",
      "Wool Beanie",
      "Leather Belt",
      "Canvas Backpack",
      "Cap Adjustable"
    ],
    descriptors: ["Black", "White", "Navy", "Grey", "Olive", "Red", "Beige"],
    priceRange: [999, 24999]
  },
  Home: {
    brands: ["IKEA", "Dyson", "Philips", "KitchenAid", "Cuisinart", "Ninja", "Instant Pot", "Le Creuset", "Brita", "Shark"],
    templates: [
      "Cordless Vacuum Cleaner",
      "Espresso Machine",
      "Air Fryer 6QT",
      "Stand Mixer 5Qt",
      "Cast Iron Skillet 12\"",
      "Memory Foam Pillow",
      "Linen Bed Sheet Set Queen",
      "LED Floor Lamp",
      "Robot Vacuum",
      "Smart Thermostat",
      "Water Filter Pitcher",
      "Knife Set 8-piece",
      "Toaster 4-slice",
      "Throw Blanket Sherpa"
    ],
    descriptors: ["Black", "Stainless", "White", "Compact", "XL", "Smart"],
    priceRange: [1499, 89999]
  },
  Beauty: {
    brands: ["L'Oréal", "Maybelline", "Estée Lauder", "Clinique", "MAC", "NYX", "Olay", "Neutrogena", "CeraVe", "The Ordinary"],
    templates: [
      "Hydrating Serum 30ml",
      "Vitamin C Brightening Cream",
      "Matte Liquid Lipstick",
      "Volumizing Mascara",
      "Foundation 30ml",
      "Hyaluronic Acid Toner",
      "Niacinamide Serum 30ml",
      "Daily SPF 50 Sunscreen",
      "Anti-Aging Night Cream",
      "Micellar Cleansing Water 400ml",
      "Eye Shadow Palette 12-color",
      "Retinol Renewal Cream"
    ],
    descriptors: ["Sensitive", "Original", "Sheer", "Bold", "Travel Size"],
    priceRange: [499, 9999]
  },
  Books: {
    brands: ["Penguin", "HarperCollins", "Simon & Schuster", "Random House", "Macmillan", "Hachette", "Vintage", "O'Reilly", "Wiley", "Pearson"],
    templates: [
      "The Silent River — Novel",
      "Atomic Habits Workbook",
      "Designing Data-Intensive Applications",
      "Clean Architecture",
      "Sapiens: A Brief History",
      "Educated: A Memoir",
      "Where the Crawdads Sing",
      "The Pragmatic Programmer",
      "Deep Work",
      "The Great Gatsby Anniversary Ed.",
      "Becoming",
      "Cooking with Fire"
    ],
    descriptors: ["Paperback", "Hardcover", "Anniversary Edition", "Boxed Set"],
    priceRange: [899, 4999]
  },
  Toys: {
    brands: ["LEGO", "Hasbro", "Mattel", "Fisher-Price", "Melissa & Doug", "Nintendo", "Funko", "Playmobil", "Hot Wheels", "Nerf"],
    templates: [
      "Classic Building Bricks 1500pc",
      "Wooden Train Set",
      "Action Figure Collector",
      "Board Game Family Edition",
      "Plush Teddy Bear 24\"",
      "Remote Control Car",
      "Drone with Camera",
      "Magnetic Tiles 100pc",
      "Puzzle 1000pc",
      "Foam Blaster",
      "Dollhouse Cottage"
    ],
    descriptors: ["Edition", "Deluxe", "Mini", "Glow"],
    priceRange: [799, 19999]
  },
  Sports: {
    brands: ["Wilson", "Spalding", "Yonex", "Decathlon", "Coleman", "Yeti", "Hydro Flask", "GoPro", "Fitbit", "Garmin"],
    templates: [
      "Basketball Official Size",
      "Tennis Racquet Pro",
      "Yoga Mat Eco 6mm",
      "Dumbbell Set 20lb",
      "Insulated Water Bottle 32oz",
      "Camping Tent 4-Person",
      "Hiking Backpack 45L",
      "Cycling Helmet",
      "Jump Rope Speed",
      "Running Belt"
    ],
    descriptors: ["Pro", "Lite", "Trail", "All-Weather"],
    priceRange: [999, 39999]
  },
  Grocery: {
    brands: ["Nestle", "Kellogg's", "Lindt", "Lavazza", "Twinings", "Heinz", "Tabasco", "Barilla", "Quaker", "Pepperidge Farm"],
    templates: [
      "Dark Chocolate Bar 70% 100g",
      "Espresso Coffee Beans 1kg",
      "English Breakfast Tea 100ct",
      "Whole Grain Pasta 500g",
      "Granola Cereal 750g",
      "Hot Sauce Original 150ml",
      "Olive Oil Extra Virgin 1L",
      "Honey Raw 500g",
      "Almond Butter 340g",
      "Trail Mix 1kg"
    ],
    descriptors: ["Organic", "No Sugar", "Family Pack", "Single Origin"],
    priceRange: [299, 4999]
  },
  Office: {
    brands: ["Pilot", "Moleskine", "Logitech", "Herman Miller", "Steelcase", "3M", "Bic", "Faber-Castell", "Pentel", "Casio"],
    templates: [
      "Ergonomic Office Chair",
      "Adjustable Standing Desk 60\"",
      "Mechanical Pencil 0.5mm",
      "Notebook A5 Ruled",
      "Wireless Presenter",
      "Sticky Notes Pack 12",
      "Calculator Scientific",
      "Whiteboard Magnetic 36\"x48\"",
      "Desk Organizer Bamboo",
      "Monitor Arm Single"
    ],
    descriptors: ["Black", "Walnut", "White", "Pro"],
    priceRange: [499, 89999]
  },
  Pet: {
    brands: ["Purina", "Royal Canin", "Hill's", "PetSafe", "Kong", "Furbo", "Frisco", "Wellness", "Blue Buffalo", "Acana"],
    templates: [
      "Dry Dog Food 15lb",
      "Cat Food Salmon 7lb",
      "Interactive Cat Toy",
      "Dog Chew Toy Rubber",
      "Pet Carrier Medium",
      "Cat Litter Clumping 20lb",
      "Smart Pet Camera",
      "Dog Leash 6ft",
      "Aquarium Filter 30gal"
    ],
    descriptors: ["Grain-Free", "Puppy", "Adult", "Senior"],
    priceRange: [799, 14999]
  }
};

// Simple deterministic-ish PRNG so reruns are stable
let seed = 0xC0FFEE;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = arr => arr[Math.floor(rnd() * arr.length)];
const randInt = (lo, hi) => Math.floor(rnd() * (hi - lo + 1)) + lo;

// ---- generate ----
const products = [];
const prices = [];
const skus = new Set();
const TARGET = 1000;

const categoryNames = Object.keys(CATALOG);

while (products.length < TARGET) {
  const category = pick(categoryNames);
  const cat = CATALOG[category];
  const brand = pick(cat.brands);
  const template = pick(cat.templates);
  const descriptor = pick(cat.descriptors);
  const variant = randInt(1, 999);

  const name = `${brand} ${template} — ${descriptor}`;
  const skuBase = (brand + "-" + template).toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");
  const sku = `${skuBase}-${variant.toString().padStart(3, "0")}`;
  if (skus.has(sku)) continue;
  skus.add(sku);

  const product_id = crypto.randomUUID();
  const description = `${brand} ${template} in ${descriptor.toLowerCase()} variant. Quality ${category.toLowerCase()} product designed for everyday use, backed by ${brand}'s reputation. Model ref. ${variant}.`;
  const image_url = `https://placehold.co/600x600/eeeeee/111827?text=${encodeURIComponent(brand + " " + template)}`;

  products.push({
    product_id,
    sku,
    name,
    description,
    brand,
    category,
    image_url,
    status: "ACTIVE",
    created_at: now,
    last_modified_at: now,
    created_by: ACTOR,
    last_modified_by: ACTOR
  });

  const [lo, hi] = cat.priceRange;
  // Round to nearest 99 cents for realism (e.g., 1999, 4999)
  const raw = randInt(lo, hi);
  const cent_amount = Math.max(99, Math.round(raw / 100) * 100 - 1);

  prices.push({
    price_id: crypto.randomUUID(),
    product_id,
    currency: "USD",
    cent_amount,
    fraction: 2,
    status: "ACTIVE",
    created_at: now,
    last_modified_at: now,
    created_by: ACTOR,
    last_modified_by: ACTOR
  });
}

// ---- write CSV ----
const csvEscape = v => {
  if (v === null || v === undefined) return "";
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
};

const toCsv = (rows, columns) => {
  const head = columns.join(",");
  const body = rows.map(r => columns.map(c => csvEscape(r[c])).join(",")).join("\n");
  return head + "\n" + body + "\n";
};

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

const productsCsvPath = path.join(OUT_DIR, "products.csv");
const pricesCsvPath = path.join(OUT_DIR, "prices.csv");

fs.writeFileSync(productsCsvPath, toCsv(products, productCols));
fs.writeFileSync(pricesCsvPath, toCsv(prices, priceCols));

console.log(`Wrote ${products.length} products → ${productsCsvPath}`);
console.log(`Wrote ${prices.length} prices   → ${pricesCsvPath}`);
console.log("\nLoad into Postgres with:");
console.log(`  \\copy "product" (${productCols.join(",")}) FROM '${productsCsvPath.replace(/\\/g, "/")}' WITH (FORMAT csv, HEADER true);`);
console.log(`  \\copy "price"   (${priceCols.join(",")})   FROM '${pricesCsvPath.replace(/\\/g, "/")}'   WITH (FORMAT csv, HEADER true);`);
