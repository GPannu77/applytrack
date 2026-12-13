-- Create the ApplyTrack database with Unicode support, then select it.
CREATE DATABASE IF NOT EXISTS applytrack
  CHARACTER SET utf8mb4;
USE applytrack;

-- Store each job application and its follow-up details.
CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_name VARCHAR(150) NOT NULL,
  job_title VARCHAR(150) NOT NULL,
  location VARCHAR(150) NULL,
  job_url VARCHAR(2048) NULL,
  application_date DATE NOT NULL,
  status ENUM('Applied', 'Interview', 'Offer', 'Rejected') NOT NULL DEFAULT 'Applied',
  notes TEXT NULL,
  follow_up_date DATE NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_applications_status (status),
  INDEX idx_applications_application_date (application_date)
);
