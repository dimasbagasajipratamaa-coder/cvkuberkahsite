<?php
// backend/api/public.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

include_once '../config/database.php';

// Fetch Packages
$pkg_query = "SELECT * FROM packages ORDER BY price ASC";
$pkg_stmt = $conn->prepare($pkg_query);
$pkg_stmt->execute();
$packages = $pkg_stmt->fetchAll();

// Fetch Testimonials
$test_query = "SELECT * FROM testimonials ORDER BY id DESC";
$test_stmt = $conn->prepare($test_query);
$test_stmt->execute();
$testimonials = $test_stmt->fetchAll();

// Fetch Company Profile Config
$cfg_query = "SELECT cfg_key, cfg_value FROM company_profile";
$cfg_stmt = $conn->prepare($cfg_query);
$cfg_stmt->execute();
$configs = array();
while ($row = $cfg_stmt->fetch()) {
    $configs[$row['cfg_key']] = $row['cfg_value'];
}

// Fetch CV Templates / Contoh CV
$tmpl_query = "SELECT * FROM cv_templates ORDER BY id DESC";
$tmpl_stmt = $conn->prepare($tmpl_query);
$tmpl_stmt->execute();
$templates = $tmpl_stmt->fetchAll();

echo json_encode(array(
    "status" => "success",
    "packages" => $packages,
    "testimonials" => $testimonials,
    "company_profile" => $configs,
    "cv_templates" => $templates
));
?>
