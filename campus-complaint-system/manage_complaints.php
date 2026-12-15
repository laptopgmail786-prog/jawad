<?php
require_once __DIR__ . '/config/database.php';
require_admin();

$page_title  = 'Manage Complaints';
$layout_mode = 'dashboard';
$portal_role = 'admin';
$active_page = 'manage';

$pdo = get_db();
$selected_id = isset($_GET['id']) && ctype_digit((string) $_GET['id']) ? (int) $_GET['id'] : null;
$selected_complaint = null;

if ($selected_id !== null) {
    $stmt = $pdo->prepare(
        "SELECT c.complaint_id, c.category, c.subject, c.description, c.status, c.submission_date,
                s.student_id, s.name AS student_name, s.email AS student_email
         FROM complaints c
         INNER JOIN students s ON c.student_id = s.student_id
         WHERE c.complaint_id = ?
         LIMIT 1"
    );
    $stmt->execute([$selected_id]);
    $selected_complaint = $stmt->fetch();
}

// Fetch list for quick switching or when no ID is selected
$listStmt = $pdo->query(
    "SELECT c.complaint_id, c.category, c.subject, c.status, c.submission_date, s.name AS student_name
     FROM complaints c
     INNER JOIN students s ON c.student_id = s.student_id
     ORDER BY FIELD(c.status, 'Pending', 'In Progress', 'Resolved'), c.submission_date DESC"
);
$all_rows = $listStmt->fetchAll();

$allowed_statuses = ['Pending', 'In Progress', 'Resolved'];

require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/sidebar.php';
?>

<div class="page-intro">
  <div>
    <h1>Manage Complaint Status</h1>
    <p>Inspect complete complaint details and update resolution status for students.</p>
  </div>
  <a href="all_complaints.php" class="btn btn-outline">Back to All Complaints</a>
</div>

<?php if ($selected_id !== null && !$selected_complaint): ?>
  <div class="alert alert-error" role="alert">
    <div class="alert-body">Complaint ID #<?php echo (int) $selected_id; ?> was not found.</div>
  </div>
<?php endif; ?>

<?php if ($selected_complaint): ?>
  <section class="panel" style="margin-bottom:28px;">
    <div class="panel-header">
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
        <h2 class="panel-title mono"><?php echo e(format_complaint_id($selected_complaint['complaint_id'])); ?></h2>
        <span class="badge <?php echo e(status_badge_class($selected_complaint['status'])); ?>">
          <?php echo e($selected_complaint['status']); ?>
        </span>
      </div>
      <span class="tabular" style="font-size:0.875rem;color:#64748b;">
        Submitted <?php echo e(format_date_time($selected_complaint['submission_date'])); ?>
      </span>
    </div>

    <div class="panel-body">
      <div class="detail-grid" style="border-top:none;padding-top:0;margin-bottom:24px;">
        <div>
          <div class="detail-item-label">Student Name</div>
          <div class="detail-item-value"><?php echo e($selected_complaint['student_name']); ?></div>
        </div>
        <div>
          <div class="detail-item-label">Student ID &amp; Email</div>
          <div class="detail-item-value">
            <span class="mono"><?php echo e($selected_complaint['student_id']); ?></span>
            &middot; <?php echo e($selected_complaint['student_email']); ?>
          </div>
        </div>
        <div>
          <div class="detail-item-label">Category</div>
          <div class="detail-item-value"><?php echo e($selected_complaint['category']); ?></div>
        </div>
        <div>
          <div class="detail-item-label">Subject</div>
          <div class="detail-item-value"><?php echo e($selected_complaint['subject']); ?></div>
        </div>
        <div class="detail-description"><?php echo e($selected_complaint['description']); ?></div>
      </div>

      <form action="update_status.php" method="POST" style="padding-top:20px;border-top:1px solid #e2e8f0;max-width:460px;">
        <input type="hidden" name="csrf_token" value="<?php echo e(csrf_token()); ?>">
        <input type="hidden" name="complaint_id" value="<?php echo (int) $selected_complaint['complaint_id']; ?>">

        <div class="form-group">
          <label for="status" class="form-label">Update Complaint Status</label>
          <select id="status" name="status" class="form-control" required>
            <?php foreach ($allowed_statuses as $status_option): ?>
              <option value="<?php echo e($status_option); ?>" <?php echo $selected_complaint['status'] === $status_option ? 'selected' : ''; ?>>
                <?php echo e($status_option); ?>
              </option>
            <?php endforeach; ?>
          </select>
        </div>

        <button type="submit" class="btn btn-primary">Save Updated Status</button>
      </form>
    </div>
  </section>
<?php endif; ?>

<section class="panel">
  <div class="panel-header">
    <h2 class="panel-title">Select a Complaint to Manage</h2>
  </div>

  <?php if (count($all_rows) === 0): ?>
    <div class="empty-state">
      <h3>No complaints available</h3>
      <p>Submitted student complaints will appear here when ready for review.</p>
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
            <th>Current Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($all_rows as $row): ?>
            <tr>
              <td class="mono"><?php echo e(format_complaint_id($row['complaint_id'])); ?></td>
              <td><?php echo e($row['student_name']); ?></td>
              <td><?php echo e($row['category']); ?></td>
              <td class="subject-cell"><?php echo e($row['subject']); ?></td>
              <td>
                <span class="badge <?php echo e(status_badge_class($row['status'])); ?>">
                  <?php echo e($row['status']); ?>
                </span>
              </td>
              <td>
                <a href="manage_complaints.php?id=<?php echo (int) $row['complaint_id']; ?>" class="btn btn-outline btn-sm">
                  <?php echo ($selected_id === (int) $row['complaint_id']) ? 'Selected' : 'Inspect &amp; Update'; ?>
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
