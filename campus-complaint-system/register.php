<?php
require_once __DIR__ . '/config/database.php';

if (!empty($_SESSION['student_id'])) {
    header('Location: student_dashboard.php');
    exit;
}

$page_title  = 'Student Registration';
$layout_mode = 'auth';
$active_page = 'register';

$error_message = '';
$form_data = [
    'name'       => '',
    'student_id' => '',
    'email'      => '',
];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf($_POST['csrf_token'] ?? null)) {
        $error_message = 'Invalid security token. Please refresh the page and try again.';
    } else {
        $name             = trim($_POST['name'] ?? '');
        $student_id       = strtoupper(trim($_POST['student_id'] ?? ''));
        $email            = strtolower(trim($_POST['email'] ?? ''));
        $password         = $_POST['password'] ?? '';
        $confirm_password = $_POST['confirm_password'] ?? '';

        $form_data = [
            'name'       => $name,
            'student_id' => $student_id,
            'email'      => $email,
        ];

        if ($name === '' || $student_id === '' || $email === '' || $password === '' || $confirm_password === '') {
            $error_message = 'All registration fields are required.';
        } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $error_message = 'Please enter a valid university email address.';
        } elseif (strlen($password) < 6) {
            $error_message = 'Password must be at least 6 characters long.';
        } elseif ($password !== $confirm_password) {
            $error_message = 'Password and Confirm Password do not match.';
        } else {
            $pdo = get_db();

            // Check if Student ID or Email already exists
            $check = $pdo->prepare('SELECT student_id, email FROM students WHERE student_id = ? OR email = ? LIMIT 1');
            $check->execute([$student_id, $email]);
            $existing = $check->fetch();

            if ($existing) {
                if (strcasecmp($existing['student_id'], $student_id) === 0) {
                    $error_message = 'A student account with this Student ID is already registered.';
                } else {
                    $error_message = 'An account with this email address is already registered.';
                }
            } else {
                $hashed_password = password_hash($password, PASSWORD_DEFAULT);

                $insert = $pdo->prepare(
                    'INSERT INTO students (student_id, name, email, password) VALUES (?, ?, ?, ?)'
                );
                $insert->execute([$student_id, $name, $email, $hashed_password]);

                set_flash('success', 'Registration successful. You may now sign in with your email and password.');
                header('Location: login.php');
                exit;
            }
        }
    }
}

require_once __DIR__ . '/includes/header.php';
?>

<main class="auth-wrapper">
  <section class="auth-card">
    <div class="auth-header">
      <div class="auth-role-tag">Student Enrollment</div>
      <h1>Create Student Account</h1>
      <p>Register your university credentials to submit and monitor campus complaints.</p>
    </div>

    <?php if ($error_message !== ''): ?>
      <div class="alert alert-error" role="alert">
        <div class="alert-body"><?php echo e($error_message); ?></div>
      </div>
    <?php endif; ?>

    <form action="register.php" method="POST" data-validate="true" novalidate>
      <input type="hidden" name="csrf_token" value="<?php echo e(csrf_token()); ?>">

      <div class="form-group">
        <label for="name" class="form-label">Full Name</label>
        <input
          type="text"
          id="name"
          name="name"
          class="form-control"
          placeholder="e.g., Ayesha Rahman"
          value="<?php echo e($form_data['name']); ?>"
          required
        >
        <div class="form-error">Please enter your full name.</div>
      </div>

      <div class="form-group">
        <label for="student_id" class="form-label">Student ID</label>
        <input
          type="text"
          id="student_id"
          name="student_id"
          class="form-control mono"
          placeholder="e.g., STU-2026-042"
          value="<?php echo e($form_data['student_id']); ?>"
          required
        >
        <div class="form-error">Please enter your official Student ID.</div>
      </div>

      <div class="form-group">
        <label for="email" class="form-label">University Email</label>
        <input
          type="email"
          id="email"
          name="email"
          class="form-control"
          placeholder="student@university.edu"
          value="<?php echo e($form_data['email']); ?>"
          required
        >
        <div class="form-error">Please enter a valid email address.</div>
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label for="password" class="form-label">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            class="form-control"
            placeholder="Min. 6 characters"
            data-min-length="6"
            required
          >
          <div class="form-error">Minimum 6 characters required.</div>
        </div>

        <div class="form-group">
          <label for="confirm_password" class="form-label">Confirm Password</label>
          <input
            type="password"
            id="confirm_password"
            name="confirm_password"
            class="form-control"
            placeholder="Re-enter password"
            required
          >
          <div class="form-error">Passwords must match.</div>
        </div>
      </div>

      <button type="submit" class="btn btn-primary btn-block">Register Account</button>
    </form>

    <div class="auth-footer">
      Already registered? <a href="login.php">Sign in to Student Portal</a>
    </div>
  </section>
</main>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
