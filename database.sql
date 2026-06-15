CREATE DATABASE IF NOT EXISTS cv_kuberkah_db;
USE cv_kuberkah_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'customer') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. CV Requests Table
CREATE TABLE IF NOT EXISTS cv_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    nama VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    no_hp VARCHAR(30) NOT NULL,
    alamat TEXT NOT NULL,
    linkedin VARCHAR(255) NULL,
    tentang_saya TEXT NOT NULL,
    pendidikan JSON NOT NULL, -- JSON array of school objects
    organisasi JSON NOT NULL, -- JSON array of org objects
    pengalaman_kerja JSON NOT NULL, -- JSON array of job objects
    sertifikat JSON NOT NULL, -- JSON array of cert strings
    soft_skill TEXT NOT NULL, -- Comma-separated list or JSON
    hard_skill TEXT NOT NULL, -- Comma-separated list or JSON
    foto VARCHAR(255) NULL, -- Path to uploaded image
    status ENUM('pending', 'verified') DEFAULT 'pending',
    package_id INT NOT NULL,
    package_name VARCHAR(100) NOT NULL,
    package_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Packages Table
CREATE TABLE IF NOT EXISTS packages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    features TEXT NOT NULL, -- Newline separated features
    type ENUM('cv', 'surat_lamaran', 'bundle') DEFAULT 'cv',
    is_best_seller TINYINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Testimonials Table
CREATE TABLE IF NOT EXISTS testimonials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(100) NOT NULL, -- e.g. "Fresh Graduate IT", "HR Specialist"
    content TEXT NOT NULL,
    rating INT DEFAULT 5,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Company Profile / Configuration Table
CREATE TABLE IF NOT EXISTS company_profile (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cfg_key VARCHAR(100) NOT NULL UNIQUE,
    cfg_value TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =======================================
-- SEED DATA
-- =======================================

-- Default Users:
-- Admin: username 'admin', password 'admin123'
-- Customer: username 'customer', password 'customer123' (Optional, for easy testing)
INSERT INTO users (name, username, password, role) VALUES
('Admin CV Kuberkah', 'admin', '$2y$10$AeMCnFx8HHxxIJ4nphmir./.cZfak.VWCH2Bqmlb3uWFXTfs3gXeS', 'admin'), -- hash for 'admin123'
('Budi Santoso', 'customer', '$2y$10$kkrMmKMuWwHmoRBu6mhQn.cAaOn/AtKZ/3dDjKX3L6Fddzdsw/QiO', 'customer'); -- hash for 'customer123'

-- Default Packages
INSERT INTO packages (name, price, features, type) VALUES
('Paket CV ATS Basic', 25000.00, 'Format Template ATS Standard\nReview Tata Bahasa Standar\nFormat File PDF/Print Friendly\nProses Cepat 1x24 Jam', 'cv'),
('Paket CV ATS Premium', 45000.00, 'Desain ATS Premium Modern\nReview Tata Bahasa & Keyword ATS\nKonsultasi Kustomisasi Tentang Saya\nFormat File PDF & Link LinkedIn Edit\nRevisi Maksimal 2x', 'cv'),
('Paket Surat Lamaran Kerja', 15000.00, 'Format Formal HRD Standard\nDisesuaikan dengan Bidang Pekerjaan\nBahasa Indonesia / Inggris\nFormat File PDF', 'surat_lamaran'),
('Paket Bundle CV & Surat Lamaran', 55000.00, 'CV ATS Premium Modern\nSurat Lamaran Kerja Kustom\nPrioritas Pengerjaan\nRevisi Maksimal 3x\nGratis E-Book Tips Interview', 'bundle');

-- Default Testimonials
INSERT INTO testimonials (name, role, content, rating) VALUES
('Siti Rahma', 'Fresh Graduate Universitas Indonesia', 'Sangat terbantu! Setelah pakai CV ATS dari CV Kuberkah, saya dapat 3 panggilan interview dalam seminggu. Review tata bahasanya mantap sekali.', 5),
('Rian Hidayat', 'Software Engineer @ TechCorp', 'Templatenya sangat rapi dan ramah scanner ATS. Adminnya juga responsif pas verifikasi pembayaran via WhatsApp. Sangat recommended!', 5),
('Amanda Putri', 'Marketing Associate', 'Paket bundle CV dan Surat Lamaran ngebantu banget buat saya yang bingung cara nulis surat lamaran yang profesional. Langsung gol kerjaan impian.', 4);

-- Default Company Profile Config
INSERT INTO company_profile (cfg_key, cfg_value) VALUES
('company_name', 'CV Kuberkah'),
('whatsapp_admin', '6281234567890'), -- WhatsApp number (use international format without +)
('about_us', 'CV Kuberkah membantu para pencari kerja mendapatkan karir impian mereka melalui penyusunan CV ATS-Friendly dan Surat Lamaran Kerja profesional. Kami memastikan CV Anda terbaca dengan baik oleh sistem rekrutmen modern (ATS) dan menarik perhatian HRD.'),
('company_address', 'Jl. Sukses Selalu No. 99, Jakarta Selatan'),
('company_email', 'support@cvkuberkah.com');

-- 6. CV Templates / Contoh CV Table
CREATE TABLE IF NOT EXISTS cv_templates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    file_path VARCHAR(255) NOT NULL, -- Path to uploaded sample CV file
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
