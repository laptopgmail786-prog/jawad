<?php
require_once __DIR__ . '/config/database.php';
require_student();

$page_title  = 'My Complaints';
$layout_mode = 'dashboard';
$portal_role = 'student';
$active_page = 'my_complaints';

$student_id = $_SESSION['student_id'];
$pdo        = get_db();

$stmt = $pdo->prepare(
    "SELECT complaint_id, category, subject, description, status, submission_date
     FROM complaints
     WHERE student_id = ?
     ORDER BY submission_date DESC, complaint_id DESC"
);
$stmt->execute([$student_id]);
$complaints = $stmt->fetchAll();

require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/sidebar.php';
?>

<div class="page-intro">
  <div>
    <h1>My Complaints</h1>
    <p>Complete history of complaints submitted under your Student ID (<span class="mono"><?php echo e($student_id); ?></span>).</p>
  </div>
  <a href="submit_complaint.php" class="btn btn-primary">Submit New Complaint</a>
</div>

<section class="panel">
  <div class="panel-header">
    <h2 class="panel-title">Submitted Records (<?php echo count($complaints); ?>)</h2>
    <div class="toolbar">
      <input
        type="search"
        id="tableSearch"
        class="form-control toolbar-search"
        placeholder="Search by ID, category, or subject..."
        aria-label="Search my complaints"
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
      <h3>You have not submitted any complaints</h3>
      <p>Once you submit a complaint, it will appear here with real-time status updates.</p>
      <a href="submit_complaint.php" class="btn btn-primary btn-sm">Submit a Complaint</a>
    </div>
  <?php else: ?>
    <div class="table-responsive">
      <table class="data-table" id="complaintsTable">
        <thead>
          <tr>
            <th>Complaint ID</th>
            <th>Category</th>
            <th>Subject</th>
            <th>Submission Date</th>
            <th>Status</th>
            <th>View Details</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($complaints as $row): ?>
            <?php $formatted_id = format_complaint_id($row['complaint_id']); ?>
            <tr data-status="<?php echo e($row['status']); ?>">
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
          <tr id="noFilterResults" style="display:none;">
            <td colspan="6" style="text-align:center;padding:32px;color:#64748b;">
              No complaints match your current search or status filter.
            </td>
          </tr>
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
