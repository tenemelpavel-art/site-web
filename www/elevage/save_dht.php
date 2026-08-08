<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Configuration de la connexion MySQL
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "elevage_db";

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Échec de connexion MySQL"]);
    exit();
}

// Récupération des données reçues (JSON)
$data = json_decode(file_get_contents("php://input"), true);

// Si les données sont envoyées sous forme de paramètres URL ou POST standard
$temp = $data['temperature'] ?? $_POST['temperature'] ?? $_GET['temperature'] ?? null;
$hum  = $data['humidite'] ?? $_POST['humidite'] ?? $_GET['humidite'] ?? null;

if ($temp !== null && $hum !== null) {
    $stmt = $conn->prepare("INSERT INTO mesures_environnement (temperature, humidite) VALUES (?, ?)");
    $stmt->bind_param("dd", $temp, $hum);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Température et humidité sauvegardées !"]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Erreur lors de l'insertion"]);
    }
    $stmt->close();
} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Données manquantes (temperature ou humidite)"]);
}

$conn->close();
?>