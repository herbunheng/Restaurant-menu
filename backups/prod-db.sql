PRAGMA defer_foreign_keys=TRUE;
CREATE TABLE IF NOT EXISTS "d1_migrations"(
		id         INTEGER PRIMARY KEY AUTOINCREMENT,
		name       TEXT UNIQUE,
		applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(1,'0000_huge_ben_urich.sql','2026-12-02 15:33:57');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(2,'0001_remarkable_purifiers.sql','2026-12-02 15:33:57');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(3,'0002_greedy_gwen_stacy.sql','2026-12-02 15:33:58');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(4,'0003_elite_next_avengers.sql','2026-12-02 15:33:58');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(5,'0004_custom_events.sql','2026-12-02 15:33:59');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(6,'0005_loud_whirlwind.sql','2026-12-02 15:33:59');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(7,'0005_visitor_location_columns.sql','2026-12-02 15:34:00');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(8,'0006_add_location_source.sql','2026-12-02 15:34:01');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(9,'0006_uneven_spencer_smythe.sql','2026-12-02 15:34:02');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(10,'0007_add_google_vapid_settings.sql','2026-12-02 15:34:02');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(11,'0007_mature_thaddeus_ross.sql','2026-12-02 15:34:03');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(12,'0008_cultured_brood.sql','2026-12-02 15:34:03');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(13,'0008_push_subscriptions.sql','2026-12-02 15:34:04');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(14,'0009_keen_harrier.sql','2026-12-02 15:34:05');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(15,'0010_chemical_wong.sql','2026-12-02 15:34:05');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(16,'0011_condemned_ronan.sql','2026-12-02 15:34:06');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(17,'0012_old_blockbuster.sql','2026-12-02 15:34:07');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(18,'0013_wide_morlocks.sql','2026-12-02 15:34:07');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(19,'0014_clear_kabuki.sql','2026-12-02 15:34:08');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(20,'0015_sweet_nocturne.sql','2026-12-02 15:34:08');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(21,'0016_spotty_karnak.sql','2026-12-02 15:34:09');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(22,'seed.sql','2026-12-02 15:34:09');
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
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('usr_admin_01','Jane Manager','manager@admin.com','3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5','admin','https://api.dicebear.com/7.x/avataaars/svg?seed=JaneManager','active',1796225649000,1796225649000);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('usr_user_01','John Doe','john@example.com','3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5','user','https://api.dicebear.com/7.x/avataaars/svg?seed=JohnDoe','active',1796225649000,1796225649000);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('usr_user_02','Alice Smith','alice@example.com','3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5','user','https://api.dicebear.com/7.x/avataaars/svg?seed=AliceSmith','active',1796225649000,1796225649000);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('usr_user_03','Bob Johnson','bob@example.com','3103fa4cfe1e3deeb2d9f74ce789a8c25456a2a890e30475ad5d9f37d37352c5','user','https://api.dicebear.com/7.x/avataaars/svg?seed=BobJohnson','suspended',1796225649000,1796225649000);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('dc75879b-a00c-4842-9e2b-9e9225aefcbe','Super Admin','admin@yourdomain.com','pbkdf2:100000:a6b325e505b169f5dd30741e1a31fe4e:2a578d5e3139ee2ed73757052489bc542b43bd7504d1c39ad0941255de329309','super_admin',NULL,'active',1796226029,1796226029);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('7de4a10c-0d61-4cb4-afd0-a4f75cf758dc','Her BunHeng','tg_1382425508@telegram.local','','super_admin','https://t.me/i/userpic/320/d4DbrlJYrillre2Ky3pH5ZNVGsf69QZXyAcfNQYXK3I.svg','active',1796229366,1796286694);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('0f96491c-3a4b-4576-81de-5d6b35f9b22c','Super Admin','admin@gmail.com','pbkdf2:100000:219fb870de06b928cc8296b7debef228:17c655c757c0e1a8e7c5f28f8c0198e39959f5bb1da241ef4278c9417052b31f','super_admin',NULL,'active',1796286559,1796286559);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('2f055d9a-1abe-4a63-86fe-109abb16be9a','Crypten Support','tg_8610587382@telegram.local','','user','https://t.me/i/userpic/320/g7-hJmflUvdA9-BvLG-VzTo_q8iica8tBgvGaAwSitf5U7MprGQbzIAaz_hzrYnA.svg','active',1796290679,1796290679);
INSERT INTO "users" ("id","name","email","password_hash","role","avatar_url","status","created_at","updated_at") VALUES('86f6684f-9725-4f0a-b61c-d8195b780991','Chan Ra','tg_8046416104@telegram.local','','user','https://t.me/i/userpic/320/0P1MCtRSmG00_iRlRE__pCRJC_tw9TpSrsGDrK4K6bULF4dwTRQeM2y6efmCwqee.svg','active',1796311146,1796311146);
CREATE TABLE `super_admins` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`can_manage_settings` integer DEFAULT true NOT NULL,
	`can_manage_admins` integer DEFAULT true NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
INSERT INTO "super_admins" ("id","user_id","can_manage_settings","can_manage_admins","created_at","updated_at") VALUES('69c0c14e-28d8-449f-bff9-a0f031d689ff','dc75879b-a00c-4842-9e2b-9e9225aefcbe',1,1,1796226029,1796226029);
INSERT INTO "super_admins" ("id","user_id","can_manage_settings","can_manage_admins","created_at","updated_at") VALUES('23fa311b-1c84-43a5-a21b-20a653be72af','0f96491c-3a4b-4576-81de-5d6b35f9b22c',1,1,1796286559,1796286559);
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
, `site_description` text DEFAULT 'Production-ready Fullstack Monorepo Application', `site_logo_url` text, `site_favicon_url` text, `support_email` text, `allow_registration` integer DEFAULT true NOT NULL, `require_email_verification` integer DEFAULT false NOT NULL, `maintenance_mode` integer DEFAULT false NOT NULL, `maintenance_message` text DEFAULT 'We are currently under scheduled maintenance. Please check back soon.', `google_analytics_id` text, `vapid_public_key` text, `google_client_id` text, `google_client_secret` text, `google_auth_enabled` integer DEFAULT 0 NOT NULL, `exchange_rate` integer DEFAULT 4000 NOT NULL, `telegram_bot_username` text);
INSERT INTO "site_settings" ("id","site_name","site_url","telegram_token","telegram_group_id","telegram_enabled","resend_api_key","mail_from","mail_from_name","resend_enabled","notification_token","updated_by","created_at","updated_at","site_description","site_logo_url","site_favicon_url","support_email","allow_registration","require_email_verification","maintenance_mode","maintenance_message","google_analytics_id","vapid_public_key","google_client_id","google_client_secret","google_auth_enabled","exchange_rate","telegram_bot_username") VALUES('default','Happy Dontrei Coffee','https://restaurant-menu-94r.pages.dev','7942841245:AAGQMx_koknPDgp6I-9ZyVGK8J_e4mNvBs4','-1004343422131',1,'','','System Notification',0,'',NULL,1796225649000,1796348425,'Production-ready fullstack monorepo web application powered by Nuxt 3 and Cloudflare D1.','/logo.svg','/favicon.ico','support@yourdomain.com',1,0,0,'We are currently performing scheduled maintenance. Please try again shortly.','','','','',0,4000,'bunheng1dev_bot');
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
INSERT INTO "audit_logs" ("id","action","entity","entity_id","user_id","user_email","user_role","ip_address","user_agent","details","status","created_at") VALUES('log_001','SYSTEM_INIT','system','sys_001','system','admin@yourdomain.com','super_admin','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Initial seed data and system schema deployed','SUCCESS',1796139249000);
INSERT INTO "audit_logs" ("id","action","entity","entity_id","user_id","user_email","user_role","ip_address","user_agent","details","status","created_at") VALUES('log_002','LOGIN_SUCCESS','auth','sys_001','system','admin@yourdomain.com','super_admin','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Super Admin logged in successfully','SUCCESS',1796182449000);
INSERT INTO "audit_logs" ("id","action","entity","entity_id","user_id","user_email","user_role","ip_address","user_agent","details","status","created_at") VALUES('log_003','UPDATE_SETTING','site_settings','default','system','admin@yourdomain.com','super_admin','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Updated site configuration branding and support email','SUCCESS',1796204049000);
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
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_8b927b66','ភេសជ្ជៈនិងអាល់កុល','',10,1796270612);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_365bd7e6','ប្រភេទឆា','',7,1796270754);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_11c96b93','ប្រភេទភ្លា','',5,1796270775);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_58761418','ប្រភេទអាំង','',6,1796270783);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_db675161','ប្រភេទស៊ុប','',9,1796270831);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_f5bf04df','គ្រឿងសមុទ្រ','',8,1796270885);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_bc3c8c10','បុកល្ហុង','',4,1796270978);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_a2af27fe','ម៉ឺនុយអាហារពេលព្រឹក / BREAKFAST','',1,1796273329);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_44730943','បន្ថែម | TOPPING','',2,1796273329);
INSERT INTO "categories" ("id","name","description","sort_order","created_at") VALUES('cat_c6ecd0ca','អាហារថ្ងៃត្រង់ / LUNCH','',3,1796273329);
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
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_7516bc8f','បាយសាច់ជ្រូកអាំង','cat_a2af27fe',1.25,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796287615/menu/euoc6gryvbsz3mc98ayx.webp','Grilled Pork with Rice | 5,000៛',1,1796273329,1796287653,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_bbf3e377','បាយសរអាម៉ុកត្រី','cat_a2af27fe',2,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796287861/menu/kjvylgfy571rpuh9speg.webp','Traditional Fish Amok with Rice | 8,000៛',1,1796273329,1796287864,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_a4df7ac7','បាយសរឡុកឡាក់','cat_a2af27fe',2.5,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796287997/menu/lmk6hmtjpbq0lr7szekh.webp','Beef Lok Lak with Rice | 10,000៛',1,1796273329,1796288004,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_7f46d10c','គុយទាវសាច់គោ','cat_a2af27fe',1.5,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796288038/menu/jpzcdf0b82znfegklkdj.webp','Beef Noodle Soup | 6,000៛',1,1796273329,1796288042,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_d7d34abd','ស្ប៉ាហ្គាទីសាច់គោ','cat_a2af27fe',2,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796288169/menu/cd1osiz6gltkqpvqd0wi.webp','Beef Spaghetti | 8,000៛',1,1796273329,1796288173,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_949f0777','បាយមាន់បំពង','cat_a2af27fe',2.5,'USD','https://www.domnor.com/admin/images/product/2021-02-24-16-42-22_1.jpg','Chicken rice | 10,000៛',1,1796273329,1796288304,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_15a6789e','ពងមាន់','cat_44730943',0.25,'USD','https://instalacarte.com/media/cache/mobile_image/product/12562/324648/36c14c7b7e4570e2f8c2e5644f84e0ea.jpg','Egg | 1,000៛',1,1796273329,1796288353,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_7bb79686','អូម៉ីឡេត','cat_44730943',0.75,'USD','https://www.seriouseats.com/thmb/FWfGvovlGhKamgLyj-Jf1Tjh0IM=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/__opt__aboutcom__coeus__resources__content_migration__serious_eats__seriouseats.com__recipes__images__2016__04__20160323-french-omelet-vicky-wasik--29-4443fd8d1f5b4e359f31e384d901cefb.jpg','Omelette | 3,000៛',1,1796273329,1796288428,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_f76b4741','បាយសរ','cat_44730943',0.25,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQPCp_KbDYB296aLlUKBHRJ1Wjgrzqafb8Onltkryv2wLdfaATRRNI0fo&s=10','Rice | 1,000៛',1,1796273329,1796288452,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_7004eaec','បាយអូម៉ីឡេត (ពងមាន់)','cat_c6ecd0ca',1.5,'USD','https://images.food52.com/yTgwrwt8mTYo5VOkyPd-ib-g3SM=/03c08574-77a8-4fef-8a9f-cf8d4ac2621c--image_MHT6703.jpg?w=3840&q=75','Omelette Rice (Egg) | 6,000៛',1,1796273329,1796288567,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_8e7b4d74','ឆាបន្លែសាច់គោ','cat_c6ecd0ca',3,'USD','https://dealshakerprod.blob.core.windows.net/default/assets/large_sd19jpg_q5xWqi6VkCYTIQfjhdtTw.jpg','Stir-Fried Beef with Vegetables | 10,000៛',1,1796273329,1796297765,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_4992447a','មីឆា','cat_c6ecd0ca',1.5,'USD','https://images.deliveryhero.io/image/fd-kh/LH/cz9g-hero.jpg','Fried Noodles | 6,000៛',1,1796273329,1796288667,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_d18227de','ស្ងោរជ្រក់សាច់គោ','cat_c6ecd0ca',3,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796288756/menu/n9inwbj1jpr1wxyav0by.webp','Sour Beef Soup | 10,000៛',1,1796273329,1796297783,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_c545eca0','បាយឆាសាច់គោម្រះព្រៅ','cat_c6ecd0ca',1.5,'USD','https://d181tbps8cjyve.cloudfront.net/photo/202301/20230129_472D83C1459FACABA24BBC3E77D9DD66.jpg','Fried Rice | 6,000៛',1,1796273329,1796288796,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_e0b07a2f','បាយឡុកឡាក់សាច់គោ','cat_c6ecd0ca',2.5,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796287997/menu/lmk6hmtjpbq0lr7szekh.webp','Beef Lok Lak with Rice | 10,000៛',1,1796273329,1796288870,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_bfec0d6d','បាយសាសាច់គោឆាម្រះព្រៅ','cat_c6ecd0ca',2.5,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796288957/menu/t5mmmgqfzh9xkaqubuhw.webp','Stir-Fried Beef with Holy Basil & Rice | 10,000៛',1,1796273329,1796288961,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_43aa8202','បាយសាសាច់ជ្រូកឆាម្រះព្រៅ','cat_c6ecd0ca',2,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796288957/menu/t5mmmgqfzh9xkaqubuhw.webp','Stir-Fried Pork with Holy Basil & Rice | 8,000៛',1,1796273329,1796288969,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_97fbb803','បាយសរត្រីធូញចៀន','cat_c6ecd0ca',2.5,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796289159/menu/c0g2rzx6zdkaochk9jd2.webp','Fried Fish with Steamed Rice | 10,000៛',1,1796273329,1796289162,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_55c44602','បាយសរត្រីការអានចៀន','cat_c6ecd0ca',2.5,'USD',NULL,'Fried Fish with Steamed Rice | 10,000៛',1,1796273329,1796273329,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_72428966','បាយសរឆាខ្ញីសាច់គោ','cat_c6ecd0ca',2,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNNB5Qgs8Ci5mwn-rWAQKtxCX64i5qq_gVdsamuO2ZX2vEd4yp-Xi6VrA&s=10','Stir-fried rice with ginger and beef | 8,000៛',1,1796273329,1796289300,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_4d374386','បុកស្វាយត្រីឆ្អើរ','cat_bc3c8c10',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR62jzvoPn3mJ894HGOG1iAVmJ9j44mfYfCtFgjB2ffg2LtjW_5TZozlVc&s=10',NULL,1,1796273329,1796289416,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_013fc0d2','បុកសណ្តែកសាច់គោ','cat_bc3c8c10',3.75,'USD','https://i.ytimg.com/vi/zpl29FSZQlQ/maxresdefault.jpg',NULL,1,1796273329,1796289470,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_4fc6103c','Happy បុកល្ហុង','cat_bc3c8c10',3.75,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSyKAMx2p6CJ-J8Rt03ZWkarZJy8lPUlguMDdTjurwnntzlb2MLJ5IowEEm&s=10','Happy Bok Lhong (Green Papaya Salad) | 10,000៛',1,1796273329,1796301053,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_9fb2d108','Happy ពោតលីង','cat_bc3c8c10',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvFEQ42IGEfNWUpFr5R1IZ5Af6XNBqoPGqFXs76SXFFmZL_Xb4CbV8Y7a8&s=10','Happy Roasted Corn Salad | 12,000៛',1,1796273329,1796297836,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_6f335b5e','ញុាំស្វាយត្រីឆ្អើរ','cat_11c96b93',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqoVBuRp_IRjBh9P7ecuEjyVr73aIShS2hF_E39unuWn3BHDwpAiaU3Hs&s=10',NULL,1,1796273329,1796289660,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_3d1e2716','ខាត់ណាទឹកភ្នែក','cat_11c96b93',3.75,'USD',NULL,NULL,1,1796273329,1796297885,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_21e69a69','ភ្លាត្រីឆ្តោ','cat_11c96b93',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTGeKgqiH0-vH4Un2m1SLsQDv7pnxrXj3a8-ZnfS-j5QwQCinJgGSPILg&s=10','Spicy Snakehead Fish Salad (Phlea) | 12,000៛ / 20,000៛',1,1796273329,1796289706,1,'[{"label":"តូច / Small","price":3},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_80e435ac','ភ្លាសាច់គោ','cat_11c96b93',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqbJPe3dtugrtBeHWQ7TUb6NAZ48V91EHGDDwCw14bSAA56NwxTOHNiJ_6&s=10','Spicy Beef Salad (Phlea) | 12,000៛ / 20,000៛',1,1796273329,1796289754,1,'[{"label":"តូច / Small","price":3},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_a0837f57','ភ្លាពោះតាន់ឆៅ','cat_11c96b93',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBV7XUlkyUvqEv-sEpgERoGXGzw8K3LfyQdmWhfOqY0y8lBGOwxCaLWyTi&s=10','Raw Beef Tripe Salad (Phlea) | 12,000៛ / 20,000៛',1,1796273329,1796289835,1,'[{"label":"តូច / Small","price":3},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_9de18b6f','ហែប៊ីក្រូចឆ្មារ','cat_11c96b93',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMtmJuaDMjPxT6c46xv9aCcRlO3DVwyKp7Hxex7So8z1o6tzPZW1Y4m18&s=10','Lime-Marinated Dried Shrimp Salad | 12,000៛ / 20,000៛',1,1796273329,1796289871,1,'[{"label":"តូច / Small","price":3},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_458f50ec','ព្រុយត្រីសាមុនអាំងអំបិលម្ទេស','cat_58761418',3.75,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxFCqrjX71K8AD_r-IutswnL8degRSgK_JNkPyV8CjqcQWXUksVZnEuzE&s=10',NULL,1,1796273329,1796289911,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_3d20be0b','ក្បាលជ្រូកអាំង ជាមួយម៉ាំឆៅ','cat_58761418',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhkcx4SO_EIjAInegH8rlaOxzI0G60sYSgNYrb5NxvzjXChN8UbIFVBl96&s=10','Grilled Pork Head with Fermented Fish Dip | 12,000៛ / 20,000៛',1,1796273329,1796289987,1,'[{"label":"តូច / Small","price":3},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_c068a49a','កង្កែបអាំង អំបិលម្ទេស','cat_58761418',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhcW8k22BNCsLBJaUM-N1I0aDjGfH2K2WqzZuY5aKhEPgpS_xBJpzStNo&s=10','Grilled Frog with Salt & Pepper Dip | 12,000៛ / 20,000៛',1,1796273329,1796290025,1,'[{"label":"តូច / Small","price":3},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_94ddfecc','ត្រីសាបាក់អាំង អំបិលម្ទេស','cat_58761418',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTVOXUenWwakkI-J19RvHsSa7Wjz2QQdYO8iKSnM1Y3FyLppXtscjAqbUMs&s=10','Grilled Tilapia with Salt & Pepper Dip | 12,000៛ / 20,000៛',0,1796273329,1796297943,1,'[{"label":"តូច / Small","price":3},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_4f33e32c','សាច់គោអាំង','cat_58761418',3.75,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6Wu64Wwctc3rqWtRR5mqetE-P4erm2-_JYfP3hoRQkcV_6xWoj5a8V4pC&s=10','Grilled Beef | 15,000៛ / 20,000៛',1,1796273329,1796297960,1,'[{"label":"តូច / Small","price":3.75},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_16e74786','មាន់លីងចេកខ្ចី','cat_365bd7e6',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVN5trb61jzaIZQB3vTYj08yG6bd5xroyGDjZkxra7MjiUXhXU6lblPq7M&s=10',NULL,1,1796273329,1796290221,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_d1787d0a','អន្ទង់ឆាក្តៅ','cat_365bd7e6',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwVKt6HS_X3cK4b0wY_nId2MIgs26r13b_M_VpptTM847YzWPkewJn4MYc&s=10','Spicy Stir-Fried Eel | 12,000៛ / 20,000៛',1,1796273329,1796290291,1,'[{"label":"តូច / Small","price":3},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_43a66165','កង្កែបឆាក្តៅ','cat_365bd7e6',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdU_VtxkU79BOWu0sbDq1LAjDYK8WOhLivLGKOPch6hHVsAisx7oAUoCM&s=10','Spicy Stir-Fried Frog | 12,000៛ / 20,000៛',1,1796273329,1796290332,1,'[{"label":"តូច / Small","price":3},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_cbdf8685','កង្កែបឆាគ្រឿង','cat_365bd7e6',3,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrWxRsC_ttBvqnOWLV73vnwJJtVzpw5Q1lnj647B42Px_L5DMqceGntLyT&s=10','Stir-Fried Frog with Khmer Spices | 12,000៛ / 20,000៛',1,1796273329,1796290360,1,'[{"label":"តូច / Small","price":3},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_0a2eb358','ឡាបសាច់ជ្រូក','cat_365bd7e6',3,'USD','https://static.wixstatic.com/media/ad26ab_7ade6aaa889f47d6995b02c9ea3d1013~mv2.jpg/v1/fill/w_630,h_840,al_c,q_85,enc_avif,quality_auto/ad26ab_7ade6aaa889f47d6995b02c9ea3d1013~mv2.jpg','Spicy Minced Pork Salad (Larb) | 12,000៛ / 20,000៛',1,1796273329,1796290484,1,'[{"label":"តូច / Small","price":3},{"label":"ធំ / Large","price":5}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_98aabd1f','អន្ទង់អប់អន្ទង់','cat_db675161',7,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796277246/menu/m5e51k7qzwneentp2tbv.webp',NULL,1,1796273329,1796290644,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_6cac5a68','ស៊ុបសាច់គោ','cat_db675161',7,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796277353/menu/qpoat7yi0pcneiy6nwur.webp',NULL,1,1796273329,1796277372,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_31ae4a56','ប៉ិបស៊ី  | កូការ កំប៉ុង','cat_8b927b66',0.75,'USD','https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQHOLF80DN3UM--YBGjVnjxus4l1CaaC-8DURxPqC2wpkvcMbKT670pV5YZ&s=10','Pepsi Can | 3,000៛',1,1796273329,1796276228,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_4f7d38dc','ស្រាបៀ រអង្គរ','cat_8b927b66',0.75,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796275695/menu/wyf4jgnoqhnrlu8tmh20.webp','Angkor Beer',1,1796273329,1796276559,1,'[{"label":"ស្រាបៀ រអង្គរដប","price":2.5},{"label":"ស្រាបៀ រអង្គរ កំប៉ុង","price":0.75},{"label":"ស្រាបៀ រអង្គរ Sky","price":0.75}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_362cc0ac','ស្រាបៀរកម្ពុជា','cat_8b927b66',0.75,'USD','https://aeoncambodia.sgp1.digitaloceanspaces.com/image/products/20260720/1784515906-31193.jpg','Cambodia Beer (Can) | 3,000៛',1,1796273329,1796276622,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_7f5b9b95','ស្រាបៀរហនុមាន','cat_8b927b66',0.75,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796276993/menu/qmlbposreisnom70lj7z.webp','Hanuman (Can) | 4,000៛ | 3,000៛',1,1796273329,1796277001,1,'[{"label":"ស្រាហនុមានខ្មៅ","price":1},{"label":"ស្រាហនុមានសរ","price":0.75},{"label":"ស្រាហនុមានខៀវ","price":0.75}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_887ae3f4','ស្រាហ្គែនស៍បឺគ','cat_8b927b66',0.75,'USD','https://bongveggy.com/cdn/shop/files/65C13371-AF9E-41E1-8138-388E0A503E21.jpg?v=1764859198','Ganzberg (Can) | 3,000៛',1,1796273329,1796277080,0,'[]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_5a005112','មុខម្ហូបបង្គារ','cat_f5bf04df',3.75,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796279101/menu/pauwzx2vyxtral1jaztu.webp',NULL,1,1796279183,1796279220,1,'[{"label":"បង្គារទឹកភ្នែក","price":3.75},{"label":"បង្គារស្រុះ","price":3.75},{"label":"បង្គារអាំង","price":3.75},{"label":"បង្គារឆាខ្ទឹមស","price":3.75},{"label":"បង្គារឆាទឹកអំពិល","price":3.75},{"label":"បង្គារបំពងម្សៅ","price":3.75},{"label":"បង្គារអំបិលម្ទេស","price":3.75},{"label":"បង្គារញាំស្វាយ","price":3.75},{"label":"បង្គារឆាបន្លែ","price":3.75},{"label":"បង្គារបំពងទឹកត្រី","price":3.75}]');
INSERT INTO "menu_items" ("id","name","category_id","price","currency","image_url","description","is_available","created_at","updated_at","has_variants","variants") VALUES('item_a5b81631','មុខម្ហូបងាវ','cat_f5bf04df',3.75,'USD','https://res.cloudinary.com/tokhsjmi/image/upload/v1796279375/menu/s37xrbzspvh7gutvmq08.webp','',1,1796279391,1796279391,1,'[{"label":"ងាវឆា","price":3.75},{"label":"ងាវស្រុះ","price":3.75},{"label":"ងាវអាំង","price":3.75},{"label":"ងាវឆាខ្ទឹមស","price":3.75},{"label":"ងាវអំបិលម្ទេស","price":3.75},{"label":"ងាវឆាទឹកអំពិល","price":3.75},{"label":"ងាវឆាម្ទេស","price":3.75},{"label":"ងាវលាយទឹកត្រីកោះកុង","price":3.75}]');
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
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796229383236_imgf',3,'តុ 4','[]',0,0,0,'cash','cancelled','ពិសិដ្ឋ','',1796229383,1796265521,'ពិសិដ្ឋ',NULL,NULL);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796265975321_moc1',4,'តុ 3','[{"menuItemId":"item_02","name":"Chicken Fried Rice (បាយឆាមាន់)","variantLabel":"ចានធំ (Large)","price":5.5,"quantity":1,"subtotal":5.5,"note":""}]',5.5,0,5.5,'cash','paid','ពិសិដ្ឋ','ទទួល៖ 22,000 ៛',1796265975,1796266112,'ពិសិដ្ឋ',NULL,NULL);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796266362304_iun0',5,'តុ 4','[{"menuItemId":"item_03","name":"Pork Grilled (សាច់ជ្រូកអាំង)","variantLabel":"","price":5,"quantity":2,"subtotal":10,"note":""}]',10,0,10,'cash','paid','ពិសិដ្ឋ',NULL,1796266362,1796266487,'ពិសិដ្ឋ','ពិសិដ្ឋ',1796266487);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796266506306_vk8v',6,'តុ 4','[{"menuItemId":"item_07","name":"Beef Pho (ហ្វូសាច់គោ)","variantLabel":"","price":4.5,"quantity":1,"subtotal":4.5,"note":""}]',4.5,0,4.5,'cash','paid','ពិសិដ្ឋ','Paid $4.50 via សាច់ប្រាក់ (Cash) (Ac = 5$)',1796266506,1796266522,'ពិសិដ្ឋ','ពិសិដ្ឋ',1796266522);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796266677126_dckv',3,'តុ 1','[]',0,0,0,'cash','cancelled','Cashier 01','',1796266677,1796269262,'',NULL,NULL);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796266694006_1sxr',4,'តុ 4','[]',0,0,0,'cash','cancelled','Cashier 01','',1796266694,1796269270,'',NULL,NULL);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796267722586_rrcb',3,'តុ 6','[]',0,0,0,'cash','cancelled','Cashier 01','Merged to តុ 1',1796267722,1796267734,NULL,NULL,NULL);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796269280047_ryx6',3,'តុ 1','[]',0,0,0,'cash','cancelled','Cashier 01','Merged to តុ 2',1796269280,1796269335,NULL,NULL,NULL);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796269284861_chnv',4,'តុ 2','[]',0,0,0,'cash','cancelled','Cashier 01','Merged to តុ 5',1796269284,1796269380,'','កញ្ញា',1796269352);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796269289040_h93x',5,'តុ 4','[]',0,0,0,'cash','cancelled','Cashier 01','',1796269289,1796271066,'',NULL,NULL);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796269319403_h019',6,'តុ 5','[]',0,0,0,'cash','cancelled','Cashier 01','',1796269319,1796271316,'','សុខា',1796271202);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796269323752_7zlv',7,'តុ 7','[]',0,0,0,'cash','cancelled','Cashier 01','',1796269323,1796271326,'','ពិសិដ្ឋ',1796271289);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796279436821_sw0e',8,'តុ 4','[{"menuItemId":"item_a5b81631","name":"មុខម្ហូបងាវ","variantLabel":"ងាវឆាម្ទេស","price":3.75,"quantity":1,"subtotal":3.75,"note":""},{"menuItemId":"item_5a005112","name":"មុខម្ហូបបង្គារ","variantLabel":"បង្គារញាំស្វាយ","price":3.75,"quantity":1,"subtotal":3.75,"note":""}]',7.5,0,7.5,'cash','paid','ពិសិដ្ឋ','ដូរពី តុ 10 ($7.50)',1796279436,1796279565,'ពិសិដ្ឋ','សុខា',1796279525);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796282558608_w1o2',9,'តុ 5','[{"menuItemId":"item_98aabd1f","name":"អន្ទង់អប់ពងទាកូន","variantLabel":"","price":7,"quantity":1,"subtotal":7,"note":""},{"menuItemId":"item_bc95f05e","name":"ងាវឆាអំពិលទុំ","variantLabel":"","price":0,"quantity":1,"subtotal":0,"note":""}]',7,0,7,'cash','paid','ពិសិដ្ឋ','ទទួល៖ 28,000 ៛',1796282558,1796282603,'ពិសិដ្ឋ',NULL,NULL);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796282654011_apvq',3,'តុ 1','[{"menuItemId":"item_5a005112","name":"មុខម្ហូបបង្គារ","variantLabel":"បង្គារអាំង","price":3.75,"quantity":1,"subtotal":3.75,"note":""}]',3.75,0,3.75,'cash','paid','Cashier 01','ទទួល៖ 15,000 ៛',1796282654,1796282654,NULL,NULL,NULL);
INSERT INTO "orders" ("id","order_number","table_number","items","subtotal","discount","total_amount","payment_method","payment_status","cashier_name","note","created_at","updated_at","waiter_name","billed_by","billed_at") VALUES('ord_1796285508150_5pfq',10,'តុ 1','[{"menuItemId":"item_4d374386","name":"បុកស្វាយត្រីឆ្អើរ","variantLabel":"","price":0,"quantity":1,"subtotal":0,"note":""}]',0,0,0,'cash','paid','ពិសិដ្ឋ','',1796285508,1796292370,'ពិសិដ្ឋ',NULL,NULL);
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
INSERT INTO "staff" ("id","name","gender","role","telegram","phone","status","created_at","updated_at") VALUES('staff_04','ពិសិដ្ឋ','male','chef','@Her_Bunheng','0977232236','active',1767484800,1767484800);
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
DELETE FROM sqlite_sequence;
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('d1_migrations',22);
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);
CREATE UNIQUE INDEX `super_admins_user_id_unique` ON `super_admins` (`user_id`);
CREATE UNIQUE INDEX `push_subscriptions_endpoint_unique` ON `push_subscriptions` (`endpoint`);
