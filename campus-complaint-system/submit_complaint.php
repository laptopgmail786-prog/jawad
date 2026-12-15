<?php
require_once __DIR__ . '/config/database.php';
require_student();

$page_title  = 'Submit Complaint';
$layout_mode = 'dashboard';
$portal_role = 'student';
$active_page = 'submit';

$student_id   = $_SESSION['student_id'];
$student_name = $_SESSION['student_name'];

$allowed_categories = ['Classroom', 'Laboratory', 'Cleanliness', 'IT Facility'];
$error_message      = '';
$success_id         = null;

$form_data = [
    'category'    => '',
    'subject'     => '',
    'description' => '',
];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf($_POST['csrf_token'] ?? null)) {
        $error_message = 'Invalid security token. Please refresh and submit again.';
    } else {
        $category    = trim($_POST['category'] ?? '');
        $subject     = trim($_POST['subject'] ?? '');
        $description = trim($_POST['description'] ?? '');

        $form_data = [
            'category'    => $category,
            'subject'     => $subject,
            'description' => $description,
        ];

        if (!in_array($category, $allowed_categories, true)) {
            $error_message = 'Please select a valid complaint category.';
        } elseif ($subject === '' || strlen($subject) > 200) {
            $error_message = 'Please provide a clear complaint subject (maximum 200 characters).';
        } elseif ($description === '' || strlen($description) < 10) {
            $error_message = 'Please provide a detailed description (at least 10 characters).';
        } else {
            $pdo = get_db();
            $stmt = $pdo->prepare(
                "INSERT INTO complaints (student_id, category, subject, description, status)
                 VALUES (?, ?, ?, ?, 'Pending')"
            );
            $stmt->execute([$student_id, $category, $subject, $description]);

            $new_id     = (int) $pdo->lastInsertId();
            $success_id = format_complaint_id($new_id);

            // Reset form values after successful submission
            $form_data = [
                'category'    => '',
                'subject'     => '',
                'description' => '',
            ];
        }
    }
}

require_once __DIR__ . '/includes/header.php';
require_once __DIR__ . '/includes/sidebar.php';
?>

<div class="page-intro">
  <div>
    <h1>Submit a Campus Complaint</h1>
    <p>Report a facility or service issue. Your complaint will be logged immediately with status Pending.</p>
  </div>
</div>

<?php if ($success_id !== null): ?>
  <div class="alert alert-success" role="status">
    <div class="alert-body">
      <strong>Complaint submitted successfully.</strong>
      Your unique Complaint ID is <span class="mono" style="font-weight:700;"><?php echo e($success_id); ?></span>.
      Initial status: <strong>Pending</strong>.
      <div style="margin-top:8px;">
        <a href="track_complaint.php?complaint_id=<?php echo e(urlencode($success_id)); ?>" style="font-weight:600;text-decoration:underline;">Track this complaint</a>
        &middot;
        <a href="my_complaints.php" style="font-weight:600;text-decoration:underline;">View My Complaints</a>
      </div>
    </div>
    <button type="button" class="alert-close" aria-label="Dismiss">&times;</button>
  </div>
<?php endif; ?>

<?php if ($error_message !== ''): ?>
  <div class="alert alert-error" role="alert">
    <div class="alert-body"><?php echo e($error_message); ?></div>
  </div>
<?php endif; ?>

<section class="panel" style="max-width:780px;">
  <div class="panel-header">
    <h2 class="panel-title">Complaint Details Form</h2>
  </div>
  <div class="panel-body">
    <form action="submit_complaint.php" method="POST" data-validate="true" novalidate>
      <input type="hidden" name="csrf_token" value="<?php echo e(csrf_token()); ?>">

      <div class="form-row-2">
        <div class="form-group">
          <label for="student_name" class="form-label">Student Name</label>
          <input
            type="text"
            id="student_name"
            class="form-control"
            value="<?php echo e($student_name); ?>"
            readonly
          >
        </div>

        <div class="form-group">
          <label for="student_id" class="form-label">Student ID</label>
          <input
            type="text"
            id="student_id"
            class="form-control mono"
            value="<?php echo e($student_id); ?>"
            readonly
          >
        </div>
      </div>

      <div class="form-group">
        <label for="category" class="form-label">Complaint Category</label>
        <select id="category" name="category" class="form-control" required>
          <option value="">-- Select Category --</option>
          <?php foreach ($allowed_categories as $cat): ?>
            <option value="<?php echo e($cat); ?>" <?php echo $form_data['category'] === $cat ? 'selected' : ''; ?>>
              <?php echo e($cat); ?>
            </option>
          <?php endforeach; ?>
        </select>
        <div class="form-error">Please select a complaint category.</div>
      </div>

      <div class="form-group">
        <label for="subject" class="form-label">Complaint Subject</label>
        <input
          type="text"
          id="subject"
          name="subject"
          class="form-control"
          maxlength="200"
          placeholder="e.g., Projector not powering on in Lecture Hall B-204"
          value="<?php echo e($form_data['subject']); ?>"
          required
        >
        <div class="form-error">Please enter a concise subject for your complaint.</div>
      </div>

      <div class="form-group">
        <label for="description" class="form-label">Complaint Description</label>
        <textarea
          id="description"
          name="description"
          class="form-control"
          placeholder="Include building name, room number, and specific details so campus staff can resolve the issue quickly..."
          required
        ><?php echo e($form_data['description']); ?></textarea>
        <div class="form-hint">Minimum 10 characters. Include exact location details when applicable.</div>
        <div class="form-error">Please provide a complaint description.</div>
      </div>

      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <button type="submit" class="btn btn-primary">Submit Complaint</button>
        <a href="student_dashboard.php" class="btn btn-outline">Cancel</a>
      </div>
    </form>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
