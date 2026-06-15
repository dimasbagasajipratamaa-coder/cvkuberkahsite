<?php
// backend/api/auth.php
session_start();
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

include_once '../config/database.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';

if ($action == 'signup') {
    $data = json_decode(file_get_contents("php://input"));
    if (!empty($data->name) && !empty($data->username) && !empty($data->password)) {
        // Check if username already exists
        $check_query = "SELECT id FROM users WHERE username = :username LIMIT 1";
        $stmt = $conn->prepare($check_query);
        $stmt->bindParam(':username', $data->username);
        $stmt->execute();
        
        if ($stmt->rowCount() > 0) {
            echo json_encode(array("status" => "error", "message" => "Username sudah digunakan. Silakan pilih username lain."));
            exit();
        }

        // Create new user
        $query = "INSERT INTO users (name, username, password, role) VALUES (:name, :username, :password, 'customer')";
        $stmt = $conn->prepare($query);
        
        $hashed_password = password_hash($data->password, PASSWORD_BCRYPT);
        
        $stmt->bindParam(':name', $data->name);
        $stmt->bindParam(':username', $data->username);
        $stmt->bindParam(':password', $hashed_password);
        
        if ($stmt->execute()) {
            echo json_encode(array("status" => "success", "message" => "Registrasi berhasil. Silakan Sign In."));
        } else {
            echo json_encode(array("status" => "error", "message" => "Gagal membuat user."));
        }
    } else {
        echo json_encode(array("status" => "error", "message" => "Data tidak lengkap."));
    }
} elseif ($action == 'login') {
    $data = json_decode(file_get_contents("php://input"));
    if (!empty($data->username) && !empty($data->password)) {
        $query = "SELECT id, name, username, password, role FROM users WHERE username = :username LIMIT 0,1";
        $stmt = $conn->prepare($query);
        $stmt->bindParam(':username', $data->username);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            $row = $stmt->fetch();
            if (password_verify($data->password, $row['password'])) {
                $_SESSION['user_id'] = $row['id'];
                $_SESSION['role'] = $row['role'];
                $_SESSION['name'] = $row['name'];
                
                echo json_encode(array(
                    "status" => "success",
                    "message" => "Login berhasil.",
                    "user" => array(
                        "id" => $row['id'],
                        "name" => $row['name'],
                        "role" => $row['role']
                    )
                ));
            } else {
                echo json_encode(array("status" => "error", "message" => "Password salah."));
            }
        } else {
            echo json_encode(array("status" => "error", "message" => "Username tidak ditemukan."));
        }
    } else {
         echo json_encode(array("status" => "error", "message" => "Data tidak lengkap."));
    }
} elseif ($action == 'logout') {
    session_destroy();
    echo json_encode(array("status" => "success", "message" => "Berhasil logout."));
} elseif ($action == 'check') {
    if (isset($_SESSION['user_id'])) {
        echo json_encode(array(
            "status" => "success",
            "user" => array(
                "id" => $_SESSION['user_id'],
                "name" => $_SESSION['name'],
                "role" => $_SESSION['role']
            )
        ));
    } else {
        echo json_encode(array("status" => "error", "message" => "Belum login."));
    }
} else {
    echo json_encode(array("status" => "error", "message" => "Aksi tidak dikenali."));
}
?>
