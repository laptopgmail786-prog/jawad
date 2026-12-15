<?php
require_once __DIR__ . '/config/database.php';
require_admin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: all_complaints.php');
    exit;
}

if (!verify_csrf($_POST['csrf_token'] ?? null)) {
    set_flash('error', 'Invalid security token. Please try updating the complaint again.');
    header('Location: all_complaints.php');
    exit;
}

$complaint_id = isset($_POST['complaint_id']) && ctype_digit((string) $_POST['complaint_id'])
    ? (int) $_POST['complaint_id']
    : 0;

$new_status = trim($_POST['status'] ?? '');
$allowed_statuses = ['Pending', 'In Progress', 'Resolved'];

if ($complaint_id <= 0 || !in_array($new_status, $allowed_statuses, true)) {
    set_flash('error', 'Invalid complaint ID or status selection.');
    header('Location: manage_complaints.php');
    exit;
}

$pdo = get_db();
$stmt = $pdo->prepare('UPDATE complaints SET status = ? WHERE complaint_id = ?');
$stmt->execute([$new_status, $complaint_id]);

if ($stmt->rowCount() > 0) {
    set_flash(
        'success',
        'Complaint ' . format_complaint_id($complaint_id) . ' status updated to "' . $new_status . '".'
    );
} else {
    // Check if complaint exists with the same status
    $check = $pdo->prepare('SELECT complaint_id FROM complaints WHERE complaint_id = ? LIMIT 1');
    $check->execute([$complaint_id]);
    if ($check->fetch()) {
        set_flash('info', 'Complaint ' . format_complaint_id($complaint_id) . ' already has status "' . $new_status . '".');
    } else {
        set_flash('error', 'Complaint not found.');
    }
}

header('Location: manage_complaints.php?id=' . $complaint_id);
exit;
