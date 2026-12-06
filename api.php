<?php
require __DIR__ . '/config.php';
header('Content-Type: application/json; charset=utf-8');
function fail($code, $msg) { http_response_code($code); echo json_encode(['error' => $msg]); exit; }

if (PIN !== '' && !hash_equals(PIN, $_SERVER['HTTP_X_PIN'] ?? '')) fail(401, 'PIN required');

const CATS = ['Lunch','Dinner','Snacks','Transport','Bills','Shopping','Health','Entertainment','Other'];

try {
  if (strpos(DB_DSN, 'sqlite:') === 0 && !is_dir(__DIR__ . '/data')) mkdir(__DIR__ . '/data', 0755, true);
  $db = new PDO(DB_DSN, DB_USER, DB_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
  $mysql = $db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql';
  $db->exec($mysql
    ? "CREATE TABLE IF NOT EXISTS expenses (id INT AUTO_INCREMENT PRIMARY KEY, amount DECIMAL(12,2) NOT NULL, spent_on DATE NOT NULL, category VARCHAR(40) NOT NULL, note VARCHAR(120) NOT NULL DEFAULT '', INDEX(spent_on)) DEFAULT CHARSET=utf8mb4"
    : "CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, amount REAL NOT NULL, spent_on TEXT NOT NULL, category TEXT NOT NULL, note TEXT NOT NULL DEFAULT '')");

  $action = $_GET['action'] ?? 'list';
  $in = json_decode(file_get_contents('php://input'), true) ?: [];
  $post = $_SERVER['REQUEST_METHOD'] === 'POST';

  if ($action === 'list') {
    $rows = $db->query('SELECT id, amount, spent_on, category, note FROM expenses ORDER BY spent_on, id')->fetchAll();
    echo json_encode(['expenses' => array_map(fn($r) => [
      'id' => (int)$r['id'], 'amount' => (float)$r['amount'], 'date' => $r['spent_on'], 'cat' => $r['category'], 'note' => $r['note']
    ], $rows)]);
  } elseif ($action === 'add' && $post) {
    $amount = (float)($in['amount'] ?? 0);
    $date = (string)($in['date'] ?? '');
    $cat = (string)($in['cat'] ?? '');
    $note = mb_substr(trim((string)($in['note'] ?? '')), 0, 120);
    if ($amount <= 0 || $amount > 100000000) fail(400, 'Invalid amount');
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || !strtotime($date)) fail(400, 'Invalid date');
    if (!in_array($cat, CATS, true)) fail(400, 'Invalid category');
    $db->prepare('INSERT INTO expenses (amount, spent_on, category, note) VALUES (?,?,?,?)')->execute([$amount, $date, $cat, $note]);
    echo json_encode(['id' => (int)$db->lastInsertId()]);
  } elseif ($action === 'delete' && $post) {
    $db->prepare('DELETE FROM expenses WHERE id = ?')->execute([(int)($in['id'] ?? 0)]);
    echo json_encode(['ok' => true]);
  } else fail(400, 'Unknown action');
} catch (Throwable $e) {
  fail(500, 'Database error. Check config.php and folder permissions.');
}
