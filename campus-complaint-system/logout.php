<?php
require_once __DIR__ . '/config/database.php';

$role = $_GET['role'] ?? '';

$_SESSION = [];

if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params['path'],
        $params['domain'],
        $params['secure'],
        $params['httponly']
    );
}

session_destroy();

if ($role === 'admin') {
    header('Location: admin_login.php');
} else {
    header('Location: login.php');
}
exit;
