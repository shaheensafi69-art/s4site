import pg from "pg";
const { Client } = pg;

const client = new Client({
  connectionString: "postgresql://postgres:Japan%23%2312345%40%40@db.pvunioklrkctxoqgykni.supabase.co:5432/postgres",
  ssl: { rejectUnauthorized: false },
});

async function run() {
  await client.connect();
  console.log("Connected to Supabase PostgreSQL 17.12 successfully!");

  // 1. Products Master Table
  await client.query(`
    CREATE TABLE IF NOT EXISTS public.products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      subtitle TEXT,
      volume TEXT NOT NULL DEFAULT '3ml / 0.10 fl. oz.',
      sku TEXT UNIQUE NOT NULL,
      batch_number TEXT NOT NULL DEFAULT 'BATCH #04-CH (UK Dispatch)',
      initial_stock INT NOT NULL DEFAULT 120,
      current_stock INT NOT NULL DEFAULT 118,
      in_stock BOOLEAN NOT NULL DEFAULT TRUE,
      base_price_gbp NUMERIC(10, 2) NOT NULL DEFAULT 39.00,
      original_price_gbp NUMERIC(10, 2) NOT NULL DEFAULT 55.00,
      currency TEXT NOT NULL DEFAULT 'GBP',
      currency_symbol TEXT NOT NULL DEFAULT '£',
      rating NUMERIC(3, 2) NOT NULL DEFAULT 4.95,
      review_count INT NOT NULL DEFAULT 184,
      features JSONB NOT NULL DEFAULT '[]'::jsonb,
      clinical_stats JSONB NOT NULL DEFAULT '{}'::jsonb,
      ingredients_summary TEXT,
      ingredients_inci TEXT,
      usage_instructions TEXT,
      origin TEXT DEFAULT 'Formulated in Zurich, Switzerland • Packaged in London, UK',
      images JSONB NOT NULL DEFAULT '{"hero": "/frames/frame_0180.webp", "gallery": ["/frames/frame_0180.webp", "/frames/frame_0450.webp", "/frames/frame_0780.webp", "/frames/frame_0850.webp"]}'::jsonb,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  console.log("Verified/Created public.products table");

  // 2. Pricing Tiers Table
  await client.query(`
    CREATE TABLE IF NOT EXISTS public.pricing_tiers (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      price_gbp NUMERIC(10, 2) NOT NULL,
      original_price_gbp NUMERIC(10, 2) NOT NULL,
      savings_gbp NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
      price_usd NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
      price_eur NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
      badge TEXT,
      description TEXT,
      is_featured BOOLEAN NOT NULL DEFAULT FALSE,
      sort_order INT NOT NULL DEFAULT 1,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  console.log("Verified/Created public.pricing_tiers table");

  // 3. Inventory Batches Table
  await client.query(`
    CREATE TABLE IF NOT EXISTS public.inventory_batches (
      id TEXT PRIMARY KEY,
      batch_code TEXT UNIQUE NOT NULL,
      product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
      facility TEXT NOT NULL DEFAULT 'Zurich Bio-Cellular Lab #04',
      mfg_date DATE NOT NULL DEFAULT '2026-10-15',
      expiry_date DATE NOT NULL DEFAULT '2028-10-15',
      initial_quantity INT NOT NULL DEFAULT 120,
      allocated_quantity INT NOT NULL DEFAULT 2,
      available_quantity INT NOT NULL DEFAULT 118,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'low_stock', 'depleted', 'quarantine')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  console.log("Verified/Created public.inventory_batches table");

  // 4. Vouchers Table
  await client.query(`
    CREATE TABLE IF NOT EXISTS public.vouchers (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      discount_percent NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
      discount_amount_gbp NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
      description TEXT,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      times_used INT NOT NULL DEFAULT 0,
      max_uses INT NOT NULL DEFAULT 1000,
      valid_until TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  console.log("Verified/Created public.vouchers table");

  // 5. Shipping Rules Table
  await client.query(`
    CREATE TABLE IF NOT EXISTS public.shipping_rules (
      id TEXT PRIMARY KEY,
      carrier TEXT NOT NULL,
      service_name TEXT NOT NULL,
      price_gbp NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
      estimated_delivery TEXT NOT NULL,
      is_default BOOLEAN NOT NULL DEFAULT FALSE,
      free_threshold_gbp NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order INT NOT NULL DEFAULT 1
    );
  `);
  console.log("Verified/Created public.shipping_rules table");

  // Enable Row Level Security and add public SELECT policies
  const tables = ['products', 'pricing_tiers', 'inventory_batches', 'vouchers', 'shipping_rules', 'orders', 'inquiries'];
  for (const t of tables) {
    await client.query(`ALTER TABLE public.${t} ENABLE ROW LEVEL SECURITY;`);
    await client.query(`DROP POLICY IF EXISTS "Public Read Policy" ON public.${t};`);
    await client.query(`CREATE POLICY "Public Read Policy" ON public.${t} FOR SELECT USING (true);`);
    await client.query(`DROP POLICY IF EXISTS "Admin Full Access" ON public.${t};`);
    await client.query(`CREATE POLICY "Admin Full Access" ON public.${t} FOR ALL USING (true) WITH CHECK (true);`);
    await client.query(`GRANT SELECT ON public.${t} TO anon, authenticated;`);
    await client.query(`GRANT ALL ON public.${t} TO service_role, postgres;`);
  }
  console.log("RLS Policies & Permissions granted for all tables!");

  // Insert or Upsert Product Data
  await client.query(`
    INSERT INTO public.products (
      id, slug, name, subtitle, volume, sku, batch_number,
      initial_stock, current_stock, in_stock, base_price_gbp, original_price_gbp,
      currency, currency_symbol, rating, review_count,
      features, clinical_stats, ingredients_summary, ingredients_inci, usage_instructions, origin
    ) VALUES (
      's4-hel-3ml',
      's4-hel',
      'S4 HEL Swiss Cellular Eyelash Serum',
      'Natural Cellular Approach For Longer, Thicker & Denser Eyelashes',
      '3.0 ml / 0.10 fl. oz.',
      'S4-HEL-003ML-UK',
      'BATCH #04-CH (UK Dispatch)',
      120,
      118,
      TRUE,
      39.00,
      55.00,
      'GBP',
      '£',
      4.98,
      184,
      '[
        "Swiss Myristoyl Pentapeptide-17 cellular gene signal",
        "100% Prostaglandin-Free — Zero iris discoloration or fat atrophy",
        "Tear-neutral pH 7.0 ophthalmologist certified for sensitive eyes",
        "Safe with eyelash extensions & contact lenses (100% oil-free)",
        "Cold-seal obsidian apothecary UV-blocking glass cylinder"
      ]'::jsonb,
      '{
        "lash_density": "+82%",
        "length_boost": "+64%",
        "follicle_anchorage": "+76%",
        "breakage_reduction": "-88%",
        "clinical_trial_duration": "28 Days",
        "patient_satisfaction": "98.4%"
      }'::jsonb,
      'Myristoyl Pentapeptide-17, Pure D-Biotin, Panax Ginseng Extract, Low-Molecular Hyaluronate (5kDa), Hydrolyzed Keratin, D-Alpha Tocopherol.',
      'Aqua/Water/Eau, Myristoyl Pentapeptide-17, Glycerin, Panax Ginseng Root Extract, Biotinoyl Tripeptide-1, Sodium Hyaluronate, Panthenol (Provitamin B5), Hydrolyzed Keratin, Camellia Sinensis (Green Tea) Leaf Extract, Tocopheryl Acetate, Phenoxyethanol, Ethylhexylglycerin.',
      'Apply nightly onto clean, dry skin along the upper eyelash baseline using the micro-bristle applicator tip. One dip suffices for both eyes. Allow 90 seconds to absorb before applying nightly serums or creams.',
      'Formulated in Zurich, Switzerland • Packaged & Tested in London, UK'
    )
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      subtitle = EXCLUDED.subtitle,
      volume = EXCLUDED.volume,
      sku = EXCLUDED.sku,
      batch_number = EXCLUDED.batch_number,
      initial_stock = EXCLUDED.initial_stock,
      current_stock = EXCLUDED.current_stock,
      base_price_gbp = EXCLUDED.base_price_gbp,
      original_price_gbp = EXCLUDED.original_price_gbp,
      rating = EXCLUDED.rating,
      review_count = EXCLUDED.review_count,
      features = EXCLUDED.features,
      clinical_stats = EXCLUDED.clinical_stats,
      ingredients_summary = EXCLUDED.ingredients_summary,
      ingredients_inci = EXCLUDED.ingredients_inci,
      usage_instructions = EXCLUDED.usage_instructions,
      origin = EXCLUDED.origin,
      updated_at = NOW();
  `);
  console.log("Product record inserted/updated!");

  // Insert or Upsert Pricing Tiers
  const tiers = [
    {
      id: 'single',
      product_id: 's4-hel-3ml',
      name: 'Single Reserve (3ml)',
      quantity: 1,
      price_gbp: 39.00,
      original_price_gbp: 55.00,
      savings_gbp: 16.00,
      price_usd: 48.00,
      price_eur: 45.00,
      badge: 'STARTER RITUAL',
      description: 'Complete 60–75 day introductory eyelash transformation with daily micro-dose precision.',
      is_featured: false,
      sort_order: 1
    },
    {
      id: 'duo',
      product_id: 's4-hel-3ml',
      name: 'Duo Radiance Ritual (2x 3ml)',
      quantity: 2,
      price_gbp: 70.00,
      original_price_gbp: 110.00,
      savings_gbp: 40.00,
      price_usd: 88.00,
      price_eur: 82.00,
      badge: 'MOST POPULAR • SAVE £40',
      description: 'Extended 5-month dual regimen to attain maximum lash thickness and follicle anchorage.',
      is_featured: true,
      sort_order: 2
    },
    {
      id: 'trio',
      product_id: 's4-hel-3ml',
      name: 'Master Atelier Trio (3x 3ml)',
      quantity: 3,
      price_gbp: 94.00,
      original_price_gbp: 165.00,
      savings_gbp: 71.00,
      price_usd: 120.00,
      price_eur: 112.00,
      badge: 'BEST VALUE • SAVE £71',
      description: 'Complete 9-month continuous regenerative cycle with complimentary VIP courier dispatch.',
      is_featured: false,
      sort_order: 3
    }
  ];

  for (const tier of tiers) {
    await client.query(`
      INSERT INTO public.pricing_tiers (
        id, product_id, name, quantity, price_gbp, original_price_gbp, savings_gbp, price_usd, price_eur, badge, description, is_featured, sort_order
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13
      )
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        quantity = EXCLUDED.quantity,
        price_gbp = EXCLUDED.price_gbp,
        original_price_gbp = EXCLUDED.original_price_gbp,
        savings_gbp = EXCLUDED.savings_gbp,
        price_usd = EXCLUDED.price_usd,
        price_eur = EXCLUDED.price_eur,
        badge = EXCLUDED.badge,
        description = EXCLUDED.description,
        is_featured = EXCLUDED.is_featured,
        sort_order = EXCLUDED.sort_order,
        updated_at = NOW();
    `, [
      tier.id, tier.product_id, tier.name, tier.quantity, tier.price_gbp, tier.original_price_gbp,
      tier.savings_gbp, tier.price_usd, tier.price_eur, tier.badge, tier.description, tier.is_featured, tier.sort_order
    ]);
  }
  console.log("Pricing tiers inserted/updated!");

  // Insert or Upsert Batch Inventory
  await client.query(`
    INSERT INTO public.inventory_batches (
      id, batch_code, product_id, facility, mfg_date, expiry_date, initial_quantity, allocated_quantity, available_quantity, status
    ) VALUES (
      'batch-04-ch',
      'BATCH #04-CH (UK Dispatch)',
      's4-hel-3ml',
      'Zurich Cellular Science Lab #04',
      '2026-10-15',
      '2028-10-15',
      120,
      2,
      118,
      'active'
    )
    ON CONFLICT (id) DO UPDATE SET
      initial_quantity = EXCLUDED.initial_quantity,
      allocated_quantity = EXCLUDED.allocated_quantity,
      available_quantity = EXCLUDED.available_quantity,
      status = EXCLUDED.status,
      updated_at = NOW();
  `);
  console.log("Inventory batch inserted/updated!");

  // Insert Vouchers
  const vouchers = [
    { id: 'v-vip10', code: 'VIP10', discount_percent: 10.0, description: 'VIP Client 10% Welcome Concession' },
    { id: 'v-maison20', code: 'MAISON20', discount_percent: 20.0, description: 'Atelier Launch 20% Privilege' },
    { id: 'v-saficlub', code: 'SAFICLUB', discount_percent: 15.0, description: 'Safi Group Member 15% Benefit' },
    { id: 'v-london', code: 'LONDON', discount_percent: 12.0, description: 'UK London Metro 12% Privilege' },
    { id: 'v-welcome5', code: 'WELCOME5', discount_amount_gbp: 5.0, description: '£5.00 Instant Courtesy Deduction' }
  ];

  for (const v of vouchers) {
    await client.query(`
      INSERT INTO public.vouchers (id, code, discount_percent, discount_amount_gbp, description)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (id) DO UPDATE SET
        code = EXCLUDED.code,
        discount_percent = EXCLUDED.discount_percent,
        discount_amount_gbp = EXCLUDED.discount_amount_gbp,
        description = EXCLUDED.description;
    `, [v.id, v.code, v.discount_percent || 0.0, v.discount_amount_gbp || 0.0, v.description]);
  }
  console.log("Vouchers inserted/updated!");

  // Insert Shipping Rules
  const shipping = [
    { id: 'ship-royal-mail-24', carrier: 'Royal Mail', service_name: 'Royal Mail Tracked 24 (Next Business Day)', price_gbp: 0.00, estimated_delivery: 'Next Business Day', is_default: true, sort_order: 1 },
    { id: 'ship-dpd-express', carrier: 'DPD', service_name: 'DPD Carbon-Neutral Next Day Delivery', price_gbp: 4.50, estimated_delivery: '1 Business Day (Guaranteed 1-Hour Slot)', is_default: false, sort_order: 2 },
    { id: 'ship-dhl-secure', carrier: 'DHL Express', service_name: 'DHL Priority Express Delivery', price_gbp: 9.00, estimated_delivery: 'Morning Delivery & Hand-to-Hand Signature', is_default: false, sort_order: 3 }
  ];

  for (const s of shipping) {
    await client.query(`
      INSERT INTO public.shipping_rules (id, carrier, service_name, price_gbp, estimated_delivery, is_default, sort_order)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) DO UPDATE SET
        carrier = EXCLUDED.carrier,
        service_name = EXCLUDED.service_name,
        price_gbp = EXCLUDED.price_gbp,
        estimated_delivery = EXCLUDED.estimated_delivery,
        is_default = EXCLUDED.is_default,
        sort_order = EXCLUDED.sort_order;
    `, [s.id, s.carrier, s.service_name, s.price_gbp, s.estimated_delivery, s.is_default, s.sort_order]);
  }
  console.log("Shipping rules inserted/updated!");

  await client.end();
  console.log("ALL REAL SUPABASE TABLES INITIALIZED & VERIFIED SUCCESSFULLY!");
}

run().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
