SPEND TRACKER: upload and use (all your expenses are already inside)

1. Upload everything in this folder to your web hosting (e.g. public_html/spend/).
   Keep the folder structure, including data/spend.sqlite.
   Needs PHP 7.4+ with PDO SQLite (most shared hosting has it).
2. Make the data/ folder writable (permission 755 or 775), and data/spend.sqlite writable (664 or 666) so new entries can be saved.
3. Open yoursite.com/spend/ in your browser.

MySQL instead of SQLite (optional)
- Edit config.php (Option B), open the app once, then run import-mysql.sql in phpMyAdmin to load all expenses.

Security
- Set PIN in config.php if the URL is public, otherwise anyone with the link can see and edit your expenses.
- On Nginx hosts .htaccess is ignored: block /data/ in the server config, or use MySQL.
