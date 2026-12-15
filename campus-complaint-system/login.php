<?php
require_once __DIR__ . '/config/database.php';

if (!empty($_SESSION['student_id'])) {
    header('Location: student_dashboard.php');
    exit;
}

$page_title  = 'Student Login';
$layout_mode = 'auth';
$active_page = 'login';

$error_message = '';
$email_value   = '';
$flash         = get_flash();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf($_POST['csrf_token'] ?? null)) {
        $error_message = 'Invalid security token. Please refresh and try again.';
    } else {
        $email    = strtolower(trim($_POST['email'] ?? ''));
        $password = $_POST['password'] ?? '';
        $email_value = $email;

        if ($email === '' || $password === '') {
            $error_message = 'Please enter both your email address and password.';
        } else {
            $pdo = get_db();
            $stmt = $pdo->prepare('SELECT student_id, name, email, password FROM students WHERE email = ? LIMIT 1');
            $stmt->execute([$email]);
            $student = $stmt->fetch();

            if ($student && password_verify($password, $student['password'])) {
                session_regenerate_id(true);
                unset($_SESSION['admin_id'], $_SESSION['admin_username']);

                $_SESSION['student_id']    = $student['student_id'];
                $_SESSION['student_name']  = $student['name'];
                $_SESSION['student_email'] = $student['email'];

                header('Location: student_dashboard.php');
                exit;
            } else {
                $error_message = 'Invalid email address or password.';
            }
        }
    }
}

require_once __DIR__ . '/includes/header.php';
?>

<main class="auth-wrapper">
  <section class="auth-card">
    <div class="auth-header">
      <div class="auth-role-tag">Student Access</div>
      <h1>Student Portal Login</h1>
      <p>Sign in with your university email to submit or monitor complaints.</p>
    </div>

    <?php if ($flash !== null): ?>
      <div class="alert alert-<?php echo e($flash['type']); ?>" role="status">
        <div class="alert-body"><?php echo e($flash['message']); ?></div>
      </div>
    <?php endif; ?>

    <?php if ($error_message !== ''): ?>
      <div class="alert alert-error" role="alert">
        <div class="alert-body"><?php echo e($error_message); ?></div>
      </div>
    <?php endif; ?>

    <form action="login.php" method="POST" data-validate="true" novalidate>
      <input type="hidden" name="csrf_token" value="<?php echo e(csrf_token()); ?>">

      <div class="form-group">
        <label for="email" class="form-label">Email Address</label>
        <input
          type="email"
          id="email"
          name="email"
          class="form-control"
          placeholder="student@university.edu"
          value="<?php echo e($email_value); ?>"
          required
        >
        <div class="form-error">Please enter a valid email address.</div>
      </div>

      <div class="form-group">
        <label for="password" class="form-label">Password</label>
        <input
          type="password"
          id="password"
          name="password"
          class="form-control"
          placeholder="Enter your password"
          required
        >
        <div class="form-error">Please enter your password.</div>
      </div>

      <button type="submit" class="btn btn-primary btn-block">Sign In</button>
    </form>

    <div class="auth-footer">
      New to CampusCare? <a href="register.php">Create a Student Account</a>
      <br>
      <span style="display:inline-block;margin-top:8px;">
        Staff member? <a href="admin_login.php">Administrator Login</a>
      </span>
    </div>
  </section>
</main>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
