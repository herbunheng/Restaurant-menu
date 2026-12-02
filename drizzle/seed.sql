-- =========================================================
-- DATABASE SEED DATA FOR CLOUDFLARE D1 (DEV & STAGING)
-- =========================================================

-- 1. SEED USERS TABLE
-- Passwords:
-- manager@admin.com -> UserPassword123!
-- john@example.com -> UserPassword123!
-- alice@example.com -> UserPassword123!
-- bob@example.com -> UserPassword123!
-- Note: Super Admin is managed and authenticated dynamically via .env credentials.

INSERT OR REPLACE INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `avatar_url`, `status`, `created_at`, `updated_at`) VALUES
('usr_admin_01', 'Jane Manager', 'manager@admin.com', '3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5', 'admin', 'https://api.dicebear.com/7.x/avataaars/svg?seed=JaneManager', 'active', strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),
('usr_user_01', 'John Doe', 'john@example.com', '3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5', 'user', 'https://api.dicebear.com/7.x/avataaars/svg?seed=JohnDoe', 'active', strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),
('usr_user_02', 'Alice Smith', 'alice@example.com', '3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5', 'user', 'https://api.dicebear.com/7.x/avataaars/svg?seed=AliceSmith', 'active', strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),
('usr_user_03', 'Bob Johnson', 'bob@example.com', '3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5', 'user', 'https://api.dicebear.com/7.x/avataaars/svg?seed=BobJohnson', 'suspended', strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 2. SEED SUPER_ADMINS TABLE
-- (Empty by default: Super Admin authenticated via .env)

-- 3. SEED SITE_SETTINGS TABLE
INSERT OR REPLACE INTO `site_settings` (`id`, `site_name`, `site_description`, `site_url`, `site_logo_url`, `site_favicon_url`, `support_email`, `allow_registration`, `require_email_verification`, `maintenance_mode`, `maintenance_message`, `updated_by`, `created_at`, `updated_at`) VALUES
('default', 'Nuxt Cloudflare SaaS Platform', 'Production-ready fullstack monorepo web application powered by Nuxt 3 and Cloudflare D1.', 'http://localhost:3000', '/logo.svg', '/favicon.ico', 'support@yourdomain.com', 1, 0, 0, 'We are currently performing scheduled maintenance. Please try again shortly.', NULL, strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);

-- 4. SEED AUDIT_LOGS TABLE
INSERT OR REPLACE INTO `audit_logs` (`id`, `action`, `entity`, `entity_id`, `user_id`, `user_email`, `user_role`, `ip_address`, `user_agent`, `details`, `status`, `created_at`) VALUES
('log_001', 'SYSTEM_INIT', 'system', 'sys_001', 'system', 'admin@yourdomain.com', 'super_admin', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Initial seed data and system schema deployed', 'SUCCESS', strftime('%s', 'now') * 1000 - 86400000),
('log_002', 'LOGIN_SUCCESS', 'auth', 'sys_001', 'system', 'admin@yourdomain.com', 'super_admin', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Super Admin logged in successfully', 'SUCCESS', strftime('%s', 'now') * 1000 - 43200000),
('log_003', 'UPDATE_SETTING', 'site_settings', 'default', 'system', 'admin@yourdomain.com', 'super_admin', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Updated site configuration branding and support email', 'SUCCESS', strftime('%s', 'now') * 1000 - 21600000);

-- 7. SEED CATEGORIES TABLE
INSERT OR REPLACE INTO `categories` (`id`, `name`, `description`, `sort_order`, `created_at`) VALUES
('cat_main',     'Main Course (ម្ហូបកុម្ម៉ង់)',       'Signature authentic Khmer and Asian main dishes',                1, strftime('%s', 'now') * 1000),
('cat_soup',     'Soups & Curries (ស៊ុប & សម្ល)',       'Traditional aromatic soups and coconut curries',                 2, strftime('%s', 'now') * 1000),
('cat_drinks',   'Beverages (ភេសជ្ជៈ)',                 'Fresh juices, smoothies, beers, and authentic Khmer coffees',   3, strftime('%s', 'now') * 1000),
('cat_desserts', 'Desserts (បង្អែម)',                   'Traditional Khmer sweet desserts and tropical fruits',           4, strftime('%s', 'now') * 1000);

-- 8. SEED MENU_ITEMS TABLE
-- has_variants=1 means item uses variants[] JSON for price tiers, has_variants=0 is single price
INSERT OR REPLACE INTO `menu_items` (`id`, `name`, `category_id`, `price`, `currency`, `image_url`, `description`, `is_available`, `has_variants`, `variants`, `created_at`, `updated_at`) VALUES

-- ── Main Course (5 items) ──────────────────────────────────────────────────────
('item_01', 'Beef Lok Lak (ឡុកឡាក់សាច់គោ)', 'cat_main', 4.5, 'USD',
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
  'ឡុកឡាក់សាច់គោ​ ជាម្ហូបខ្មែរប្រពៃណី​ ជាមួយស្លឹកណាំងម្លូ​ ប៉េងប៉ោះ​ ត្រសក់​ និងទឹកជ្រលក់ម្រេចក្រូចឆ្មារ​។',
  1, 1, '[{"label":"ចានតូច (Small)","price":4.5},{"label":"ចានកណ្តាល (Medium)","price":6.5},{"label":"ចានធំ (Large)","price":8.5}]',
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

('item_02', 'Chicken Fried Rice (បាយឆាមាន់)', 'cat_main', 3.5, 'USD',
  'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80',
  'បាយឆាមាន់ ជាមួយស៊ុត ខ្ទឹម ខ្ទឹមបារាំង ស្ព័រ ចៀនស្ងួតឆ្ងាញ់​ ហូបជាមួយទឹកជ្រលក់ស៊ីអ៊ីវ​។',
  1, 1, '[{"label":"ចានតូច (Small)","price":3.5},{"label":"ចានធំ (Large)","price":5.5}]',
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

('item_03', 'Pork Grilled (សាច់ជ្រូកអាំង)', 'cat_main', 5.0, 'USD',
  'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=600&q=80',
  'សាច់ជ្រូកអាំងជាមួយទឹកជ្រលក់ខ្មែរ​ ហូបជាមួយបាយ ឬ​បន្លែស្ការ​ ជ្រលក់ប្រហុក​ ចាននីមួយៗ​។',
  1, 0, NULL,
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

('item_04', 'Beef Noodle Stir-Fry (គុយទាវឆាសាច់គោ)', 'cat_main', 4.0, 'USD',
  'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?auto=format&fit=crop&w=600&q=80',
  'គុយទាវចៀនជាមួយសាច់គោ​ ខ្ទឹម​ ស្ព័រ​ ទឹកជ្រលក់ oyster​ ហូបក្តៅៗ​ ឆ្ងាញ់​។',
  1, 0, NULL,
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

('item_05', 'Shrimp with Pepper (បង្គាឆ្អិន)', 'cat_main', 7.0, 'USD',
  'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
  'បង្គាស្រស់ ចៀនជាមួយម្រេចខ្មៅ ខ្ទឹម ប៊ឺ ហូបក្តៅៗ ឆ្ងាញ់ណាស់ ។',
  1, 0, NULL,
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

-- ── Soups & Curries (4 items) ─────────────────────────────────────────────────
('item_06', 'Fish Amok (អាម៉ុកត្រី)', 'cat_soup', 5.5, 'USD',
  'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80',
  'ម្ហូបខ្មែរប្រពៃណី​ ត្រីចំហុយជាមួយ Kroeung Paste​ ទឹកដោះគោ coconut​ ព័ទ្ធដោយស្លឹកចេក​ ។',
  1, 0, NULL,
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

('item_07', 'Beef Pho (ហ្វ​ូ​សាច់គោ)', 'cat_soup', 4.5, 'USD',
  'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?auto=format&fit=crop&w=600&q=80',
  'គុយទាវ Pho ស្ងោរជ្រៅ​ ជាមួយ​ Broth ​ ​ Brisket​ ជ្រូកឆៅ​ ស្ព័រ Basil​ ​ ។',
  1, 0, NULL,
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

('item_08', 'Green Chicken Curry (Kari មាន់)', 'cat_soup', 5.0, 'USD',
  'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=600&q=80',
  'Kari មាន់ Khmer​ ជាមួយ Coconut Milk​ ដំឡូង​ ការ៉ុត​ Lemongrass​ ហូបជាមួយ Baguette ឬ​ បាយ​ ។',
  1, 0, NULL,
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

('item_09', 'Tom Yum Prawn (Tom Yum បង្គា)', 'cat_soup', 6.0, 'USD',
  'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?auto=format&fit=crop&w=600&q=80',
  'ស៊ុបបង្គា Tom Yum ជូរ​ ហឹរ​ ស្រស់​ ជាមួយ Lemongrass​ ​ Galangal​ Kaffir Lime Leaves​ ​ ។',
  1, 0, NULL,
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

-- ── Beverages (4 items) ───────────────────────────────────────────────────────
('item_10', 'Khmer Coffee (កាហ្វេខ្មែរ)', 'cat_drinks', 1.5, 'USD',
  'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80',
  'កាហ្វេខ្មែរ​ ទាំងក្តៅ​ ទឹកកក​ ឬ Frappe​ ជ្រលក់ Condensed Milk​ ។',
  1, 1, '[{"label":"Hot (ក្តៅ)","price":1.5},{"label":"Iced (ត្រជាក់)","price":2.0},{"label":"Frappe (ក្រឡុក)","price":2.75}]',
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

('item_11', 'Fresh Coconut (ដូង)', 'cat_drinks', 2.0, 'USD',
  'https://images.unsplash.com/photo-1555631099-11f27051a0ba?auto=format&fit=crop&w=600&q=80',
  'ដូងស្រស់​ ត្រជាក់​ ជ្រលក់ Condensed Milk​ ។',
  1, 0, NULL,
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

('item_12', 'Angkor Beer (ស្រាបៀរអង្គរ)', 'cat_drinks', 0.75, 'USD',
  'https://images.unsplash.com/photo-1608270119859-58b73f911ec5?auto=format&fit=crop&w=600&q=80',
  'ស្រាបៀរអង្គរ ត្រជាក់​ ​ ។',
  1, 1, '[{"label":"1 កំប៉ុង (Can)","price":0.75},{"label":"1 ដបធំ (Bottle)","price":2.5},{"label":"1 កេស 24 (Case)","price":16.0}]',
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

('item_13', 'Fresh Fruit Smoothie (Smoothie ផ្លែឈើ)', 'cat_drinks', 2.5, 'USD',
  'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=600&q=80',
  'Smoothie ផ្លែឈើស្រស់​ ​ Mango​ Watermelon​ Pineapple ​ ឬ Mixed​ ។',
  1, 1, '[{"label":"Mango (ស្វាយ)","price":2.5},{"label":"Watermelon (ឪឡឹក)","price":2.0},{"label":"Mixed (ចម្រុះ)","price":3.0}]',
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

-- ── Desserts (2 items) ────────────────────────────────────────────────────────
('item_14', 'Mango Sticky Rice (បាយដំណើបស្វាយ)', 'cat_desserts', 3.5, 'USD',
  'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=600&q=80',
  'បាយដំណើប Coconut​ ​ ស្វាយ​ ​ ​ Sesame Seeds​ ។',
  1, 0, NULL,
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000),

('item_15', 'Banana Fritters (ចេកចៀន)', 'cat_desserts', 2.0, 'USD',
  'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
  'ចេកចៀន​ ​ ​ Sesame Seeds​ ​ ​ Condensed Milk​ ។',
  1, 0, NULL,
  strftime('%s', 'now') * 1000, strftime('%s', 'now') * 1000);


