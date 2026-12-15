<?php
require_once __DIR__ . '/config/database.php';
require_student();

$page_title  = 'Dashboard';
$layout_mode = 'dashboard';
$portal_role = 'student';
$active_page = 'dashboard';

$student_id   = $_SESSION['student_id'];
$student_name = $_SESSION['student_name'];

$pdo = get_db();

// Fetch complaint summary metrics for the logged-in student
$summaryStmt = $pdo->prepare(
    "SELECT
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending,
        COALESCE(SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END), 0) AS in_progress,
        COALESCE(SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END), 0) AS resolved
     FROM complaints
     WHERE student_id = ?"
);
$summaryStmt->execute([$student_id]);
$summary = $summaryStmt->fetch() ?: ['total' => 0, 'pending' => 0, 'in_progress' => 0, 'resolved' => 0];

// Fetch recent 5 complaints
$recentStmt = $pdo->prepare(
    "SELECT complaint_id, category, subject, description, status, submission_date
     FROM complaints
     WHERE student_id = ?
     ORDER BY submission_date DESC, complaint_id DESC
     LIMIT 5"
);
$recentStmt->execute([$student_id]);
$recent_complaints = $recentStmt->fetchAll();

require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/sidebar.php';
?>

<div class="page-intro">
  <div>
    <h1>Welcome back, <?php echo e($student_name); ?></h1>
    <p>Student ID: <span class="mono"><?php echo e($student_id); ?></span> · Overview of your submitted campus complaints.</p>
  </div>
  <a href="submit_complaint.php" class="btn btn-primary">Submit New Complaint</a>
</div>

<section class="stats-grid" aria-label="Complaint Summary">
  <article class="stat-card">
    <div class="stat-card-top">
      <span class="stat-label">Total Submitted</span>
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
    <h2 class="panel-title">Recent Complaints</h2>
    <a href="my_complaints.php" class="btn btn-outline btn-sm">View All Complaints</a>
  </div>

  <?php if (count($recent_complaints) === 0): ?>
    <div class="empty-state">
      <h3>No complaints submitted yet</h3>
      <p>Report a classroom, laboratory, cleanliness, or IT facility issue to get started.</p>
      <a href="submit_complaint.php" class="btn btn-primary btn-sm">Submit First Complaint</a>
    </div>
  <?php else: ?>
    <div class="table-responsive">
      <table class="data-table">
        <thead>
          <tr>
            <th>Complaint ID</th>
            <th>Category</th>
            <th>Subject</th>
            <th>Submission Date</th>
            <th>Status</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($recent_complaints as $row): ?>
            <?php $formatted_id = format_complaint_id($row['complaint_id']); ?>
            <tr>
              <td class="mono"><?php echo e($formatted_id); ?></td>
              <td><?php echo e($row['category']); ?></td>
              <td class="subject-cell"><?php echo e($row['subject']); ?></td>
              <td class="tabular"><?php echo e(format_date_time($row['submission_date'])); ?></td>
              <td>
                <span class="badge <?php echo e(status_badge_class($row['status'])); ?>">
                  <?php echo e($row['status']); ?>
                </span>
              </td>
              <td>
                <button
                  type="button"
                  class="btn btn-outline btn-sm view-details-btn"
                  data-id="<?php echo e($formatted_id); ?>"
                  data-category="<?php echo e($row['category']); ?>"
                  data-subject="<?php echo e($row['subject']); ?>"
                  data-description="<?php echo e($row['description']); ?>"
                  data-status="<?php echo e($row['status']); ?>"
                  data-date="<?php echo e(format_date_time($row['submission_date'])); ?>"
                >
                  View Details
                </button>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</section>

<!-- Complaint Details Modal -->
<div class="modal-backdrop" id="complaintModal" role="dialog" aria-modal="true" aria-labelledby="modalSubject">
  <div class="modal-dialog">
    <div class="modal-header">
      <h3 class="panel-title">Complaint Details</h3>
      <button type="button" class="modal-close" id="modalCloseBtn" aria-label="Close modal">&times;</button>
    </div>
    <div class="modal-body">
      <div class="detail-grid" style="border-top:none;padding-top:0;">
        <div>
          <div class="detail-item-label">Complaint ID</div>
          <div class="detail-item-value mono" id="modalComplaintId"></div>
        </div>
        <div>
          <div class="detail-item-label">Current Status</div>
          <div><span class="badge" id="modalStatus"></span></div>
        </div>
        <div>
          <div class="detail-item-label">Category</div>
          <div class="detail-item-value" id="modalCategory"></div>
        </div>
        <div>
          <div class="detail-item-label">Submitted On</div>
          <div class="detail-item-value tabular" id="modalDate"></div>
        </div>
        <div style="grid-column:1/-1;">
          <div class="detail-item-label">Subject</div>
          <div class="detail-item-value" id="modalSubject"></div>
        </div>
        <div class="detail-description" id="modalDescription"></div>
      </div>
    </div>
  </div>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
