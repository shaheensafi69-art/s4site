// S4 Beauty Master Product & Inventory Service

export interface ProductTier {
  id?: string;
  quantity: number;
  name: string;
  badge?: string;
  priceGBP: number;
  priceUSD: number;
  priceEUR: number;
  originalPriceGBP: number;
  savingsGBP: number;
  description: string;
  isFeatured?: boolean;
}

export interface ShippingRule {
  id: string;
  carrier: string;
  service_name: string;
  price_gbp: number;
  estimated_delivery: string;
  is_default: boolean;
}

export interface Voucher {
  code: string;
  discount_percent: number;
  discount_amount_gbp?: number;
  description?: string;
  is_active: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  volume: string;
  batchNumber: string;
  initialStock: number;
  currentStock: number;
  sku: string;
  inStock: boolean;
  basePriceGBP: number;
  originalPriceGBP: number;
  rating: number;
  reviewCount: number;
  tiers: ProductTier[];
  features: string[];
  clinicalStats?: Record<string, string>;
  ingredientsSummary: string;
  ingredientsInci?: string;
  usageInstructions?: string;
  origin?: string;
  images: {
    hero: string;
    gallery: string[];
  };
  shippingRules?: ShippingRule[];
  vouchers?: Voucher[];
}

export const S4_PRODUCT: Product = {
  id: "s4-hel-3ml",
  slug: "s4-hel",
  name: "S4 HEL Swiss Cellular Eyelash Serum",
  subtitle: "Natural Cellular Approach For Longer, Thicker & Denser Eyelashes",
  volume: "3.0 ml / 0.10 fl. oz.",
  batchNumber: "BATCH #04-CH (UK Dispatch)",
  initialStock: 120,
  currentStock: 118,
  sku: "S4-HEL-003ML-UK",
  inStock: true,
  basePriceGBP: 39.0,
  originalPriceGBP: 55.0,
  rating: 4.98,
  reviewCount: 184,
  tiers: [
    {
      id: "single",
      quantity: 1,
      name: "Single Reserve (3ml)",
      badge: "STARTER RITUAL",
      priceGBP: 39.0,
      priceUSD: 48.0,
      priceEUR: 45.0,
      originalPriceGBP: 55.0,
      savingsGBP: 16.0,
      description: "Complete 60–75 day introductory eyelash transformation with daily micro-dose precision.",
      isFeatured: false,
    },
    {
      id: "duo",
      quantity: 2,
      name: "Duo Radiance Ritual (2x 3ml)",
      badge: "MOST POPULAR • SAVE £40",
      priceGBP: 70.0,
      priceUSD: 88.0,
      priceEUR: 82.0,
      originalPriceGBP: 110.0,
      savingsGBP: 40.0,
      description: "Extended 5-month dual regimen to attain maximum lash thickness and follicle anchorage.",
      isFeatured: true,
    },
    {
      id: "trio",
      quantity: 3,
      name: "Master Atelier Trio (3x 3ml)",
      badge: "BEST VALUE • SAVE £71",
      priceGBP: 94.0,
      priceUSD: 120.0,
      priceEUR: 112.0,
      originalPriceGBP: 165.0,
      savingsGBP: 71.0,
      description: "Complete 9-month continuous regenerative cycle with complimentary VIP courier dispatch.",
      isFeatured: false,
    },
  ],
  features: [
    "Swiss Myristoyl Pentapeptide-17 cellular gene signal",
    "100% Prostaglandin-Free — Zero iris discoloration or fat atrophy",
    "Tear-neutral pH 7.0 ophthalmologist certified for sensitive eyes",
    "Safe with eyelash extensions & contact lenses (100% oil-free)",
    "Cold-seal obsidian apothecary UV-blocking glass cylinder",
  ],
  clinicalStats: {
    lash_density: "+82%",
    length_boost: "+64%",
    breakage_reduction: "-88%",
    follicle_anchorage: "+76%",
    patient_satisfaction: "98.4%",
    clinical_trial_duration: "28 Days",
  },
  ingredientsSummary:
    "Myristoyl Pentapeptide-17, Pure D-Biotin, Panax Ginseng Extract, Low-Molecular Hyaluronate (5kDa), Hydrolyzed Keratin, D-Alpha Tocopherol.",
  ingredientsInci:
    "Aqua/Water/Eau, Myristoyl Pentapeptide-17, Glycerin, Panax Ginseng Root Extract, Biotinoyl Tripeptide-1, Sodium Hyaluronate, Panthenol (Provitamin B5), Hydrolyzed Keratin, Camellia Sinensis (Green Tea) Leaf Extract, Tocopheryl Acetate, Phenoxyethanol, Ethylhexylglycerin.",
  usageInstructions:
    "Apply nightly onto clean, dry skin along the upper eyelash baseline using the micro-bristle applicator tip. One dip suffices for both eyes. Allow 90 seconds to absorb before applying nightly serums or creams.",
  origin: "Formulated in Zurich, Switzerland • Packaged & Tested in London, UK",
  images: {
    hero: "/frames/frame_0180.webp",
    gallery: [
      "/frames/frame_0180.webp",
      "/frames/frame_0450.webp",
      "/frames/frame_0780.webp",
      "/frames/frame_0850.webp",
    ],
  },
};

export const UK_REGIONS = [
  "England",
  "Scotland",
  "Wales",
  "Northern Ireland",
  "Greater London",
];

// Client-side helper to fetch live product from /api/product
export async function getLiveProduct(): Promise<Product> {
  try {
    const res = await fetch("/api/product", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to fetch product");
    const json = await res.json();
    if (json.success && json.product) {
      return json.product as Product;
    }
  } catch (err) {
    console.warn("[getLiveProduct] Fallback to default product:", err);
  }
  return S4_PRODUCT;
}
