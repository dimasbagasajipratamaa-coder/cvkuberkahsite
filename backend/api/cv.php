<?php
// backend/api/cv.php
session_start();
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

include_once '../config/database.php';

// Verify User Session
if (!isset($_SESSION['user_id'])) {
    echo json_encode(array("status" => "error", "message" => "Akses ditolak. Silakan login terlebih dahulu."));
    exit();
}

$user_id = $_SESSION['user_id'];
$role = $_SESSION['role'];
$method = $_SERVER['REQUEST_METHOD'];

// Handle GET requests
if ($method === 'GET') {
    if (isset($_GET['id'])) {
        // Get specific CV request details
        $id = intval($_GET['id']);
        
        $query = "SELECT r.*, p.name as package_name, p.price as package_price 
                  FROM cv_requests r 
                  LEFT JOIN packages p ON r.package_id = p.id 
                  WHERE r.id = :id LIMIT 1";
                  
        $stmt = $conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        
        if ($stmt->rowCount() > 0) {
            $row = $stmt->fetch();
            
            // Check authorization: must be owner or admin
            if ($row['user_id'] != $user_id && $role !== 'admin') {
                echo json_encode(array("status" => "error", "message" => "Anda tidak memiliki akses ke data ini."));
                exit();
            }
            
            // Decode JSON fields before outputting
            $row['pendidikan'] = json_decode($row['pendidikan']);
            $row['organisasi'] = json_decode($row['organisasi']);
            $row['pengalaman_kerja'] = json_decode($row['pengalaman_kerja']);
            $row['sertifikat'] = json_decode($row['sertifikat']);
            
            echo json_encode(array("status" => "success", "data" => $row));
        } else {
            echo json_encode(array("status" => "error", "message" => "CV tidak ditemukan."));
        }
    } else {
        // List CV requests for the current customer
        $query = "SELECT r.id, r.nama, r.email, r.status, r.package_name, r.package_price, r.created_at 
                  FROM cv_requests r 
                  WHERE r.user_id = :user_id 
                  ORDER BY r.created_at DESC";
                  
        $stmt = $conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        
        $requests = $stmt->fetchAll();
        echo json_encode(array("status" => "success", "data" => $requests));
    }
} 

// Handle POST requests (Create CV Request)
elseif ($method === 'POST') {
    // Read from multipart/form-data
    $nama = isset($_POST['nama']) ? trim($_POST['nama']) : '';
    $email = isset($_POST['email']) ? trim($_POST['email']) : '';
    $no_hp = isset($_POST['no_hp']) ? trim($_POST['no_hp']) : '';
    $alamat = isset($_POST['alamat']) ? trim($_POST['alamat']) : '';
    $linkedin = isset($_POST['linkedin']) ? trim($_POST['linkedin']) : '';
    $tentang_saya = isset($_POST['tentang_saya']) ? trim($_POST['tentang_saya']) : '';
    
    // JSON arrays as stringified fields from frontend form-data
    $pendidikan = isset($_POST['pendidikan']) ? $_POST['pendidikan'] : '[]';
    $organisasi = isset($_POST['organisasi']) ? $_POST['organisasi'] : '[]';
    $pengalaman_kerja = isset($_POST['pengalaman_kerja']) ? $_POST['pengalaman_kerja'] : '[]';
    $sertifikat = isset($_POST['sertifikat']) ? $_POST['sertifikat'] : '[]';
    
    $soft_skill = isset($_POST['soft_skill']) ? trim($_POST['soft_skill']) : '';
    $hard_skill = isset($_POST['hard_skill']) ? trim($_POST['hard_skill']) : '';
    $package_id = isset($_POST['package_id']) ? intval($_POST['package_id']) : 0;

    if (empty($nama) || empty($email) || empty($no_hp) || empty($alamat) || empty($tentang_saya) || $package_id == 0) {
        echo json_encode(array("status" => "error", "message" => "Harap lengkapi semua data wajib."));
        exit();
    }

    // Fetch Package details from DB to persist pricing and title
    $pkg_query = "SELECT name, price FROM packages WHERE id = :pkg_id LIMIT 1";
    $pkg_stmt = $conn->prepare($pkg_query);
    $pkg_stmt->bindParam(':pkg_id', $package_id);
    $pkg_stmt->execute();
    
    if ($pkg_stmt->rowCount() == 0) {
        echo json_encode(array("status" => "error", "message" => "Paket pilihan tidak valid."));
        exit();
    }
    
    $pkg = $pkg_stmt->fetch();
    $package_name = $pkg['name'];
    $package_price = $pkg['price'];

    // Handle File Upload (Optional)
    $foto_path = null;
    if (isset($_FILES['foto']) && $_FILES['foto']['error'] === UPLOAD_ERR_OK) {
        $file_tmp = $_FILES['foto']['tmp_name'];
        $file_name = $_FILES['foto']['name'];
        $file_ext = strtolower(pathinfo($file_name, PATHINFO_EXTENSION));
        
        $allowed_ext = array('jpg', 'jpeg', 'png');
        if (!in_array($file_ext, $allowed_ext)) {
            echo json_encode(array("status" => "error", "message" => "Format foto tidak didukung. Gunakan JPG, JPEG, atau PNG."));
            exit();
        }
        
        // Ensure upload directory exists
        $upload_dir = '../../uploads/';
        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0777, true);
        }
        
        // Generate unique name
        $new_file_name = uniqid('cv_foto_', true) . '.' . $file_ext;
        $dest_path = $upload_dir . $new_file_name;
        
        if (move_uploaded_file($file_tmp, $dest_path)) {
            $foto_path = 'uploads/' . $new_file_name;
        } else {
            echo json_encode(array("status" => "error", "message" => "Gagal mengunggah foto."));
            exit();
        }
    }

    // Save request to database
    $insert_query = "INSERT INTO cv_requests (
                        user_id, nama, email, no_hp, alamat, linkedin, tentang_saya, 
                        pendidikan, organisasi, pengalaman_kerja, sertifikat, 
                        soft_skill, hard_skill, foto, status, package_id, package_name, package_price
                    ) VALUES (
                        :user_id, :nama, :email, :no_hp, :alamat, :linkedin, :tentang_saya, 
                        :pendidikan, :organisasi, :pengalaman_kerja, :sertifikat, 
                        :soft_skill, :hard_skill, :foto, 'pending', :package_id, :package_name, :package_price
                    )";
                    
    $stmt = $conn->prepare($insert_query);
    
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':nama', $nama);
    $stmt->bindParam(':email', $email);
    $stmt->bindParam(':no_hp', $no_hp);
    $stmt->bindParam(':alamat', $alamat);
    $stmt->bindParam(':linkedin', $linkedin);
    $stmt->bindParam(':tentang_saya', $tentang_saya);
    $stmt->bindParam(':pendidikan', $pendidikan);
    $stmt->bindParam(':organisasi', $organisasi);
    $stmt->bindParam(':pengalaman_kerja', $pengalaman_kerja);
    $stmt->bindParam(':sertifikat', $sertifikat);
    $stmt->bindParam(':soft_skill', $soft_skill);
    $stmt->bindParam(':hard_skill', $hard_skill);
    $stmt->bindParam(':foto', $foto_path);
    $stmt->bindParam(':package_id', $package_id);
    $stmt->bindParam(':package_name', $package_name);
    $stmt->bindParam(':package_price', $package_price);
    
    if ($stmt->execute()) {
        $new_cv_id = $conn->lastInsertId();
        echo json_encode(array(
            "status" => "success", 
            "message" => "CV berhasil dibuat. Silakan hubungi admin untuk verifikasi pembayaran.",
            "cv_id" => $new_cv_id
        ));
    } else {
        echo json_encode(array("status" => "error", "message" => "Gagal menyimpan CV."));
    }
}
?>
