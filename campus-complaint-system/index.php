<?php
require_once __DIR__ . '/config/database.php';

$page_title  = 'Home';
$layout_mode = 'public';
$active_page = 'home';

// Query real live summary counts from MySQL
$stats = [
    'total'       => 0,
    'pending'     => 0,
    'in_progress' => 0,
    'resolved'    => 0,
];

try {
    $pdo = get_db();
    $stmt = $pdo->query(
        "SELECT
            COUNT(*) AS total,
            COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending,
            COALESCE(SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END), 0) AS in_progress,
            COALESCE(SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END), 0) AS resolved
         FROM complaints"
    );
    $row = $stmt->fetch();
    if ($row) {
        $stats = $row;
    }
} catch (Throwable $e) {
    // Keep zero counts if database tables have not been imported yet
}

require_once __DIR__ . '/includes/header.php';
?>

<section class="hero-section">
  <div class="container hero-grid">
    <div>
      <div class="hero-kicker">University Facilities &amp; Student Support</div>
      <h1 class="hero-title">Campus Complaint Management System</h1>
      <p class="hero-subtitle">
        Report classroom, laboratory, sanitation, or IT infrastructure issues directly to campus administration and follow every resolution step in real time.
      </p>
      <div class="hero-actions">
        <?php if (!empty($_SESSION['student_id'])): ?>
          <a href="submit_complaint.php" class="btn btn-primary">Submit a Complaint</a>
          <a href="student_dashboard.php" class="btn btn-hero-secondary">Open Student Dashboard</a>
        <?php else: ?>
          <a href="login.php" class="btn btn-primary">Student Sign In</a>
          <a href="register.php" class="btn btn-hero-secondary">Create Student Account</a>
        <?php endif; ?>
      </div>
    </div>

    <div class="hero-tracker-card">
      <h2>Quick Complaint Tracker</h2>
      <p>Enter your unique Complaint ID to check live progress without signing in.</p>
      <form action="track_complaint.php" method="GET" class="tracker-inline-form">
        <div class="form-group" style="margin-bottom:0;">
          <label for="quickTrackId" class="form-label">Complaint ID</label>
          <input
            type="text"
            id="quickTrackId"
            name="complaint_id"
            class="form-control mono"
            placeholder="e.g., CMP-1001 or 1001"
            required
          >
        </div>
        <button type="submit" class="btn btn-navy btn-block">Track Complaint Status</button>
      </form>
    </div>
  </div>
</section>

<section class="portal-strip">
  <div class="container">
    <div class="portal-grid">
      <div class="portal-stat-card">
        <div class="portal-stat-label">Total Logged Complaints</div>
        <div class="portal-stat-value tabular"><?php echo (int) $stats['total']; ?></div>
      </div>
      <div class="portal-stat-card">
        <div class="portal-stat-label">Awaiting Review</div>
        <div class="portal-stat-value tabular"><?php echo (int) $stats['pending']; ?></div>
      </div>
      <div class="portal-stat-card">
        <div class="portal-stat-label">Currently In Progress</div>
        <div class="portal-stat-value tabular"><?php echo (int) $stats['in_progress']; ?></div>
      </div>
      <div class="portal-stat-card">
        <div class="portal-stat-label">Resolved Cases</div>
        <div class="portal-stat-value tabular"><?php echo (int) $stats['resolved']; ?></div>
      </div>
    </div>
  </div>
</section>

<section class="section-block">
  <div class="container">
    <div class="section-heading">
      <h2>Supported Campus Categories</h2>
      <p>Every report is routed to the appropriate university operations team for structured follow-up.</p>
    </div>

    <div class="categories-grid">
      <article class="category-card">
        <div class="category-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h20v14H2z"></path><path d="M8 21h8"></path><path d="M12 17v4"></path></svg>
        </div>
        <h3>Classroom</h3>
        <p>Broken seating, lighting outages, projector malfunctions, acoustics, or HVAC comfort issues in lecture halls.</p>
      </article>

      <article class="category-card">
        <div class="category-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6"></path><path d="M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"></path></svg>
        </div>
        <h3>Laboratory</h3>
        <p>Damaged bench equipment, safety gear shortages, fume hood ventilation, or lab workstation faults.</p>
      </article>

      <article class="category-card">
        <div class="category-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </div>
        <h3>Cleanliness</h3>
        <p>Restroom hygiene, corridor maintenance, waste collection delays, or common area sanitation requests.</p>
      </article>

      <article class="category-card">
        <div class="category-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
        </div>
        <h3>IT Facility</h3>
        <p>Campus Wi-Fi dead zones, student portal access issues, smartboard errors, or computer lab network outages.</p>
      </article>
    </div>
  </div>
</section>

<section class="section-block workflow-band">
  <div class="container">
    <div class="section-heading">
      <h2>How Resolution Works</h2>
      <p>A transparent three-stage lifecycle from initial submission to verified completion.</p>
    </div>

    <div class="workflow-grid">
      <div class="workflow-step">
        <div class="workflow-num">01</div>
        <h3>Submit Your Report</h3>
        <p>Sign in with your university student account, pick a category, and receive a unique Complaint ID immediately.</p>
      </div>
      <div class="workflow-step">
        <div class="workflow-num">02</div>
        <h3>Administration Review</h3>
        <p>Campus administrators review incoming tickets and transition verified issues to In Progress while teams respond.</p>
      </div>
      <div class="workflow-step">
        <div class="workflow-num">03</div>
        <h3>Track &amp; Confirm</h3>
        <p>Check live status updates anytime in My Complaints or by entering your Complaint ID in the tracker.</p>
      </div>
    </div>
  </div>
</section>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
