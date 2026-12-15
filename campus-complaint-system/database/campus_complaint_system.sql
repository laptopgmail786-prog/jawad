-- ============================================================================
-- Campus Complaint Management System - MySQL Database Schema
-- Compatible with XAMPP (MariaDB / MySQL 8.0+) & phpMyAdmin
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `campus_complaint_system`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `campus_complaint_system`;

-- ----------------------------------------------------------------------------
-- 1. Students Table
-- Stores registered university students. student_id is the university ID
-- entered during registration (e.g., STU-2026-001) and serves as Primary Key.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `students` (
  `student_id` VARCHAR(30) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`student_id`),
  UNIQUE KEY `uq_students_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Complaints Table
-- One student can submit many complaints; each complaint belongs to one student.
-- AUTO_INCREMENT starts at 1001 so generated Complaint IDs begin at #1001.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `complaints` (
  `complaint_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_id` VARCHAR(30) NOT NULL,
  `category` ENUM('Classroom', 'Laboratory', 'Cleanliness', 'IT Facility') NOT NULL,
  `subject` VARCHAR(200) NOT NULL,
  `description` TEXT NOT NULL,
  `status` ENUM('Pending', 'In Progress', 'Resolved') NOT NULL DEFAULT 'Pending',
  `submission_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`complaint_id`),
  KEY `idx_complaints_student_id` (`student_id`),
  KEY `idx_complaints_status` (`status`),
  CONSTRAINT `fk_complaints_student`
    FOREIGN KEY (`student_id`) REFERENCES `students` (`student_id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1001 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Admin Table
-- Stores university administrator accounts with bcrypt-hashed passwords.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin` (
  `admin_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(80) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`admin_id`),
  UNIQUE KEY `uq_admin_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Default Administrator Account (Demo Credentials)
-- Username: admin
-- Password: Admin@123
-- IMPORTANT: Change this password after first setup in a real deployment.
-- ----------------------------------------------------------------------------
INSERT INTO `admin` (`username`, `password`)
VALUES (
  'admin',
  '$2b$12$HQY.k.V/g5jtrRqvLCtXSOdHANd3wbMjdc.AiZ3RIgF1TY.9cLi3m'
)
ON DUPLICATE KEY UPDATE `username` = `username`;
