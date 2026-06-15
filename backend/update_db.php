<?php
// backend/update_db.php
include_once 'config/database.php';
try {
    // Check if is_best_seller column exists in packages table
    $stmt = $conn->query("SHOW COLUMNS FROM packages LIKE 'is_best_seller'");
    $columnExists = $stmt->fetch();
    if (!$columnExists) {
        $conn->exec("ALTER TABLE packages ADD COLUMN is_best_seller TINYINT DEFAULT 0");
        echo "Successfully added 'is_best_seller' column to 'packages' table.\n";
    } else {
        echo "'is_best_seller' column already exists.\n";
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
