<?php
require_once __DIR__ . '/config/database.php';
require_admin();

$page_title  = 'All Complaints';
$layout_mode = 'dashboard';
$portal_role = 'admin';
$active_page = 'all_complaints';

$pdo = get_db();
$stmt = $pdo->query(
    "SELECT c.complaint_id, c.category, c.subject, c.status, c.submission_date,
            s.student_id, s.name AS student_name
     FROM complaints c
     INNER JOIN students s ON c.student_id = s.student_id
     ORDER BY c.submission_date DESC, c.complaint_id DESC"
);
$complaints = $stmt->fetchAll();

require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/sidebar.php';
?>

<div class="page-intro">
  <div>
    <h1>All Student Complaints</h1>
    <p>Review all complaints submitted across the university and open any ticket to update status.</p>
  </div>
</div>

<section class="panel">
  <div class="panel-header">
    <h2 class="panel-title">Complaint Directory (<?php echo count($complaints); ?>)</h2>
    <div class="toolbar">
      <input
        type="search"
        id="tableSearch"
        class="form-control toolbar-search"
        placeholder="Search ID, student, category, or subject..."
        aria-label="Search all complaints"
      >
      <select id="statusFilter" class="form-control" style="width:auto;" aria-label="Filter by status">
        <option value="all">All Statuses</option>
        <option value="Pending">Pending</option>
        <option value="In Progress">In Progress</option>
        <option value="Resolved">Resolved</option>
      </select>
    </div>
  </div>

  <?php if (count($complaints) === 0): ?>
    <div class="empty-state">
      <h3>No complaints found</h3>
      <p>There are currently no student complaints recorded in the database.</p>
    </div>
  <?php else: ?>
    <div class="table-responsive">
      <table class="data-table" id="complaintsTable">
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
          <?php foreach ($complaints as $row): ?>
            <tr data-status="<?php echo e($row['status']); ?>">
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
                <a href="manage_complaints.php?id=<?php echo (int) $row['complaint_id']; ?>" class="btn btn-primary btn-sm">
                  View &amp; Manage
                </a>
              </td>
            </tr>
          <?php endforeach; ?>
          <tr id="noFilterResults" style="display:none;">
            <td colspan="7" style="text-align:center;padding:32px;color:#64748b;">
              No complaints match your search or selected status.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
