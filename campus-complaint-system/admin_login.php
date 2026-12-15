<?php
require_once __DIR__ . '/config/database.php';

if (!empty($_SESSION['admin_id'])) {
    header('Location: admin_dashboard.php');
    exit;
}

$page_title  = 'Administrator Login';
$layout_mode = 'auth';
$active_page = 'admin_login';

$error_message  = '';
$username_value = '';
$flash          = get_flash();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf($_POST['csrf_token'] ?? null)) {
        $error_message = 'Invalid security token. Please refresh and try again.';
    } else {
        $username = trim($_POST['username'] ?? '');
        $password = $_POST['password'] ?? '';
        $username_value = $username;

        if ($username === '' || $password === '') {
            $error_message = 'Please enter both administrator username and password.';
        } else {
            $pdo = get_db();
            $stmt = $pdo->prepare('SELECT admin_id, username, password FROM admin WHERE username = ? LIMIT 1');
            $stmt->execute([$username]);
            $admin = $stmt->fetch();

            if ($admin && password_verify($password, $admin['password'])) {
                session_regenerate_id(true);
                unset($_SESSION['student_id'], $_SESSION['student_name'], $_SESSION['student_email']);

                $_SESSION['admin_id']       = $admin['admin_id'];
                $_SESSION['admin_username'] = $admin['username'];

                header('Location: admin_dashboard.php');
                exit;
            } else {
                $error_message = 'Invalid administrator username or password.';
            }
        }
    }
}

require_once __DIR__ . '/includes/header.php';
?>

<main class="auth-wrapper">
  <section class="auth-card">
    <div class="auth-header">
      <div class="auth-role-tag">University Administration</div>
      <h1>Administrator Login</h1>
      <p>Authorized campus staff sign in here to review and resolve student complaints.</p>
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

    <form action="admin_login.php" method="POST" data-validate="true" novalidate>
      <input type="hidden" name="csrf_token" value="<?php echo e(csrf_token()); ?>">

      <div class="form-group">
        <label for="username" class="form-label">Administrator Username</label>
        <input
          type="text"
          id="username"
          name="username"
          class="form-control"
          placeholder="e.g., admin"
          value="<?php echo e($username_value); ?>"
          required
        >
        <div class="form-error">Please enter your username.</div>
      </div>

      <div class="form-group">
        <label for="password" class="form-label">Password</label>
        <input
          type="password"
          id="password"
          name="password"
          class="form-control"
          placeholder="Enter administrator password"
          required
        >
        <div class="form-error">Please enter your password.</div>
      </div>

      <button type="submit" class="btn btn-navy btn-block">Sign In to Admin Console</button>
    </form>

    <div class="auth-footer">
      Looking for the student portal? <a href="login.php">Student Login</a>
    </div>
  </section>
</main>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
