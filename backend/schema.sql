CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  subname TEXT,
  description TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  compare_at_price NUMERIC(10,2),
  category TEXT,
  size TEXT,
  stock_status TEXT NOT NULL DEFAULT 'in_stock', -- in_stock | out_of_stock
  images JSONB NOT NULL DEFAULT '[]',  -- array of {url, type: "image"|"video"}
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Added after launch; ADD COLUMN IF NOT EXISTS upgrades existing databases.
ALTER TABLE products ADD COLUMN IF NOT EXISTS ingredients TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS directions TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS main_image TEXT; -- cover image url
ALTER TABLE products ADD COLUMN IF NOT EXISTS main_image_2oz TEXT; -- optional 2 oz jar photo
ALTER TABLE products ADD COLUMN IF NOT EXISTS banner_video TEXT; -- optional video at the top of the product page

CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_products_price ON products (price);

-- Website accounts. Everyone who signs up is a 'user'; 'admin' unlocks /admin.
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Emails are compared case-insensitively.
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (lower(email));

-- First / last name from the sign-up form and My Account → Profile. `name` stays the
-- full display name ("First Last") used everywhere else; username is optional.
ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS username TEXT;

-- "Log In With Google": the Google account id (the `sub` claim) linked to this user.
-- Accounts created through Google get a random password hash nobody knows; they
-- can set a real password any time with "Forgot Password".
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id ON users (google_id) WHERE google_id IS NOT NULL;

-- Orders placed on the website. The id is the order number the shopper sees
-- (e.g. "57R04V93X36"); user_id is null for guest checkouts.
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  email TEXT,
  status TEXT NOT NULL DEFAULT 'in-progress'
    CHECK (status IN ('in-progress', 'delayed', 'delivered', 'canceled')),
  items JSONB NOT NULL DEFAULT '[]', -- array of {productId, size, qty, price}
  subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
  discount NUMERIC(10,2) NOT NULL DEFAULT 0,
  shipping_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
  total NUMERIC(10,2) NOT NULL DEFAULT 0,
  payment TEXT,
  placed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_placed_at ON orders (placed_at);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders (user_id);

-- Return requests against an order line; amount is what would be refunded.
CREATE TABLE IF NOT EXISTS order_returns (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  product_id TEXT,
  size TEXT,
  qty INTEGER NOT NULL CHECK (qty > 0),
  amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  reason TEXT,
  comment TEXT,
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_order_returns_order ON order_returns (order_id);

-- Added for the full order flow (user panel + admin panel).
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_name TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS address JSONB;            -- delivery address
ALTER TABLE orders ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS history JSONB NOT NULL DEFAULT '[]'; -- [{type, at, by, details?}]
-- Latest shipment, set when the admin marks the order shipped:
-- {courier, trackingNumber, warehouse, eta: 'YYYY-MM-DD', trackingUrl}
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipment JSONB;
ALTER TABLE order_returns ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- Payment record. Only set to 'paid' after Stripe confirms the payment; one
-- Stripe payment can only ever pay for one order.
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'unpaid'
  CHECK (payment_status IN ('unpaid', 'paid'));
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_intent_id TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ;
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_payment_intent ON orders (payment_intent_id);

-- Small site-wide settings the admin edits (e.g. which products the home page
-- shows as new launches). key -> JSON value.
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Combo products ("The Chantallow Duos" on the home page): one image, one price,
-- and the products inside the combo.
CREATE TABLE IF NOT EXISTS combos (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  compare_at_price NUMERIC(10,2),
  tag TEXT,                              -- badge on the card, e.g. "Get 20% Off"
  accent TEXT,                           -- card tint, #RRGGBB
  image TEXT,                            -- /uploads/products/...
  items JSONB NOT NULL DEFAULT '[]',     -- [{product_id, name, size, qty}]
  position INTEGER NOT NULL DEFAULT 0,   -- lower shows first
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- "Illuminate Beauty" product highlights on the About Us page, managed from
-- Admin -> About Us.
CREATE TABLE IF NOT EXISTS about_highlights (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Frequently asked questions, managed from Admin -> Home -> FAQs.
CREATE TABLE IF NOT EXISTS faqs (
  id SERIAL PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Blog posts written in Admin -> Blog. `content` is sanitised HTML from the
-- rich text editor; only 'published' posts are shown on the website.
CREATE TABLE IF NOT EXISTS blog_posts (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,              -- used in the URL: /blog/<slug>
  excerpt TEXT,                           -- short summary for the blog list
  content TEXT NOT NULL DEFAULT '',
  cover_image TEXT,                       -- /uploads/products/... or /assets/...
  category TEXT,
  tags JSONB NOT NULL DEFAULT '[]',       -- ["Skincare", "Tallow"]
  author_name TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts (status, published_at DESC);

-- Password-reset tokens (Forgot Password). The token itself is never stored —
-- only its SHA-256 hash, so a leaked database row can't be used to reset an
-- account. Each request invalidates earlier unused tokens for that user.
CREATE TABLE IF NOT EXISTS password_resets (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_password_resets_user ON password_resets (user_id);

-- Customer ratings + reviews on product pages, with an optional reply from the admin.
-- product_key is the product's id ("11") or, for the built-in Furkind page, its slug.
CREATE TABLE IF NOT EXISTS product_reviews (
  id SERIAL PRIMARY KEY,
  product_key TEXT NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  body TEXT NOT NULL,
  admin_reply TEXT,
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_reviews_product ON product_reviews (product_key);
CREATE UNIQUE INDEX IF NOT EXISTS idx_product_reviews_one_per_user ON product_reviews (product_key, user_id);

-- Review photos (up to 3 uploaded image urls) and "Helpful" votes (user ids).
ALTER TABLE product_reviews ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]';
ALTER TABLE product_reviews ADD COLUMN IF NOT EXISTS helpful_by INTEGER[] NOT NULL DEFAULT '{}';
