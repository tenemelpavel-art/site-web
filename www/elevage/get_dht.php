<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$conn = new mysqli("localhost", "root", "", "elevage_db");

$result = $conn->query("SELECT temperature, humidite, date_mesure FROM mesures_environnement ORDER BY id DESC LIMIT 1");

if ($row = $result->fetch_assoc()) {
    echo json_encode([
        "temperature" => (float)$row['temperature'],
        "humidity" => (float)$row['humidite'],
        "date" => $row['date_mesure']
    ]);
} else {
    echo json_encode(["temperature" => 0, "humidity" => 0]);
}
$conn->close();
?>