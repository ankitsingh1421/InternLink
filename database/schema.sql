-- Online Internship Finder System — Database Schema
CREATE DATABASE IF NOT EXISTS internship_finder CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE internship_finder;

-- ─────────────────────────────────────────────
-- 1. USERS
-- ─────────────────────────────────────────────
CREATE TABLE users (
    id               BIGINT          NOT NULL AUTO_INCREMENT,
    email            VARCHAR(100)    NOT NULL UNIQUE,
    password         VARCHAR(255)    NOT NULL,
    full_name        VARCHAR(100)    NOT NULL,
    role             ENUM('STUDENT','COMPANY','ADMIN') NOT NULL DEFAULT 'STUDENT',
    phone            VARCHAR(20),
    profile_picture  VARCHAR(500),
    enabled          TINYINT(1)      NOT NULL DEFAULT 1,
    email_verified   TINYINT(1)      NOT NULL DEFAULT 0,
    created_at       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_users_email  (email),
    INDEX idx_users_role   (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- 2. STUDENT PROFILES
-- ─────────────────────────────────────────────
CREATE TABLE student_profiles (
    id               BIGINT          NOT NULL AUTO_INCREMENT,
    user_id          BIGINT          NOT NULL UNIQUE,
    university       VARCHAR(100),
    degree           VARCHAR(100),
    major            VARCHAR(100),
    graduation_year  INT,
    bio              TEXT,
    resume_url       VARCHAR(500),
    linkedin_url     VARCHAR(300),
    github_url       VARCHAR(300),
    portfolio_url    VARCHAR(300),
    location         VARCHAR(100),
    gpa              DECIMAL(4,2),
    created_at       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_student_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Student skills (one-to-many via element collection)
CREATE TABLE student_skills (
    student_id  BIGINT       NOT NULL,
    skill       VARCHAR(100) NOT NULL,
    INDEX idx_student_skills (student_id),
    CONSTRAINT fk_skill_student FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- 3. COMPANY PROFILES
-- ─────────────────────────────────────────────
CREATE TABLE company_profiles (
    id                    BIGINT          NOT NULL AUTO_INCREMENT,
    user_id               BIGINT          NOT NULL UNIQUE,
    company_name          VARCHAR(150)    NOT NULL,
    description           TEXT,
    industry              VARCHAR(100),
    company_size          VARCHAR(20),
    website_url           VARCHAR(300),
    logo_url              VARCHAR(500),
    address               VARCHAR(200),
    city                  VARCHAR(100),
    country               VARCHAR(100),
    founded_year          INT,
    verification_status   ENUM('PENDING','VERIFIED','REJECTED') NOT NULL DEFAULT 'PENDING',
    created_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_company_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_company_verification (verification_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- 4. INTERNSHIPS
-- ─────────────────────────────────────────────
CREATE TABLE internships (
    id                    BIGINT          NOT NULL AUTO_INCREMENT,
    company_id            BIGINT          NOT NULL,
    title                 VARCHAR(150)    NOT NULL,
    description           TEXT,
    requirements          TEXT,
    responsibilities      TEXT,
    location              VARCHAR(100)    NOT NULL,
    work_mode             ENUM('ONSITE','REMOTE','HYBRID')      NOT NULL DEFAULT 'ONSITE',
    type                  ENUM('FULL_TIME','PART_TIME')         NOT NULL DEFAULT 'FULL_TIME',
    domain                VARCHAR(100),
    stipend_min           DECIMAL(12,2),
    stipend_max           DECIMAL(12,2),
    stipend_currency      VARCHAR(10)     DEFAULT 'INR',
    duration_months       INT,
    start_date            DATE,
    application_deadline  DATE,
    openings              INT,
    status                ENUM('ACTIVE','CLOSED','DRAFT','EXPIRED') NOT NULL DEFAULT 'ACTIVE',
    view_count            INT             NOT NULL DEFAULT 0,
    application_count     INT             NOT NULL DEFAULT 0,
    created_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_internship_company FOREIGN KEY (company_id) REFERENCES company_profiles(id) ON DELETE CASCADE,
    INDEX idx_internship_status   (status),
    INDEX idx_internship_domain   (domain),
    INDEX idx_internship_location (location),
    INDEX idx_internship_company  (company_id),
    FULLTEXT idx_internship_ft    (title, description, domain)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Internship required skills
CREATE TABLE internship_skills (
    internship_id  BIGINT       NOT NULL,
    skill          VARCHAR(100) NOT NULL,
    INDEX idx_internship_skills (internship_id),
    CONSTRAINT fk_skill_internship FOREIGN KEY (internship_id) REFERENCES internships(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- 5. APPLICATIONS
-- ─────────────────────────────────────────────
CREATE TABLE applications (
    id                       BIGINT          NOT NULL AUTO_INCREMENT,
    student_id               BIGINT          NOT NULL,
    internship_id            BIGINT          NOT NULL,
    cover_letter             TEXT,
    resume_url               VARCHAR(500),
    status                   ENUM('APPLIED','UNDER_REVIEW','SHORTLISTED','INTERVIEW_SCHEDULED','OFFERED','REJECTED','WITHDRAWN')
                                             NOT NULL DEFAULT 'APPLIED',
    company_note             TEXT,
    interview_scheduled_at   DATETIME,
    applied_at               DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at               DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_student_internship (student_id, internship_id),
    CONSTRAINT fk_app_student     FOREIGN KEY (student_id)    REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_app_internship  FOREIGN KEY (internship_id) REFERENCES internships(id)      ON DELETE CASCADE,
    INDEX idx_app_student    (student_id),
    INDEX idx_app_internship (internship_id),
    INDEX idx_app_status     (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- 6. NOTIFICATIONS
-- ─────────────────────────────────────────────
CREATE TABLE notifications (
    id          BIGINT          NOT NULL AUTO_INCREMENT,
    user_id     BIGINT          NOT NULL,
    title       VARCHAR(200)    NOT NULL,
    message     TEXT,
    type        ENUM('APPLICATION_RECEIVED','APPLICATION_STATUS_CHANGED','INTERNSHIP_POSTED',
                     'PROFILE_VIEWED','INTERVIEW_SCHEDULED','OFFER_RECEIVED','SYSTEM') NOT NULL,
    is_read     TINYINT(1)      NOT NULL DEFAULT 0,
    action_url  VARCHAR(300),
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notif_user   (user_id),
    INDEX idx_notif_unread (user_id, is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────────
-- 7. SEED: ADMIN USER
-- ─────────────────────────────────────────────
-- password: Admin@1234  (BCrypt hash)
INSERT INTO users (email, password, full_name, role, enabled, email_verified)
VALUES ('admin@internshipfinder.com',
        '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RgSuQR9/i',
        'Platform Admin', 'ADMIN', 1, 1);
