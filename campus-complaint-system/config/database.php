<?php
/**
 * Database Configuration & Shared Helper Functions
 *
 * Uses PDO with prepared statements for secure MySQL communication.
 * Default credentials match standard XAMPP MySQL installations.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start([
        'cookie_httponly' => true,
        'cookie_samesite' => 'Lax',
        'use_strict_mode' => true,
    ]);
}

define('DB_HOST', 'localhost');
define('DB_NAME', 'campus_complaint_system');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_CHARSET', 'utf8mb4');

/**
 * Returns a shared PDO database connection.
 */
function get_db(): PDO
{
    static $pdo = null;

    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=' . DB_CHARSET;
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];

        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            http_response_code(500);
            die(
                '<div style="font-family:sans-serif;max-width:600px;margin:48px auto;padding:24px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;color:#0f172a;">'
                . '<h2 style="margin-top:0;color:#0b1f3a;">Database Connection Error</h2>'
                . '<p>Could not connect to the MySQL database <strong>campus_complaint_system</strong>.</p>'
                . '<p style="font-size:14px;color:#475569;">Please ensure MySQL is running in XAMPP and that you have imported <code>database/campus_complaint_system.sql</code> in phpMyAdmin.</p>'
                . '</div>'
            );
        }
    }

    return $pdo;
}

/**
 * Escapes output safely for HTML rendering to prevent XSS.
 */
function e(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

/**
 * Formats numeric complaint_id (e.g., 1001) as CMP-1001.
 */
function format_complaint_id(int|string $id): string
{
    return 'CMP-' . str_pad((string) $id, 4, '0', STR_PAD_LEFT);
}

/**
 * Parses user-entered complaint IDs such as "1001", "#1001", or "CMP-1001".
 */
function parse_complaint_id(string $raw): ?int
{
    $cleaned = strtoupper(trim($raw));
    $cleaned = str_replace(['#', 'CMP-', 'CMP'], '', $cleaned);
    $cleaned = trim($cleaned);

    if ($cleaned === '' || !ctype_digit($cleaned)) {
        return null;
    }

    $id = (int) $cleaned;
    return $id > 0 ? $id : null;
}

/**
 * Generates and retrieves a per-session CSRF token.
 */
function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/**
 * Validates submitted CSRF token against the session token.
 */
function verify_csrf(?string $token): bool
{
    if (empty($_SESSION['csrf_token']) || empty($token)) {
        return false;
    }
    return hash_equals($_SESSION['csrf_token'], $token);
}

/**
 * Stores a one-time flash message in session.
 */
function set_flash(string $type, string $message): void
{
    $_SESSION['flash'] = [
        'type'    => $type,
        'message' => $message,
    ];
}

/**
 * Retrieves and clears the current flash message.
 */
function get_flash(): ?array
{
    if (!isset($_SESSION['flash'])) {
        return null;
    }
    $flash = $_SESSION['flash'];
    unset($_SESSION['flash']);
    return $flash;
}

/**
 * Redirects unauthenticated visitors away from student-only pages.
 */
function require_student(): void
{
    if (empty($_SESSION['student_id'])) {
        set_flash('error', 'Please sign in with your student account to continue.');
        header('Location: login.php');
        exit;
    }
}

/**
 * Redirects unauthenticated visitors away from admin-only pages.
 */
function require_admin(): void
{
    if (empty($_SESSION['admin_id'])) {
        set_flash('error', 'Administrator authentication is required to access that page.');
        header('Location: admin_login.php');
        exit;
    }
}

/**
 * Maps complaint status to its CSS badge modifier class.
 */
function status_badge_class(string $status): string
{
    return match ($status) {
        'In Progress' => 'badge-progress',
        'Resolved'    => 'badge-resolved',
        default       => 'badge-pending',
    };
}

/**
 * Formats MySQL DATETIME into a clean readable string.
 */
function format_date_time(string $datetime): string
{
    $timestamp = strtotime($datetime);
    if ($timestamp === false) {
        return $datetime;
    }
    return date('M d, Y · h:i A', $timestamp);
}
