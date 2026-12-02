PRAGMA defer_foreign_keys=TRUE;
CREATE TABLE IF NOT EXISTS "d1_migrations"(
		id         INTEGER PRIMARY KEY AUTOINCREMENT,
		name       TEXT UNIQUE,
		applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(1,'0000_huge_ben_urich.sql','2026-11-27 11:29:36');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(2,'0001_remarkable_purifiers.sql','2026-11-27 11:29:36');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(3,'0002_greedy_gwen_stacy.sql','2026-11-27 11:29:37');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(4,'0003_elite_next_avengers.sql','2026-11-27 11:29:38');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(5,'0004_custom_events.sql','2026-11-27 11:29:38');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(6,'0005_loud_whirlwind.sql','2026-11-27 11:29:39');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(7,'0005_visitor_location_columns.sql','2026-11-27 11:29:39');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(8,'0006_add_location_source.sql','2026-11-27 11:29:40');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(9,'0006_uneven_spencer_smythe.sql','2026-11-27 11:29:40');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(10,'0007_add_google_vapid_settings.sql','2026-11-27 11:29:41');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(11,'0007_mature_thaddeus_ross.sql','2026-11-27 11:29:41');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(12,'0008_cultured_brood.sql','2026-11-27 11:29:42');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(13,'0008_push_subscriptions.sql','2026-11-27 11:29:42');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(14,'0009_keen_harrier.sql','2026-11-27 11:29:43');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(15,'0010_chemical_wong.sql','2026-11-27 11:29:43');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(16,'0011_condemned_ronan.sql','2026-11-27 11:29:44');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(17,'0012_old_blockbuster.sql','2026-11-27 11:29:44');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(18,'seed.sql','2026-11-27 11:29:45');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(19,'0013_wide_morlocks.sql','2026-11-27 14:19:16');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(20,'0014_clear_kabuki.sql','2026-11-27 14:33:15');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(21,'0015_sweet_nocturne.sql','2026-11-27 16:11:56');
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text,
	`role` text DEFAULT 'user' NOT NULL,
	`avatar_url` text,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` integer,
	`updated_at` integer
);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('usr_admin_01','Jane Manager','manager@admin.com','3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5','admin','https://api.dicebear.com/7.x/avataaars/svg?seed=JaneManager','active',1795778997000,1795778997000);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('usr_user_01','John Doe','john@example.com','3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5','user','https://api.dicebear.com/7.x/avataaars/svg?seed=JohnDoe','active',1795778997000,1795778997000);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('usr_user_02','Alice Smith','alice@example.com','3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5','user','https://api.dicebear.com/7.x/avataaars/svg?seed=AliceSmith','active',1795778997000,1795778997000);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('usr_user_03','Bob Johnson','bob@example.com','3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5','user','https://api.dicebear.com/7.x/avataaars/svg?seed=BobJohnson','suspended',1795778997000,1795778997000);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('b149830c-5930-4d9b-8d31-cbace4b8753b','Super Admin','admin@yourdomain.com','pbkdf2:100000:05c37cdddd14959ee5c4e21a5d101210:b670340688accf71b507842d735fdab46d28be2045e1e3d2d01d8eec1a1917bd','super_admin',NULL,'active',1795788279,1795788279);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('2ada3636-d413-415b-aacc-a221f31929de','herbunheng Top','herbunhengtop@gmail.com','','user','https://lh3.googleusercontent.com/a/ACg8ocLD4bJF6mCzRgc9ow0rMinZdFFk99vM_G_rH15rGRnckFVj=s96-c','active',1796046856,1796046856);
CREATE TABLE `super_admins` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`can_manage_settings` integer DEFAULT true NOT NULL,
	`can_manage_admins` integer DEFAULT true NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
INSERT INTO "super_admins" ("id","user_id","can_manage_settings","can_manage_admins","created_at","updated_at") VALUES('b60f3c14-5906-4d6f-b75a-42c4cb886f0a','b149830c-5930-4d9b-8d31-cbace4b8753b',1,1,1795788279,1795788279);
CREATE TABLE `site_settings` (
	`id` text PRIMARY KEY DEFAULT 'default' NOT NULL,
	`site_name` text DEFAULT 'My Site' NOT NULL,
	`site_url` text,
	`telegram_token` text,
	`telegram_group_id` text,
	`telegram_enabled` integer DEFAULT false NOT NULL,
	`resend_api_key` text,
	`mail_from` text,
	`mail_from_name` text DEFAULT 'System Notification',
	`resend_enabled` integer DEFAULT false NOT NULL,
	`notification_token` text,
	`updated_by` text,
	`created_at` integer,
	`updated_at` integer
, `site_description` text DEFAULT 'Production-ready Fullstack Monorepo Application', `site_logo_url` text, `site_favicon_url` text, `support_email` text, `allow_registration` integer DEFAULT true NOT NULL, `require_email_verification` integer DEFAULT false NOT NULL, `maintenance_mode` integer DEFAULT false NOT NULL, `maintenance_message` text DEFAULT 'We are currently under scheduled maintenance. Please check back soon.', `google_analytics_id` text, `vapid_public_key` text, `google_client_id` text, `google_client_secret` text, `google_auth_enabled` integer DEFAULT 0 NOT NULL, `exchange_rate` integer DEFAULT 4000 NOT NULL);
INSERT INTO "site_settings" ("id","site_name","site_url","telegram_token","telegram_group_id","telegram_enabled","resend_api_key","mail_from","mail_from_name","resend_enabled","notification_token","updated_by","created_at","updated_at","site_description","site_logo_url","site_favicon_url","support_email","allow_registration","require_email_verification","maintenance_mode","maintenance_message","google_analytics_id","vapid_public_key","google_client_id","google_client_secret","google_auth_enabled","exchange_rate") VALUES('default','Nuxt Cloudflare SaaS Platform','http://localhost:3000','7942841245:AAEbNeIiiXoCzMnIvUbd4muZJCrcYvmzMEY','-1004343422131',0,'','','System Notification',0,'',NULL,1795778997000,1795788330,'Production-ready fullstack monorepo web application powered by Nuxt 3 and Cloudflare D1.','/logo.svg','/favicon.ico','support@yourdomain.com',1,0,0,'We are currently performing scheduled maintenance. Please try again shortly.','','','','',0,4000);
CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`action` text NOT NULL,
	`entity` text NOT NULL,
	`entity_id` text,
	`user_id` text,
	`user_email` text,
	`user_role` text,
	`ip_address` text,
	`user_agent` text,
	`details` text,
	`status` text DEFAULT 'SUCCESS' NOT NULL,
	`created_at` integer
);
INSERT INTO "audit_logs" ("id","action","entity","entity_id","user_id","user_email","user_role","ip_address","user_agent","details","status","created_at") VALUES('log_001','SYSTEM_INIT','system','sys_001','system','admin@yourdomain.com','super_admin','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Initial seed data and system schema deployed','SUCCESS',1795692597000);
INSERT INTO "audit_logs" ("id","action","entity","entity_id","user_id","user_email","user_role","ip_address","user_agent","details","status","created_at") VALUES('log_002','LOGIN_SUCCESS','auth','sys_001','system','admin@yourdomain.com','super_admin','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Super Admin logged in successfully','SUCCESS',1795735797000);
INSERT INTO "audit_logs" ("id","action","entity","entity_id","user_id","user_email","user_role","ip_address","user_agent","details","status","created_at") VALUES('log_003','UPDATE_SETTING','site_settings','default','system','admin@yourdomain.com','super_admin','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Updated site configuration branding and support email','SUCCESS',1795757397000);
CREATE TABLE `push_subscriptions` (
	`id` text PRIMARY KEY NOT NULL,
	`endpoint` text NOT NULL,
	`p256dh` text NOT NULL,
	`auth` text NOT NULL,
	`user_id` text,
	`user_agent` text,
	`created_at` integer
);
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer
);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_soup','Soups & Curries (ស៊ុប & សម្ល)','Traditional aromatic soups and coconut curries',2,1795778997000);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_drinks','Beverages (ភេសជ្ជៈ)','Fresh juices, smoothies, and authentic Khmer coffees',3,1795778997000);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_desserts','Desserts (បង្អែម)','Traditional Khmer sweet desserts and tropical fruits',4,1795778997000);
CREATE TABLE `menu_items` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`category_id` text,
	`price` real DEFAULT 0 NOT NULL,
	`currency` text DEFAULT 'USD' NOT NULL,
	`image_url` text,
	`description` text,
	`is_available` integer DEFAULT true NOT NULL,
	`created_at` integer,
	`updated_at` integer, `has_variants` integer DEFAULT false NOT NULL, `variants` text,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE set null
);
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_01','Beef Lok Lak (ឡុកឡាក់សាច់គោ)',NULL,6.5,'USD','https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80','Tender stir-fried beef served with fresh lettuce, tomatoes, cucumbers, and black pepper lime dipping sauce.',1,1795778997000,1795778997000,0,NULL);
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_02','Fish Amok (អាម៉ុកត្រី)','cat_soup',5.5,'USD','https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80','Traditional Khmer steamed fish curry in banana leaf with coconut milk and kroeung paste.',1,1795778997000,1795778997000,0,NULL);
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_03','Khmer Iced Coffee with Milk (កាហ្វេទឹកដោះគោទឹកកក)','cat_drinks',2,'USD','https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80','Rich dark drip coffee brewed with sweetened condensed milk and served over crushed ice.',1,1795778997000,1795778997000,0,NULL);
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_04','Mango Sticky Rice (បាយដំណើបស្វាយ)','cat_desserts',3.5,'USD','https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=600&q=80','Sweet sticky coconut rice served with ripe sweet mango slices and toasted sesame seeds.',1,1795778997000,1795778997000,0,NULL);
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`order_number` integer NOT NULL,
	`table_number` text NOT NULL,
	`items` text NOT NULL,
	`subtotal` real NOT NULL,
	`discount` real DEFAULT 0 NOT NULL,
	`total_amount` real NOT NULL,
	`payment_method` text DEFAULT 'cash' NOT NULL,
	`payment_status` text DEFAULT 'paid' NOT NULL,
	`cashier_name` text DEFAULT 'Cashier',
	`note` text,
	`created_at` integer,
	`updated_at` integer
, `waiter_name` text, `billed_by` text, `billed_at` integer);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1795790683188_tpzx',3,'តុ 1','[{"menuItemId":"item_01","name":"Beef Lok Lak (ឡុកឡាក់សាច់គោ)","variantLabel":"","price":6.5,"quantity":1,"subtotal":6.5,"note":""},{"menuItemId":"item_03","name":"Khmer Iced Coffee with Milk (កាហ្វេទឹកដោះគោទឹកកក)","variantLabel":"","price":2,"quantity":1,"subtotal":2,"note":""}]',8.5,0,8.5,'cash','paid','Cashier 01','ទទួល៖ 34,000 ៛',1795790683,1795790698,'','កញ្ញា',1795790686);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1795792560653_uhe0',3,'តុ 1','[{"menuItemId":"item_01","name":"Beef Lok Lak (ឡុកឡាក់សាច់គោ)","variantLabel":"","price":6.5,"quantity":6,"subtotal":39,"note":""}]',39,0,39,'cash','paid','Cashier 01','ទទួល៖ 156,000 ៛',1795792560,1795792560,NULL,NULL,NULL);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1795792573903_putx',4,'តុ 1','[{"menuItemId":"item_01","name":"Beef Lok Lak (ឡុកឡាក់សាច់គោ)","variantLabel":"","price":6.5,"quantity":2,"subtotal":13,"note":""},{"menuItemId":"item_04","name":"Mango Sticky Rice (បាយដំណើបស្វាយ)","variantLabel":"","price":3.5,"quantity":1,"subtotal":3.5,"note":""}]',16.5,0,16.5,'cash','paid','Cashier 01','ទទួល៖ 66,000 ៛',1795792573,1795792573,NULL,NULL,NULL);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1795798637580_316x',3,'តុ 1','[{"menuItemId":"item_04","name":"Mango Sticky Rice (បាយដំណើបស្វាយ)","variantLabel":"","price":3.5,"quantity":1,"subtotal":3.5,"note":""},{"menuItemId":"item_03","name":"Khmer Iced Coffee with Milk (កាហ្វេទឹកដោះគោទឹកកក)","variantLabel":"","price":2,"quantity":1,"subtotal":2,"note":""}]',5.5,0,5.5,'cash','paid','Cashier 01','ទទួល៖ 22,000 ៛',1795798637,1796042991,'','ពិសិដ្ឋ',1796042983);
CREATE TABLE `staff` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`gender` text DEFAULT 'male' NOT NULL,
	`role` text DEFAULT 'waiter' NOT NULL,
	`telegram` text,
	`phone` text,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` integer,
	`updated_at` integer
);
INSERT INTO "staff" ("id","name","gender","role","telegram","phone","status","created_at","updated_at") VALUES('staff_01','សុខា','female','waiter','@sokha_service','012 345 678','active',1767225600,1767225600);
INSERT INTO "staff" ("id","name","gender","role","telegram","phone","status","created_at","updated_at") VALUES('staff_02','ដារ៉ា','male','waiter','@dara_waiter','098 765 432','active',1767312000,1767312000);
INSERT INTO "staff" ("id","name","gender","role","telegram","phone","status","created_at","updated_at") VALUES('staff_03','ចាន់ណា','female','cashier','@channa_cashier','088 123 456','active',1767398400,1767398400);
INSERT INTO "staff" ("id","name","gender","role","telegram","phone","status","created_at","updated_at") VALUES('staff_04','ពិសិដ្ឋ','male','chef','@piseth_chef','097 555 888','active',1767484800,1767484800);
INSERT INTO "staff" ("id","name","gender","role","telegram","phone","status","created_at","updated_at") VALUES('staff_05','កញ្ញា','female','manager','@kanya_manager','010 999 777','active',1767571200,1767571200);
CREATE TABLE `payment_methods` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`code` text NOT NULL,
	`account_name` text,
	`account_number` text,
	`qr_image_url` text,
	`is_enabled` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`description` text,
	`created_at` integer,
	`updated_at` integer
);
INSERT INTO "payment_methods" ("id","name","code","account_name","account_number","qr_image_url","is_enabled","sort_order","description","created_at","updated_at") VALUES('pay_cash','សាច់ប្រាក់ (Cash)','cash',NULL,NULL,NULL,1,1,'ទូទាត់ជាក្រដាសប្រាក់ដុល្លារ ($) ឬប្រាក់រៀល (៛)',1767225600,1767225600);
INSERT INTO "payment_methods" ("id","name","code","account_name","account_number","qr_image_url","is_enabled","sort_order","description","created_at","updated_at") VALUES('pay_aba','ABA Bank','aba','RESTAURANT OWNER','001 234 567',NULL,1,2,'ស្កេនទូទាត់តាម ABA Mobile ឬ Bakong KHQR',1767225600,1767225600);
INSERT INTO "payment_methods" ("id","name","code","account_name","account_number","qr_image_url","is_enabled","sort_order","description","created_at","updated_at") VALUES('pay_acleda','ACLEDA Bank','acleda','RESTAURANT OWNER','1234-5678-9012',NULL,1,3,'ស្កេនទូទាត់តាម ACLEDA Mobile ឬ Bakong KHQR',1767225600,1767225600);
INSERT INTO "payment_methods" ("id","name","code","account_name","account_number","qr_image_url","is_enabled","sort_order","description","created_at","updated_at") VALUES('pay_wing','Wing Bank','wing','RESTAURANT OWNER','01234567',NULL,0,4,'ស្កេនទូទាត់តាម Wing Bank App ឬ KHQR',1767225600,1767225600);
INSERT INTO "payment_methods" ("id","name","code","account_name","account_number","qr_image_url","is_enabled","sort_order","description","created_at","updated_at") VALUES('pay_card','កាតធនាគារ (Visa/Mastercard)','card',NULL,NULL,NULL,0,5,'ឆូតកាតតាមម៉ាស៊ីន POS Terminal',1767225600,1767225600);
CREATE TABLE `cash_ledger` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`person_name` text,
	`amount_khr` integer DEFAULT 0 NOT NULL,
	`amount_usd` real DEFAULT 0 NOT NULL,
	`note` text,
	`recorded_by` text,
	`created_at` integer
);
INSERT INTO "cash_ledger" ("id","type","person_name","amount_khr","amount_usd","note","recorded_by","created_at") VALUES('ldg_842bfca7','receivable','pheak',50000,12.5,'t-12','Cashier 01',1795796225);
INSERT INTO "cash_ledger" ("id","type","person_name","amount_khr","amount_usd","note","recorded_by","created_at") VALUES('ldg_51a20d7d','payable','sokha',12000,3,'t-5','Cashier 01',1795796250);
DELETE FROM sqlite_sequence;
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('d1_migrations',21);
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);
CREATE UNIQUE INDEX `super_admins_user_id_unique` ON `super_admins` (`user_id`);
CREATE UNIQUE INDEX `push_subscriptions_endpoint_unique` ON `push_subscriptions` (`endpoint`);