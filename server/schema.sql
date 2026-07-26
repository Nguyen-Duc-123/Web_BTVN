-- Khởi tạo Cơ sở dữ liệu MySQL cho Hệ Thống Nộp Bài Tập Về Nhà - Toán 12
CREATE DATABASE IF NOT EXISTS math_btvn_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE math_btvn_db;

-- 1. Bảng lưu trữ Người dùng & Tài khoản (Admin/Giáo viên & Học sinh)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('ADMIN', 'STUDENT') NOT NULL DEFAULT 'STUDENT',
  student_id VARCHAR(50),
  student_code VARCHAR(10),
  avatar_color VARCHAR(20) DEFAULT '#1a73e8',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Bảng lưu trữ Lớp học (với Mã Lớp 6 chữ số)
CREATE TABLE IF NOT EXISTS classes (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  code VARCHAR(10) UNIQUE NOT NULL,
  teacher_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Bảng liên kết Học sinh thuộc Lớp học
CREATE TABLE IF NOT EXISTS class_students (
  class_id VARCHAR(50) NOT NULL,
  student_id VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (class_id, student_id),
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Bảng Buổi Học & Bài Tập Về Nhà
CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(50) PRIMARY KEY,
  class_id VARCHAR(50) NOT NULL,
  title VARCHAR(150) NOT NULL,
  date VARCHAR(20) NOT NULL,
  assignment_id VARCHAR(50),
  assignment_title VARCHAR(150),
  due_date VARCHAR(50),
  instructions TEXT,
  is_answer_key_published TINYINT(1) DEFAULT 0,
  answer_key_url TEXT,
  attachment_url LONGTEXT,
  attachment_type VARCHAR(20),
  attachment_name VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Bảng Tài Liệu Bài Giảng & Slide Của Buổi Học
CREATE TABLE IF NOT EXISTS materials (
  id VARCHAR(50) PRIMARY KEY,
  session_id VARCHAR(50) NOT NULL,
  title VARCHAR(150) NOT NULL,
  file_url LONGTEXT,
  file_type VARCHAR(20) DEFAULT 'PDF',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Bảng Bài Nộp Của Học Sinh
CREATE TABLE IF NOT EXISTS submissions (
  id VARCHAR(50) PRIMARY KEY,
  assignment_id VARCHAR(50) NOT NULL,
  student_id VARCHAR(50) NOT NULL,
  student_name VARCHAR(100) NOT NULL,
  submitted_at VARCHAR(50) NOT NULL,
  file_type VARCHAR(20) NOT NULL,
  file_url LONGTEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mẫu dữ liệu ban đầu
INSERT IGNORE INTO users (id, username, password, full_name, role, student_id, student_code, avatar_color) VALUES
('usr-admin', 'admin', '123', 'Thầy Nguyễn Đức', 'ADMIN', NULL, NULL, '#1a73e8'),
('usr-st1', 'namnguyen', '123', 'Nguyễn Văn Nam', 'STUDENT', 'st-1', '100231', '#1a73e8'),
('usr-st2', 'hoangtran', '123', 'Trần Thị Hoàng', 'STUDENT', 'st-2', '100232', '#e91e63'),
('usr-st3', 'minhle', '123', 'Lê Văn Minh', 'STUDENT', 'st-3', '100233', '#9c27b0'),
('usr-st4', 'phuongpham', '123', 'Phạm Minh Phương', 'STUDENT', 'st-4', '100234', '#2e7d32'),
('usr-st5', 'anvo', '123', 'Võ Hoàng An', 'STUDENT', 'st-5', '100235', '#ff9800');

INSERT IGNORE INTO classes (id, name, code, teacher_name) VALUES
('class-12a1', 'Lớp Toán 12 A1 - Chuyên Đề Thi THPTQG 2026', '839201', 'Thầy Nguyễn Đức'),
('class-12a2', 'Lớp Toán 12 A2 - Nâng Cao Hình Học OXYZ', '572910', 'Thầy Nguyễn Đức');

INSERT IGNORE INTO class_students (class_id, student_id) VALUES
('class-12a1', 'st-1'),
('class-12a1', 'st-2'),
('class-12a1', 'st-3'),
('class-12a1', 'st-4'),
('class-12a1', 'st-5'),
('class-12a2', 'st-1'),
('class-12a2', 'st-4');
