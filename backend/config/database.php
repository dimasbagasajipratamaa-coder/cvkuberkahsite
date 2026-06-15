<?php
// backend/config/database.php

$host = 'localhost';
$db_name = 'cv_kuberkah_db';
$username = 'root';
$password = '';

try {
    $conn = new PDO("mysql:host={$host};dbname={$db_name}", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $exception) {
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode(array("status" => "error", "message" => "Connection error: " . $exception->getMessage()));
    exit();
}
?>
