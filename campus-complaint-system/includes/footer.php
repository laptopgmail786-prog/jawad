<?php
/**
 * Shared HTML Document Footer
 */

$layout_mode = $layout_mode ?? 'public';
?>

<?php if ($layout_mode === 'dashboard'): ?>
    </main>
    <footer class="dashboard-footer">
      <span>CampusCare University Complaint Management System</span>
      <span>&copy; <?php echo date('Y'); ?> Student Affairs &amp; Facilities Office</span>
    </footer>
  </div>
</div>
<?php else: ?>
  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">CampusCare University Portal</div>
      <div class="footer-links">
        <a href="index.php">Home</a>
        <a href="track_complaint.php">Track Complaint</a>
        <a href="login.php">Student Login</a>
        <a href="admin_login.php">Admin Portal</a>
      </div>
      <div class="footer-copy">&copy; <?php echo date('Y'); ?> University Campus Operations</div>
    </div>
  </footer>
<?php endif; ?>

<script src="assets/js/script.js"></script>
</body>
</html>
