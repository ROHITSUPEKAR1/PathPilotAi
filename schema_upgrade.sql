-- PathPilotAi — Adaptive Mentor System Schema
-- Run this AFTER the original schema.sql

USE career_ai;

-- ====================================================
-- 1. Upgrade users table with onboarding & career data
-- ====================================================
ALTER TABLE users 
  ADD COLUMN onboarding_complete BOOLEAN DEFAULT FALSE,
  ADD COLUMN selected_career VARCHAR(255) DEFAULT NULL,
  ADD COLUMN learning_duration VARCHAR(100) DEFAULT NULL,
  ADD COLUMN academic_year ENUM('FY','SY','TY') DEFAULT NULL;

-- ====================================================
-- 2. Upgrade student_profiles with detailed fields
-- ====================================================
ALTER TABLE student_profiles
  ADD COLUMN marks_fy DECIMAL(5,2) DEFAULT NULL,
  ADD COLUMN marks_sy DECIMAL(5,2) DEFAULT NULL,
  ADD COLUMN marks_ty DECIMAL(5,2) DEFAULT NULL,
  ADD COLUMN degree VARCHAR(255) DEFAULT NULL,
  ADD COLUMN strong_subjects TEXT DEFAULT NULL,
  ADD COLUMN weak_subjects TEXT DEFAULT NULL,
  ADD COLUMN career_interests TEXT DEFAULT NULL,
  ADD COLUMN weekly_study_hours INT DEFAULT 0;

-- ====================================================
-- 3. Adaptive roadmap table (Month → Week → Day)
-- ====================================================
CREATE TABLE IF NOT EXISTS adaptive_roadmaps (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    career VARCHAR(255) NOT NULL,
    duration VARCHAR(100) NOT NULL,
    academic_year ENUM('FY','SY','TY') NOT NULL,
    month_number INT NOT NULL,
    week_number INT NOT NULL,
    day_tasks JSON NOT NULL,
    concepts TEXT,
    practice_tasks TEXT,
    mini_project TEXT,
    portfolio_milestone TEXT,
    difficulty ENUM('foundation','intermediate','advanced','revision') DEFAULT 'foundation',
    is_revision_week BOOLEAN DEFAULT FALSE,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ====================================================
-- 4. Weekly test results with adaptive scoring
-- ====================================================
CREATE TABLE IF NOT EXISTS weekly_test_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    week_number INT NOT NULL,
    month_number INT NOT NULL,
    score INT NOT NULL,
    total_questions INT DEFAULT 5,
    difficulty ENUM('easy','medium','hard') DEFAULT 'medium',
    next_week_action ENUM('advance','revise','maintain') DEFAULT 'maintain',
    taken_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ====================================================
-- 5. Consistency tracking log
-- ====================================================
CREATE TABLE IF NOT EXISTS consistency_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    log_date DATE NOT NULL,
    logged_in BOOLEAN DEFAULT FALSE,
    tasks_completed INT DEFAULT 0,
    study_hours DECIMAL(4,2) DEFAULT 0.00,
    test_taken BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_date (user_id, log_date)
);

-- ====================================================
-- 6. Career predictions cache
-- ====================================================
CREATE TABLE IF NOT EXISTS career_predictions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    predictions JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
