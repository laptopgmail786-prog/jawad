<?php
require_once __DIR__ . '/config/database.php';

$is_student = !empty($_SESSION['student_id']);
$page_title  = 'Track Complaint';
$layout_mode = $is_student ? 'dashboard' : 'public';
$portal_role = 'student';
$active_page = 'track';

$search_input  = trim($_GET['complaint_id'] ?? '');
$complaint     = null;
$error_message = '';

if ($search_input !== '') {
    $parsed_id = parse_complaint_id($search_input);

    if ($parsed_id === null) {
        $error_message = 'Please enter a valid Complaint ID (for example: 1001 or CMP-1001).';
    } else {
        $pdo = get_db();
        $stmt = $pdo->prepare(
            "SELECT complaint_id, student_id, category, subject, description, status, submission_date
             FROM complaints
             WHERE complaint_id = ?
             LIMIT 1"
        );
        $stmt->execute([$parsed_id]);
        $complaint = $stmt->fetch();

        if (!$complaint) {
            $error_message = 'No complaint found matching ID "' . $search_input . '". Please check the ID and try again.';
        }
    }
}

require_once __DIR__ . '/includes/header.php';
if ($is_student) {
    require_once __DIR__ . '/includes/sidebar.php';
}
?>

<?php if (!$is_student): ?>
  <main class="container" style="padding-top:40px;padding-bottom:64px;">
<?php endif; ?>

<div class="page-intro">
  <div>
    <h1>Track Complaint Status</h1>
    <p>Enter your unique Complaint ID to check real-time review and resolution progress.</p>
  </div>
</div>

<section class="panel track-card">
  <div class="panel-header">
    <h2 class="panel-title">Complaint Lookup</h2>
  </div>
  <div class="panel-body">
    <form action="track_complaint.php" method="GET" data-validate="true" novalidate>
      <div class="form-group" style="margin-bottom:0;">
        <label for="complaint_id" class="form-label">Unique Complaint ID</label>
        <div class="track-search-row">
          <input
            type="text"
            id="complaint_id"
            name="complaint_id"
            class="form-control mono"
            placeholder="e.g., CMP-1001 or 1001"
            value="<?php echo e($search_input); ?>"
            required
          >
          <button type="submit" class="btn btn-primary">Track Complaint</button>
        </div>
        <div class="form-hint">You can enter either the numeric ID (1001) or formatted ID (CMP-1001).</div>
        <div class="form-error">Please enter a Complaint ID to search.</div>
      </div>
    </form>

    <?php if ($error_message !== ''): ?>
      <div class="alert alert-error" role="alert" style="margin-top:20px;margin-bottom:0;">
        <div class="alert-body"><?php echo e($error_message); ?></div>
      </div>
    <?php endif; ?>

    <?php if ($complaint !== null): ?>
      <?php
        $status = $complaint['status'];
        $step1_class = 'is-complete';
        $step2_class = ($status === 'In Progress' || $status === 'Resolved') ? 'is-complete' : '';
        $step3_class = ($status === 'Resolved') ? 'is-resolved' : '';
      ?>
      <div style="margin-top:28px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div>
            <div class="detail-item-label">Tracking Record</div>
            <h3 class="mono" style="font-size:1.35rem;"><?php echo e(format_complaint_id($complaint['complaint_id'])); ?></h3>
          </div>
          <span class="badge <?php echo e(status_badge_class($status)); ?>">
            <?php echo e($status); ?>
          </span>
        </div>

        <div class="stepper" aria-label="Complaint Progress">
          <div class="step-item <?php echo e($step1_class); ?>">
            <div class="step-title">1. Pending</div>
            <div class="step-desc">Complaint logged and queued for review.</div>
          </div>
          <div class="step-item <?php echo e($step2_class); ?>">
            <div class="step-title">2. In Progress</div>
            <div class="step-desc">Assigned to campus team for action.</div>
          </div>
          <div class="step-item <?php echo e($step3_class); ?>">
            <div class="step-title">3. Resolved</div>
            <div class="step-desc">Issue addressed and closed by admin.</div>
          </div>
        </div>

        <div class="detail-grid">
          <div>
            <div class="detail-item-label">Category</div>
            <div class="detail-item-value"><?php echo e($complaint['category']); ?></div>
          </div>
          <div>
            <div class="detail-item-label">Submission Date</div>
            <div class="detail-item-value tabular"><?php echo e(format_date_time($complaint['submission_date'])); ?></div>
          </div>
          <div style="grid-column:1/-1;">
            <div class="detail-item-label">Subject</div>
            <div class="detail-item-value"><?php echo e($complaint['subject']); ?></div>
          </div>
          <?php if ($is_student && $_SESSION['student_id'] === $complaint['student_id']): ?>
            <div class="detail-description"><?php echo e($complaint['description']); ?></div>
          <?php endif; ?>
        </div>
      </div>
    <?php endif; ?>
  </div>
</section>

<?php if (!$is_student): ?>
  </main>
<?php endif; ?>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
