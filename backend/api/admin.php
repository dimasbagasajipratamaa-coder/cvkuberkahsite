<?php
// backend/api/admin.php
session_start();
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS, DELETE, PUT");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

include_once '../config/database.php';

// Verify Admin Session
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
    echo json_encode(array("status" => "error", "message" => "Akses ditolak. Endpoint khusus Administrator."));
    exit();
}

$action = isset($_GET['action']) ? $_GET['action'] : '';

// 1. Dashboard Stats
if ($action == 'stats') {
    try {
        // Total Requests
        $total_stmt = $conn->query("SELECT COUNT(*) FROM cv_requests");
        $total_requests = $total_stmt->fetchColumn();

        // Pending Requests
        $pending_stmt = $conn->query("SELECT COUNT(*) FROM cv_requests WHERE status = 'pending'");
        $pending_requests = $pending_stmt->fetchColumn();

        // Verified Requests
        $verified_stmt = $conn->query("SELECT COUNT(*) FROM cv_requests WHERE status = 'verified'");
        $verified_requests = $verified_stmt->fetchColumn();

        // Total Revenue
        $rev_stmt = $conn->query("SELECT SUM(package_price) FROM cv_requests WHERE status = 'verified'");
        $total_revenue = $rev_stmt->fetchColumn();
        $total_revenue = $total_revenue ? floatval($total_revenue) : 0;

        // Monthly Revenue
        $monthly_stmt = $conn->query("SELECT SUM(package_price) FROM cv_requests WHERE status = 'verified' AND MONTH(created_at) = MONTH(CURRENT_DATE()) AND YEAR(created_at) = YEAR(CURRENT_DATE())");
        $monthly_revenue = $monthly_stmt->fetchColumn();
        $monthly_revenue = $monthly_revenue ? floatval($monthly_revenue) : 0;

        echo json_encode(array(
            "status" => "success",
            "data" => array(
                "total_requests" => intval($total_requests),
                "pending_requests" => intval($pending_requests),
                "verified_requests" => intval($verified_requests),
                "total_revenue" => $total_revenue,
                "monthly_revenue" => $monthly_revenue
            )
        ));
    } catch(PDOException $e) {
        echo json_encode(array("status" => "error", "message" => $e->getMessage()));
    }
}

// 2. Fetch all CV requests
elseif ($action == 'requests') {
    try {
        $query = "SELECT r.*, u.name as customer_name, u.username as customer_username 
                  FROM cv_requests r 
                  JOIN users u ON r.user_id = u.id 
                  ORDER BY r.created_at DESC";
        $stmt = $conn->prepare($query);
        $stmt->execute();
        $rows = $stmt->fetchAll();
        
        // Decode JSON arrays
        foreach($rows as &$row) {
            $row['pendidikan'] = json_decode($row['pendidikan']);
            $row['organisasi'] = json_decode($row['organisasi']);
            $row['pengalaman_kerja'] = json_decode($row['pengalaman_kerja']);
            $row['sertifikat'] = json_decode($row['sertifikat']);
        }
        
        echo json_encode(array("status" => "success", "data" => $rows));
    } catch(PDOException $e) {
        echo json_encode(array("status" => "error", "message" => $e->getMessage()));
    }
}

// 3. Verify Payment Status
elseif ($action == 'verify_payment') {
    $data = json_decode(file_get_contents("php://input"));
    if (!empty($data->id) && isset($data->status)) {
        try {
            $query = "UPDATE cv_requests SET status = :status WHERE id = :id";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(':status', $data->status);
            $stmt->bindParam(':id', $data->id);
            
            if ($stmt->execute()) {
                echo json_encode(array("status" => "success", "message" => "Status pembayaran berhasil diperbarui."));
            } else {
                echo json_encode(array("status" => "error", "message" => "Gagal memperbarui status."));
            }
        } catch(PDOException $e) {
            echo json_encode(array("status" => "error", "message" => $e->getMessage()));
        }
    } else {
        echo json_encode(array("status" => "error", "message" => "Data tidak lengkap."));
    }
}

// 4. Save/Edit/Delete Packages
elseif ($action == 'save_package') {
    $data = json_decode(file_get_contents("php://input"));
    if (!empty($data->name) && isset($data->price) && !empty($data->features) && !empty($data->type)) {
        try {
            $is_best_seller = isset($data->is_best_seller) ? intval($data->is_best_seller) : 0;

            if (!empty($data->id)) {
                // Update
                $query = "UPDATE packages SET name = :name, price = :price, features = :features, type = :type, is_best_seller = :is_best_seller WHERE id = :id";
                $stmt = $conn->prepare($query);
                $stmt->bindParam(':id', $data->id);
            } else {
                // Insert
                $query = "INSERT INTO packages (name, price, features, type, is_best_seller) VALUES (:name, :price, :features, :type, :is_best_seller)";
                $stmt = $conn->prepare($query);
            }
            
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':price', $data->price);
            $stmt->bindParam(':features', $data->features);
            $stmt->bindParam(':type', $data->type);
            $stmt->bindParam(':is_best_seller', $is_best_seller);
            
            if ($stmt->execute()) {
                echo json_encode(array("status" => "success", "message" => "Paket berhasil disimpan."));
            } else {
                echo json_encode(array("status" => "error", "message" => "Gagal menyimpan paket."));
            }
        } catch(PDOException $e) {
            echo json_encode(array("status" => "error", "message" => $e->getMessage()));
        }
    } else {
        echo json_encode(array("status" => "error", "message" => "Data tidak lengkap."));
    }
}

elseif ($action == 'delete_package') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    if ($id > 0) {
        try {
            $query = "DELETE FROM packages WHERE id = :id";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(':id', $id);
            if ($stmt->execute()) {
                echo json_encode(array("status" => "success", "message" => "Paket berhasil dihapus."));
            } else {
                echo json_encode(array("status" => "error", "message" => "Gagal menghapus paket."));
            }
        } catch(PDOException $e) {
            echo json_encode(array("status" => "error", "message" => $e->getMessage()));
        }
    } else {
        echo json_encode(array("status" => "error", "message" => "ID tidak valid."));
    }
}

// 5. Save/Edit/Delete Testimonials
elseif ($action == 'save_testimonial') {
    $data = json_decode(file_get_contents("php://input"));
    if (!empty($data->name) && !empty($data->role) && !empty($data->content) && isset($data->rating)) {
        try {
            if (!empty($data->id)) {
                // Update
                $query = "UPDATE testimonials SET name = :name, role = :role, content = :content, rating = :rating WHERE id = :id";
                $stmt = $conn->prepare($query);
                $stmt->bindParam(':id', $data->id);
            } else {
                // Insert
                $query = "INSERT INTO testimonials (name, role, content, rating) VALUES (:name, :role, :content, :rating)";
                $stmt = $conn->prepare($query);
            }
            
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':role', $data->role);
            $stmt->bindParam(':content', $data->content);
            $stmt->bindParam(':rating', $data->rating);
            
            if ($stmt->execute()) {
                echo json_encode(array("status" => "success", "message" => "Testimoni berhasil disimpan."));
            } else {
                echo json_encode(array("status" => "error", "message" => "Gagal menyimpan testimoni."));
            }
        } catch(PDOException $e) {
            echo json_encode(array("status" => "error", "message" => $e->getMessage()));
        }
    } else {
        echo json_encode(array("status" => "error", "message" => "Data tidak lengkap."));
    }
}

elseif ($action == 'delete_testimonial') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    if ($id > 0) {
        try {
            $query = "DELETE FROM testimonials WHERE id = :id";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(':id', $id);
            if ($stmt->execute()) {
                echo json_encode(array("status" => "success", "message" => "Testimoni berhasil dihapus."));
            } else {
                echo json_encode(array("status" => "error", "message" => "Gagal menghapus testimoni."));
            }
        } catch(PDOException $e) {
            echo json_encode(array("status" => "error", "message" => $e->getMessage()));
        }
    } else {
        echo json_encode(array("status" => "error", "message" => "ID tidak valid."));
    }
}

// 6. Save Company Settings Config
elseif ($action == 'save_config') {
    $data = json_decode(file_get_contents("php://input"));
    if ($data && is_object($data)) {
        try {
            $conn->beginTransaction();
            $query = "INSERT INTO company_profile (cfg_key, cfg_value) VALUES (:key, :val) 
                      ON DUPLICATE KEY UPDATE cfg_value = :val";
            $stmt = $conn->prepare($query);
            
            foreach ($data as $key => $value) {
                $stmt->bindValue(':key', $key);
                $stmt->bindValue(':val', $value);
                $stmt->execute();
            }
            
            $conn->commit();
            echo json_encode(array("status" => "success", "message" => "Pengaturan berhasil disimpan."));
        } catch(PDOException $e) {
            $conn->rollBack();
            echo json_encode(array("status" => "error", "message" => $e->getMessage()));
        }
    } else {
        echo json_encode(array("status" => "error", "message" => "Data konfigurasi tidak valid."));
    }
} 

// 7. Get CV Templates / Contoh CV
elseif ($action == 'templates') {
    try {
        $stmt = $conn->query("SELECT * FROM cv_templates ORDER BY id DESC");
        $rows = $stmt->fetchAll();
        echo json_encode(array("status" => "success", "data" => $rows));
    } catch(PDOException $e) {
        echo json_encode(array("status" => "error", "message" => $e->getMessage()));
    }
}

// 8. Save/Edit CV Templates (Contoh CV)
elseif ($action == 'save_template') {
    $id = isset($_POST['id']) ? intval($_POST['id']) : 0;
    $title = isset($_POST['title']) ? trim($_POST['title']) : '';

    if (empty($title)) {
        echo json_encode(array("status" => "error", "message" => "Judul contoh CV wajib diisi."));
        exit();
    }

    $file_path = null;
    
    // File upload handling
    if (isset($_FILES['template_file']) && $_FILES['template_file']['error'] === UPLOAD_ERR_OK) {
        $file_tmp = $_FILES['template_file']['tmp_name'];
        $file_name = $_FILES['template_file']['name'];
        $file_ext = strtolower(pathinfo($file_name, PATHINFO_EXTENSION));
        
        $allowed_ext = array('pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png');
        if (!in_array($file_ext, $allowed_ext)) {
            echo json_encode(array("status" => "error", "message" => "Format file tidak didukung. Gunakan PDF, DOC, DOCX, JPG, JPEG, atau PNG."));
            exit();
        }
        
        $upload_dir = '../../uploads/';
        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0777, true);
        }
        
        $new_file_name = uniqid('cv_template_', true) . '.' . $file_ext;
        $dest_path = $upload_dir . $new_file_name;
        
        if (move_uploaded_file($file_tmp, $dest_path)) {
            $file_path = 'uploads/' . $new_file_name;
        } else {
            echo json_encode(array("status" => "error", "message" => "Gagal mengunggah file."));
            exit();
        }
    }

    try {
        if ($id > 0) {
            // Update
            if ($file_path) {
                // Fetch old file to delete
                $old_stmt = $conn->prepare("SELECT file_path FROM cv_templates WHERE id = :id");
                $old_stmt->bindParam(':id', $id);
                $old_stmt->execute();
                $old = $old_stmt->fetch();
                if ($old && file_exists('../../' . $old['file_path'])) {
                    @unlink('../../' . $old['file_path']);
                }

                $query = "UPDATE cv_templates SET title = :title, file_path = :file_path WHERE id = :id";
                $stmt = $conn->prepare($query);
                $stmt->bindParam(':file_path', $file_path);
            } else {
                $query = "UPDATE cv_templates SET title = :title WHERE id = :id";
                $stmt = $conn->prepare($query);
            }
            $stmt->bindParam(':title', $title);
            $stmt->bindParam(':id', $id);
        } else {
            // Insert
            if (!$file_path) {
                echo json_encode(array("status" => "error", "message" => "File contoh CV wajib diunggah untuk data baru."));
                exit();
            }
            $query = "INSERT INTO cv_templates (title, file_path) VALUES (:title, :file_path)";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(':title', $title);
            $stmt->bindParam(':file_path', $file_path);
        }
        
        if ($stmt->execute()) {
            echo json_encode(array("status" => "success", "message" => "Contoh CV berhasil disimpan."));
        } else {
            echo json_encode(array("status" => "error", "message" => "Gagal menyimpan data contoh CV."));
        }
    } catch(PDOException $e) {
        echo json_encode(array("status" => "error", "message" => $e->getMessage()));
    }
}

// 9. Delete CV Template
elseif ($action == 'delete_template') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    if ($id > 0) {
        try {
            // Fetch old file to delete
            $stmt = $conn->prepare("SELECT file_path FROM cv_templates WHERE id = :id");
            $stmt->bindParam(':id', $id);
            $stmt->execute();
            $row = $stmt->fetch();
            if ($row) {
                if (file_exists('../../' . $row['file_path'])) {
                    @unlink('../../' . $row['file_path']);
                }
                
                $del_stmt = $conn->prepare("DELETE FROM cv_templates WHERE id = :id");
                $del_stmt->bindParam(':id', $id);
                if ($del_stmt->execute()) {
                    echo json_encode(array("status" => "success", "message" => "Contoh CV berhasil dihapus."));
                } else {
                    echo json_encode(array("status" => "error", "message" => "Gagal menghapus data."));
                }
            } else {
                echo json_encode(array("status" => "error", "message" => "Data tidak ditemukan."));
            }
        } catch(PDOException $e) {
            echo json_encode(array("status" => "error", "message" => $e->getMessage()));
        }
    } else {
        echo json_encode(array("status" => "error", "message" => "ID tidak valid."));
    }
}

else {
    echo json_encode(array("status" => "error", "message" => "Aksi tidak dikenali."));
}
?>
