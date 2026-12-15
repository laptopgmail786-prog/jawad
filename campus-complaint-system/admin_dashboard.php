<?php
require_once __DIR__ . '/config/database.php';
require_admin();

$page_title  = 'Admin Dashboard';
$layout_mode = 'dashboard';
$portal_role = 'admin';
$active_page = 'dashboard';

$pdo = get_db();

$summaryStmt = $pdo->query(
    "SELECT
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending,
        COALESCE(SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END), 0) AS in_progress,
        COALESCE(SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END), 0) AS resolved
     FROM complaints"
);
$summary = $summaryStmt->fetch() ?: ['total' => 0, 'pending' => 0, 'in_progress' => 0, 'resolved' => 0];

$recentStmt = $pdo->query(
    "SELECT c.complaint_id, c.category, c.subject, c.status, c.submission_date, s.name AS student_name
     FROM complaints c
     INNER JOIN students s ON c.student_id = s.student_id
     ORDER BY c.submission_date DESC, c.complaint_id DESC
     LIMIT 6"
);
$recent_complaints = $recentStmt->fetchAll();

require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/sidebar.php';
?>

<div class="page-intro">
  <div>
    <h1>Administrator Dashboard</h1>
    <p>Signed in as <strong><?php echo e($_SESSION['admin_username']); ?></strong> · Campus-wide complaint summary and queue.</p>
  </div>
  <a href="all_complaints.php" class="btn btn-navy">Open All Complaints</a>
</div>

<section class="stats-grid" aria-label="Campus Complaint Summary">
  <article class="stat-card">
    <div class="stat-card-top">
      <span class="stat-label">Total Complaints</span>
      <span class="stat-icon stat-icon-navy" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
      </span>
    </div>
    <div class="stat-value tabular"><?php echo (int) $summary['total']; ?></div>
  </article>

  <article class="stat-card">
    <div class="stat-card-top">
      <span class="stat-label">Pending</span>
      <span class="stat-icon stat-icon-pending" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
      </span>
    </div>
    <div class="stat-value tabular"><?php echo (int) $summary['pending']; ?></div>
  </article>

  <article class="stat-card">
    <div class="stat-card-top">
      <span class="stat-label">In Progress</span>
      <span class="stat-icon stat-icon-progress" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>
      </span>
    </div>
    <div class="stat-value tabular"><?php echo (int) $summary['in_progress']; ?></div>
  </article>

  <article class="stat-card">
    <div class="stat-card-top">
      <span class="stat-label">Resolved</span>
      <span class="stat-icon stat-icon-resolved" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
      </span>
    </div>
    <div class="stat-value tabular"><?php echo (int) $summary['resolved']; ?></div>
  </article>
</section>

<section class="panel">
  <div class="panel-header">
    <h2 class="panel-title">Latest Incoming Complaints</h2>
    <a href="manage_complaints.php" class="btn btn-outline btn-sm">Manage Queue</a>
  </div>

  <?php if (count($recent_complaints) === 0): ?>
    <div class="empty-state">
      <h3>No student complaints logged yet</h3>
      <p>Complaints submitted by registered students will appear here for review.</p>
    </div>
  <?php else: ?>
    <div class="table-responsive">
      <table class="data-table">
        <thead>
          <tr>
            <th>Complaint ID</th>
            <th>Student Name</th>
            <th>Category</th>
            <th>Subject</th>
            <th>Submission Date</th>
            <th>Current Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($recent_complaints as $row): ?>
            <tr>
              <td class="mono"><?php echo e(format_complaint_id($row['complaint_id'])); ?></td>
              <td><?php echo e($row['student_name']); ?></td>
              <td><?php echo e($row['category']); ?></td>
              <td class="subject-cell"><?php echo e($row['subject']); ?></td>
              <td class="tabular"><?php echo e(format_date_time($row['submission_date'])); ?></td>
              <td>
                <span class="badge <?php echo e(status_badge_class($row['status'])); ?>">
                  <?php echo e($row['status']); ?>
                </span>
              </td>
              <td>
                <a href="manage_complaints.php?id=<?php echo (int) $row['complaint_id']; ?>" class="btn btn-outline btn-sm">
                  Manage
                </a>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
