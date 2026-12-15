<?php
/**
 * Shared HTML Document Header
 *
 * Expected optional variables before including:
 * - $page_title (string)
 * - $layout_mode ('public' | 'auth' | 'dashboard')
 * - $portal_role ('student' | 'admin') when $layout_mode === 'dashboard'
 * - $active_page (string)
 */

$page_title  = $page_title ?? 'Campus Complaint Management System';
$layout_mode = $layout_mode ?? 'public';
$portal_role = $portal_role ?? 'student';
$active_page = $active_page ?? '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?php echo e($page_title); ?> — University Campus Portal</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&family=Public+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="layout-<?php echo e($layout_mode); ?>">

<?php if ($layout_mode === 'public' || $layout_mode === 'auth'): ?>
  <header class="site-header">
    <div class="container header-inner">
      <a href="index.php" class="brand-wordmark">
        <span class="brand-emblem" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
            <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
          </svg>
        </span>
        <span>CampusCare University</span>
      </a>

      <nav class="top-nav" aria-label="Primary Navigation">
        <a href="index.php" class="nav-link <?php echo $active_page === 'home' ? 'is-active' : ''; ?>">Overview</a>
        <a href="track_complaint.php" class="nav-link <?php echo $active_page === 'track' ? 'is-active' : ''; ?>">Track Status</a>
        <a href="login.php" class="nav-link <?php echo $active_page === 'login' ? 'is-active' : ''; ?>">Student Login</a>
        <a href="admin_login.php" class="nav-link <?php echo $active_page === 'admin_login' ? 'is-active' : ''; ?>">Admin Portal</a>
      </nav>

      <div class="header-cta">
        <?php if (!empty($_SESSION['student_id'])): ?>
          <a href="student_dashboard.php" class="btn btn-primary btn-sm">Student Dashboard</a>
        <?php elseif (!empty($_SESSION['admin_id'])): ?>
          <a href="admin_dashboard.php" class="btn btn-primary btn-sm">Admin Dashboard</a>
        <?php else: ?>
          <a href="register.php" class="btn btn-primary btn-sm">Register Account</a>
        <?php endif; ?>
      </div>
    </div>
  </header>
<?php endif; ?>
