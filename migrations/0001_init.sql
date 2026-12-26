-- Tiny Foody (tinyceos.com) Initial Schema & Seed
-- Curated treats hand-finished with drizzle, sprinkles & stickers by Aulia (5) & Ammara (3)

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_bm TEXT NOT NULL,
  desc_en TEXT NOT NULL,
  desc_bm TEXT NOT NULL,
  price_sen INTEGER NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL,
  badge_en TEXT,
  badge_bm TEXT,
  is_featured INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL DEFAULT 'online',
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  pickup_slot TEXT,
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  fulfillment_status TEXT NOT NULL DEFAULT 'new',
  gift_note TEXT,
  total_sen INTEGER NOT NULL,
  total_qty INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_name_en TEXT NOT NULL,
  product_name_bm TEXT NOT NULL,
  unit_price_sen INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  subtotal_sen INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS booth_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS media_assets (
  key TEXT PRIMARY KEY,
  content_type TEXT NOT NULL,
  data BLOB NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category, sort_order);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- Default Booth Settings (all live-editable in /booth)
INSERT OR IGNORE INTO booth_settings (key, value, updated_at) VALUES
  ('venue_en', 'New Year Celebration Pop-Up Booth (Update Venue in /booth)', '2026-12-26T12:00:00Z'),
  ('venue_bm', 'Gerai Pop-Up Sambutan Tahun Baru (Kemaskini Lokasi di /booth)', '2026-12-26T12:00:00Z'),
  ('event_date_iso', '2026-12-31T16:00:00+08:00', '2026-12-26T12:00:00Z'),
  ('booth_hours', '4:00 PM – 11:00 PM MYT', '2026-12-26T12:00:00Z'),
  ('pickup_slots', '["4:30 PM – 6:00 PM","6:00 PM – 8:00 PM","8:00 PM – 10:00 PM","Walk-in / Anytime"]', '2026-12-26T12:00:00Z'),
  ('whatsapp_number', '', '2026-12-26T12:00:00Z'),
  ('treats_goal', '100', '2026-12-26T12:00:00Z'),
  ('revenue_goal_rm', '300', '2026-12-26T12:00:00Z'),
  ('show_public_revenue', 'false', '2026-12-26T12:00:00Z'),
  ('duitnow_qr_url', '', '2026-12-26T12:00:00Z'),
  ('booth_pin', '2026', '2026-12-26T12:00:00Z'),
  ('announcement_en', 'Pre-orders are now open for our 1st New Year Pop-Up Booth on 31 Dec 2026!', '2026-12-26T12:00:00Z'),
  ('announcement_bm', 'Pra-tempahan dibuka untuk Gerai Pop-Up Tahun Baru pertama kami pada 31 Dis 2026!', '2026-12-26T12:00:00Z');

-- Seeded Menu (Pocket-friendly RM2 - RM35, honest hand-finished drizzle & sprinkle copy)
INSERT OR IGNORE INTO products (id, slug, category, name_en, name_bm, desc_en, desc_bm, price_sen, stock, image_url, badge_en, badge_bm, is_featured, is_active, sort_order, updated_at) VALUES
  ('mini-cookies-boat', 'mini-cookies-boat', 'cookies', 'Drizzled Mini Cookies', 'Biskut Mini Drizzle', 'Bite-sized chocolate chip cookies finished with dark, white & strawberry drizzle plus rainbow sprinkles in a cute gingham pack.', 'Biskut cip coklat bersaiz mini dihias drizzle coklat gelap, putih & strawberi bersama sprinkle warna-warni.', 200, 60, '/images/products/mini-cookies-boat.jpg', 'Best Seller', 'Terlaris', 1, 1, 1, '2026-12-26T12:00:00Z'),
  ('mini-cookies-boat-6', 'mini-cookies-boat-6', 'cookies', 'Mini Cookies Sharing Boat (6 pcs)', 'Bot Kongsi Biskut Mini (6 biji)', 'Six mini cookies in a blush gingham kraft boat with triple drizzle, sprinkles, and a pastel mini spoon.', 'Enam biji biskut mini dalam bot kraf gingham merah jambu dengan tiga drizzle, sprinkle dan sudu comel.', 1000, 25, '/images/products/mini-cookies-boat.jpg', 'Kids Favorite', 'Pilihan Kanak-Kanak', 1, 1, 2, '2026-12-26T12:00:00Z'),
  ('cookie-chocochip', 'cookie-chocochip', 'cookies', 'Choco Drizzle Soft Cookie', 'Biskut Lembut Drizzle Coklat', 'Soft, chewy chocolate chip cookie topped with Aulia''s milk chocolate drizzle and festive sprinkles.', 'Biskut cip coklat lembut dengan hiasan drizzle coklat susu oleh Aulia dan taburan sprinkle.', 400, 30, '/images/products/cookie-chocochip.jpg', NULL, NULL, 0, 1, 3, '2026-12-26T12:00:00Z'),
  ('cookie-doublechoco', 'cookie-doublechoco', 'cookies', 'Double Choco Sprinkle Cookie', 'Biskut Coklat Berganda Sprinkle', 'Rich cocoa cookie finished with white chocolate drizzle and colorful sugar confetti.', 'Biskut koko pekat dihias drizzle coklat putih dan taburan gula warna-warni.', 500, 24, '/images/products/cookie-doublechoco.jpg', NULL, NULL, 0, 1, 4, '2026-12-26T12:00:00Z'),

  ('cupcake-vanilla', 'cupcake-vanilla', 'cupcakes', 'Vanilla Buttercream Sprinkle Cupcake', 'Kek Cawan Vanila Sprinkle', 'Fluffy vanilla cupcake swirled with creamy frosting and Ammara''s signature rainbow sprinkles.', 'Kek cawan vanila gebu dengan krim mentega berkrim dan taburan sprinkle pelangi oleh Ammara.', 400, 24, '/images/products/cupcake-vanilla.jpg', NULL, NULL, 0, 1, 5, '2026-12-26T12:00:00Z'),
  ('cupcake-choco', 'cupcake-choco', 'cupcakes', 'Chocolate Fudge Drizzle Cupcake', 'Kek Cawan Coklat Fudge Drizzle', 'Rich chocolate cupcake crowned with chocolate buttercream, warm fudge drizzle, and crisp sprinkles.', 'Kek cawan coklat kaya dengan krim coklat, drizzle fudge dan taburan sprinkle rangup.', 500, 24, '/images/products/cupcake-choco.jpg', 'Popular', 'Popular', 1, 1, 6, '2026-12-26T12:00:00Z'),
  ('cupcake-strawberry', 'cupcake-strawberry', 'cupcakes', 'Strawberry Swirl Cupcake', 'Kek Cawan Strawberi Swirl', 'Sweet pink strawberry-frosted cupcake finished with white chocolate curls and festive sprinkles.', 'Kek cawan berkrim strawberi merah jambu manis dengan hiasan coklat putih dan sprinkle ceria.', 500, 20, '/images/products/cupcake-strawberry.jpg', NULL, NULL, 0, 1, 7, '2026-12-26T12:00:00Z'),

  ('donut-glazed', 'donut-glazed', 'donuts', 'Classic Sugar Glazed Donut', 'Donat Glaze Gula Klasik', 'Soft ring donut dipped in light sweet glaze — simple, pillowy, and delicious.', 'Donat cincin lembut bersalut glaze gula manis yang ringan dan lazat.', 400, 20, '/images/products/donut-glazed.jpg', NULL, NULL, 0, 1, 8, '2026-12-26T12:00:00Z'),
  ('donut-strawberry', 'donut-strawberry', 'donuts', 'Pink Strawberry Sprinkle Donut', 'Donat Strawberi Sprinkle Merah Jambu', 'Fluffy donut dipped in blush strawberry glaze and topped with cheerful rainbow sprinkles.', 'Donat gebu dicelup glaze strawberi merah jambu bersama taburan sprinkle pelangi.', 500, 24, '/images/products/donut-strawberry.jpg', 'Tiny CEO Pick', 'Pilihan Tiny CEO', 1, 1, 9, '2026-12-26T12:00:00Z'),
  ('donut-choco', 'donut-choco', 'donuts', 'Choco Dip Rainbow Donut', 'Donat Celup Coklat Pelangi', 'Soft ring donut coated in glossy dark chocolate dip and finished with colorful sprinkles.', 'Donat gebu disalut coklat gelap berkilat dan dihias taburan sprinkle warna-warni.', 500, 20, '/images/products/donut-choco.jpg', NULL, NULL, 0, 1, 10, '2026-12-26T12:00:00Z'),

  ('cake-choco-slice', 'cake-choco-slice', 'cakes', 'Moist Chocolate Drizzle Cake Slice', 'Potongan Kek Coklat Lembap Drizzle', 'Generous slice of moist chocolate cake finished with extra glossy chocolate drizzle in a neat grab-and-go box.', 'Potongan besar kek coklat lembap dihias drizzle coklat tambahan dalam kotak bawa pulang.', 900, 15, '/images/products/cake-choco-slice.jpg', NULL, NULL, 0, 1, 11, '2026-12-26T12:00:00Z'),
  ('cake-butter-slice', 'cake-butter-slice', 'cakes', 'Classic Butter Marble Cake Slice', 'Potongan Kek Mentega Marble Klasik', 'Soft, fragrant butter marble cake slice packed neatly with a Tiny Foody sticker seal.', 'Potongan kek mentega marble lembut dan harum dibungkus kemas dengan pelekat Tiny Foody.', 800, 15, '/images/products/cake-butter-slice.jpg', NULL, NULL, 0, 1, 12, '2026-12-26T12:00:00Z'),
  ('cake-redvelvet-slice', 'cake-redvelvet-slice', 'cakes', 'Red Velvet Cream Cheese Slice', 'Potongan Kek Red Velvet Krim Keju', 'Velvety cocoa-red cake layered with smooth cream cheese frosting and delicate sprinkles.', 'Kek red velvet lembut berlapis krim keju halus dengan sentuhan hiasan sprinkle.', 1000, 12, '/images/products/cake-redvelvet-slice.jpg', NULL, NULL, 0, 1, 13, '2026-12-26T12:00:00Z'),

  ('brownie-fudge', 'brownie-fudge', 'brownies', 'Fudgy Drizzle Brownie Bites', 'Kiub Brownie Fudge Drizzle', 'Chewy chocolate brownie squares drizzled with milk & white chocolate in a handy treat tray.', 'Kiub brownie coklat lembut dihias drizzle coklat susu & putih dalam dulang mudah bawa.', 600, 20, '/images/products/brownie-fudge.jpg', NULL, NULL, 0, 1, 14, '2026-12-26T12:00:00Z'),
  ('cheese-tart', 'cheese-tart', 'brownies', 'Mini Cheese Tart Trio (3 pcs)', 'Trio Tart Keju Mini (3 biji)', 'Three bite-sized creamy cheese tarts finished with playful berry & chocolate drizzle.', 'Tiga biji tart keju berkrim bersaiz mini dihias drizzle beri & coklat.', 700, 18, '/images/products/cheese-tart.jpg', NULL, NULL, 0, 1, 15, '2026-12-26T12:00:00Z'),
  ('brookie-bar', 'brookie-bar', 'brownies', 'Choco Sprinkle Brookie Bar', 'Bar Brookie Coklat Sprinkle', 'Half brownie, half chocolate chip cookie bar topped with festive New Year sprinkles.', 'Gabungan brownie dan biskut cip coklat dengan taburan sprinkle sambutan Tahun Baru.', 600, 16, '/images/products/brookie-bar.jpg', NULL, NULL, 0, 1, 16, '2026-12-26T12:00:00Z'),

  ('drink-iced-choco', 'drink-iced-choco', 'drinks', 'Iced Belgian Chocolate', 'Coklat Belgium Ais', 'Chilled, creamy iced chocolate served in a cute Tiny Foody sticker cup.', 'Minuman coklat ais berkrim sejuk dalam cawan berpelekat comel Tiny Foody.', 500, 30, '/images/products/drink-iced-choco.jpg', NULL, NULL, 0, 1, 17, '2026-12-26T12:00:00Z'),
  ('drink-strawberry-milk', 'drink-strawberry-milk', 'drinks', 'Sweet Strawberry Milk', 'Susu Strawberi Manis', 'Cold pink strawberry milk — refreshing, creamy, and a hit with little ones.', 'Susu strawberi merah jambu sejuk — menyegarkan, berkrim dan digemari kanak-kanak.', 500, 30, '/images/products/drink-strawberry-milk.jpg', NULL, NULL, 0, 1, 18, '2026-12-26T12:00:00Z'),
  ('drink-lemonade', 'drink-lemonade', 'drinks', 'Sparkling Honey Lemonade', 'Limonade Madu Berkilau', 'Crisp, zesty chilled honey lemonade to pair with your sweet bakery treats.', 'Limonade madu sejuk dan menyegarkan, padanan sempurna untuk kudapan manis anda.', 400, 30, '/images/products/drink-lemonade.jpg', NULL, NULL, 0, 1, 19, '2026-12-26T12:00:00Z'),

  ('nye-starter-box', 'nye-starter-box', 'boxes', 'Tiny Foody Mini Party Box', 'Kotak Parti Mini Tiny Foody', '4 assorted drizzled treats (cupcake, donut, brownie & soft cookie) plus a mini cookies boat — packed with stickers by Aulia & Ammara!', '4 kudapan campuran berdrizzle (kek cawan, donat, brownie & biskut) + bot biskut mini — dibungkus pelekat khas oleh Aulia & Ammara!', 1800, 15, '/images/products/party-box-starter.jpg', 'New Year Box', 'Kotak Tahun Baru', 1, 1, 20, '2026-12-26T12:00:00Z'),
  ('nye-family-box', 'nye-family-box', 'boxes', 'New Year Celebration Family Box', 'Kotak Keluarga Sambutan Tahun Baru', '8 assorted treats (cupcakes, donuts, brownies, cake slice & mini cookies) + 2 chilled drinks. Ready for countdown night!', '8 kudapan campuran (kek cawan, donat, brownie, potongan kek & biskut mini) + 2 minuman sejuk. Sedia untuk malam Tahun Baru!', 3500, 10, '/images/products/party-box-family.jpg', 'Best Value', 'Paling Berbaloi', 1, 1, 21, '2026-12-26T12:00:00Z'),

  ('gift-note-card', 'gift-note-card', 'addons', 'New Year Greeting Card by Aulia & Ammara', 'Kad Ucapan Tahun Baru oleh Aulia & Ammara', 'A cute kraft gift card stamped and decorated with stickers by Aulia & Ammara, with your personal New Year message inside.', 'Kad hadiah kraf comel dicop dan dihias pelekat oleh Aulia & Ammara bersama mesej Tahun Baru anda.', 200, 50, '/images/products/gift-note-card.jpg', 'Add-On', 'Tambahan', 0, 1, 22, '2026-12-26T12:00:00Z');
