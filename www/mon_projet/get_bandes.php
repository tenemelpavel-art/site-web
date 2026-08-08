<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");

$conn = new mysqli("localhost", "root", "", "elevage_db");

if ($conn->connect_error) {
    echo json_encode([]);
    exit();
}

$result = $conn->query("SELECT * FROM bandes ORDER BY id DESC");
$bandes = [];

while ($row = $result->fetch_assoc()) {
    $bandes[] = $row;
}

echo json_encode($bandes);
$conn->close();
?>