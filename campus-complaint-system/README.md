# Campus Complaint Management System

A complete, beginner-friendly **Campus Complaint Management System** built with **HTML5, CSS3, Vanilla JavaScript, PHP, and MySQL**, designed to run locally on **XAMPP** and **phpMyAdmin**.

---

## Features Overview

### Student Portal
- **Student Registration (`register.php`)**: Register with Full Name, University Student ID, Email, and securely hashed Password.
- **Student Login (`login.php`)**: Session-authenticated login with form validation.
- **Student Dashboard (`student_dashboard.php`)**: Personalized greeting, live summary cards (Total, Pending, In Progress, Resolved), and recent complaints list.
- **Submit Complaint (`submit_complaint.php`)**: Auto-populated student identity, category selection (`Classroom`, `Laboratory`, `Cleanliness`, `IT Facility`), subject, and description. Generates a unique Complaint ID and defaults status to `Pending`.
- **My Complaints (`my_complaints.php`)**: View all personal complaints in a searchable/filterable table with a clean detail modal.
- **Track Complaint (`track_complaint.php`)**: Enter a unique Complaint ID (e.g., `1001` or `CMP-1001`) to view real-time status, progress steps, category, and submission date.

### Administrator Portal
- **Admin Login (`admin_login.php`)**: Separate login portal for university administrators.
- **Admin Dashboard (`admin_dashboard.php`)**: Campus-wide summary metrics and recent incoming complaints.
- **All Complaints (`all_complaints.php`)**: Searchable and filterable table of all student complaints across the university.
- **Manage Complaints (`manage_complaints.php` & `update_status.php`)**: Inspect full complaint and student details, and update status between `Pending`, `In Progress`, and `Resolved`.

---

## Folder Structure

```text
campus-complaint-system/
├── index.php
├── register.php
├── login.php
├── student_dashboard.php
├── submit_complaint.php
├── my_complaints.php
├── track_complaint.php
├── admin_login.php
├── admin_dashboard.php
├── all_complaints.php
├── manage_complaints.php
├── update_status.php
├── logout.php
├── README.md
├── config/
│   └── database.php
├── includes/
│   ├── header.php
│   ├── sidebar.php
│   └── footer.php
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
└── database/
    └── campus_complaint_system.sql
```

---

## How to Install & Run on XAMPP

### Step 1: Copy Project Folder
1. Download or copy the `campus-complaint-system` folder into your XAMPP `htdocs` directory:
   - **Windows**: `C:\xampp\htdocs\campus-complaint-system\`
   - **macOS**: `/Applications/XAMPP/htdocs/campus-complaint-system/`
   - **Linux**: `/opt/lampp/htdocs/campus-complaint-system/`

### Step 2: Start Apache and MySQL
1. Open the **XAMPP Control Panel**.
2. Click **Start** next to **Apache**.
3. Click **Start** next to **MySQL**.

### Step 3: Import the Database in phpMyAdmin
1. Open your browser and go to `http://localhost/phpmyadmin`.
2. Click **Import** in the top navigation bar (or **SQL** tab).
3. Choose the file: `campus-complaint-system/database/campus_complaint_system.sql`.
4. Click **Go** / **Import** at the bottom.
5. Verify that the `campus_complaint_system` database is created with three tables: `students`, `complaints`, and `admin`.

### Step 4: Verify Database Connection Settings
Open `config/database.php` and confirm the credentials match your XAMPP MySQL setup (by default, XAMPP uses host `localhost`, user `root`, and an empty password `""`):
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'campus_complaint_system');
```

### Step 5: Launch the Application
Open your browser and visit:
```text
http://localhost/campus-complaint-system/
```

---

## Administrator Demo Login Credentials

- **Admin Login URL**: `http://localhost/campus-complaint-system/admin_login.php`
- **Username**: `admin`
- **Password**: `Admin@123`

### Creating Additional Admin Accounts Securely
Never store plaintext passwords in the `admin` table. Always generate a bcrypt hash using PHP's `password_hash()` function before inserting a new administrator:

1. Run this command in your terminal (or XAMPP Shell) to generate a secure hash:
   ```bash
   php -r "echo password_hash('YourStrongPasswordHere', PASSWORD_DEFAULT) . PHP_EOL;"
   ```
2. Copy the generated `$2y$...` hash string and run the following SQL in phpMyAdmin:
   ```sql
   INSERT INTO admin (username, password)
   VALUES ('dean_office', '$2y$10$PASTE_YOUR_GENERATED_HASH_HERE');
   ```
3. You can also update the default `admin` password at any time using `UPDATE admin SET password = '...' WHERE username = 'admin';`.

---

## Security Practices Implemented
- **Prepared Statements (`PDO`)**: All database queries use parameterized prepared statements to prevent SQL injection.
- **Password Hashing**: Student and admin passwords use PHP `password_hash()` (bcrypt) and `password_verify()`.
- **Output Escaping**: All dynamic text rendered in HTML uses `htmlspecialchars(..., ENT_QUOTES, 'UTF-8')` to prevent XSS.
- **Role-Based Access Control**: Student pages verify `$_SESSION['student_id']` and admin pages verify `$_SESSION['admin_id']`; session IDs are regenerated on login.
- **CSRF Protection**: State-changing forms (`POST`) validate a per-session CSRF token.
