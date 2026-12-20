CREATE TABLE IF NOT EXISTS products (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  shop_id bigint NOT NULL REFERENCES shop_applications(id),
  name text NOT NULL CHECK(char_length(name) BETWEEN 2 AND 120),
  description text NOT NULL CHECK(char_length(description) <= 1200),
  price_paise integer NOT NULL CHECK(price_paise BETWEEN 100 AND 10000000),
  stock integer NOT NULL CHECK(stock BETWEEN 0 AND 1000000),
  photo bytea CHECK(octet_length(photo) BETWEEN 1 AND 786432),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS products_shop_idx ON products(shop_id,id DESC);
CREATE TABLE IF NOT EXISTS carts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id text NOT NULL,
  shop_id bigint NOT NULL REFERENCES shop_applications(id),
  checked_out boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS open_cart_per_user ON carts(customer_id) WHERE NOT checked_out;
CREATE TABLE IF NOT EXISTS cart_items (
  cart_id bigint NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id bigint NOT NULL REFERENCES products(id),
  quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 50),
  PRIMARY KEY(cart_id,product_id)
);
CREATE TABLE IF NOT EXISTS orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cart_id bigint UNIQUE NOT NULL REFERENCES carts(id),
  customer_id text NOT NULL,
  shop_id bigint NOT NULL REFERENCES shop_applications(id),
  recipient text NOT NULL CHECK(char_length(recipient) BETWEEN 2 AND 100),
  ship_address text NOT NULL CHECK(char_length(ship_address) BETWEEN 8 AND 500),
  ship_phone text NOT NULL,
  ship_pin text NOT NULL CHECK(ship_pin ~ '^[1-9][0-9]{5}$'),
  subtotal_paise integer NOT NULL CHECK(subtotal_paise > 0),
  shipping_paise integer NOT NULL CHECK(shipping_paise >= 0),
  payment_method text NOT NULL DEFAULT 'cod' CHECK(payment_method = 'cod'),
  payment_state text NOT NULL DEFAULT 'due' CHECK(payment_state IN ('due','collected','void','refund_due','refunded')),
  status text NOT NULL DEFAULT 'placed' CHECK(status IN ('placed','confirmed','shipped','delivered','cancelled','return_requested','return_received')),
  tracking text CHECK(char_length(tracking) <= 150),
  delivered_at timestamptz,
  paid_at timestamptz,
  paid_recorded_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_customer_idx ON orders(customer_id,id DESC);
CREATE INDEX IF NOT EXISTS orders_shop_idx ON orders(shop_id,id DESC);
CREATE TABLE IF NOT EXISTS order_items (
  order_id bigint NOT NULL REFERENCES orders(id),
  product_id bigint NOT NULL REFERENCES products(id),
  label text NOT NULL,
  unit_price_paise integer NOT NULL,
  quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 50),
  PRIMARY KEY(order_id,product_id)
);
CREATE TABLE IF NOT EXISTS order_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders(id),
  actor_id text NOT NULL,
  event text NOT NULL,
  note text CHECK(char_length(note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
