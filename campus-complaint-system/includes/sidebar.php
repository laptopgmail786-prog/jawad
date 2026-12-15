<?php
/**
 * Dashboard Sidebar Navigation (Student & Admin Portals)
 */

$portal_role = $portal_role ?? 'student';
$active_page = $active_page ?? '';
?>
<div class="dashboard-shell">
  <div class="sidebar-overlay" id="sidebarOverlay" aria-hidden="true"></div>

  <aside class="sidebar" id="dashboardSidebar" aria-label="Portal Navigation">
    <div class="sidebar-brand">
      <a href="index.php" class="brand-wordmark brand-light">
        <span class="brand-emblem brand-emblem-light" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
            <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
          </svg>
        </span>
        <span>CampusCare</span>
      </a>
      <button type="button" class="sidebar-close-btn" id="sidebarCloseBtn" aria-label="Close menu">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>

    <div class="sidebar-role-label">
      <?php echo $portal_role === 'admin' ? 'Administration Console' : 'Student Portal'; ?>
    </div>

    <nav class="sidebar-nav">
      <?php if ($portal_role === 'student'): ?>
        <a href="student_dashboard.php" class="sidebar-link <?php echo $active_page === 'dashboard' ? 'is-active' : ''; ?>">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1"></rect><rect x="14" y="3" width="7" height="5" rx="1"></rect><rect x="14" y="12" width="7" height="9" rx="1"></rect><rect x="3" y="16" width="7" height="5" rx="1"></rect></svg>
          <span>Dashboard</span>
        </a>
        <a href="submit_complaint.php" class="sidebar-link <?php echo $active_page === 'submit' ? 'is-active' : ''; ?>">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"></path></svg>
          <span>Submit Complaint</span>
        </a>
        <a href="my_complaints.php" class="sidebar-link <?php echo $active_page === 'my_complaints' ? 'is-active' : ''; ?>">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
          <span>My Complaints</span>
        </a>
        <a href="track_complaint.php" class="sidebar-link <?php echo $active_page === 'track' ? 'is-active' : ''; ?>">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <span>Track Complaint</span>
        </a>
      <?php else: ?>
        <a href="admin_dashboard.php" class="sidebar-link <?php echo $active_page === 'dashboard' ? 'is-active' : ''; ?>">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1"></rect><rect x="14" y="3" width="7" height="5" rx="1"></rect><rect x="14" y="12" width="7" height="9" rx="1"></rect><rect x="3" y="16" width="7" height="5" rx="1"></rect></svg>
          <span>Dashboard</span>
        </a>
        <a href="all_complaints.php" class="sidebar-link <?php echo $active_page === 'all_complaints' ? 'is-active' : ''; ?>">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
          <span>All Complaints</span>
        </a>
        <a href="manage_complaints.php" class="sidebar-link <?php echo $active_page === 'manage' ? 'is-active' : ''; ?>">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          <span>Manage Complaints</span>
        </a>
      <?php endif; ?>
    </nav>

    <div class="sidebar-footer">
      <div class="sidebar-user">
        <div class="sidebar-avatar" aria-hidden="true">
          <?php
            $display_name = $portal_role === 'admin'
              ? ($_SESSION['admin_username'] ?? 'Admin')
              : ($_SESSION['student_name'] ?? 'Student');
            echo e(strtoupper(substr($display_name, 0, 1)));
          ?>
        </div>
        <div class="sidebar-user-meta">
          <div class="sidebar-user-name"><?php echo e($display_name); ?></div>
          <div class="sidebar-user-id">
            <?php echo $portal_role === 'admin' ? 'Administrator' : e($_SESSION['student_id'] ?? ''); ?>
          </div>
        </div>
      </div>
      <a href="logout.php?role=<?php echo e($portal_role); ?>" class="sidebar-logout">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
        <span>Logout</span>
      </a>
    </div>
  </aside>

  <div class="dashboard-main">
    <header class="topbar">
      <div class="topbar-left">
        <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Open navigation menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        <div class="topbar-breadcrumb">
          <span class="breadcrumb-root"><?php echo $portal_role === 'admin' ? 'Admin Portal' : 'Student Portal'; ?></span>
          <span aria-hidden="true">/</span>
          <span class="breadcrumb-current"><?php echo e($page_title); ?></span>
        </div>
      </div>

      <div class="topbar-right">
        <?php if ($portal_role === 'student'): ?>
          <a href="submit_complaint.php" class="btn btn-primary btn-sm">New Complaint</a>
        <?php else: ?>
          <a href="all_complaints.php" class="btn btn-outline btn-sm">View Queue</a>
        <?php endif; ?>
      </div>
    </header>

    <main class="dashboard-content">
      <?php
      $flash = get_flash();
      if ($flash !== null):
      ?>
        <div class="alert alert-<?php echo e($flash['type']); ?>" role="status" data-auto-dismiss="false">
          <div class="alert-body"><?php echo e($flash['message']); ?></div>
          <button type="button" class="alert-close" aria-label="Dismiss notification">&times;</button>
        </div>
      <?php endif; ?>
