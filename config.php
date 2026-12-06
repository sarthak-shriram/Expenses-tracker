<?php
// ---- Option A (default): SQLite. No setup needed; the file is created automatically. ----
define('DB_DSN', 'sqlite:' . __DIR__ . '/data/spend.sqlite');
define('DB_USER', '');
define('DB_PASS', '');

// ---- Option B: MySQL. Comment out Option A above, create an empty database in your hosting panel, then fill these in. ----
// define('DB_DSN', 'mysql:host=localhost;dbname=YOUR_DB_NAME;charset=utf8mb4');
// define('DB_USER', 'YOUR_DB_USER');
// define('DB_PASS', 'YOUR_DB_PASSWORD');

// Optional PIN. Leave '' for no PIN. Set one (e.g. '4821') if the page is on a public URL.
define('PIN', '');
