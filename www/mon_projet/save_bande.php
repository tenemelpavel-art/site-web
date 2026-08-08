<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

// Gestion de la requête de pré-vérification OPTIONS (CORS)
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

$servername = "localhost";
$username   = "root";
$password   = "";
$dbname     = "elevage_db";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(["status" => "error", "message" => "Échec de connexion DB: " . $conn->connect_error]);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);

if (!empty($data['company']) && !empty($data['bandNumber'])) {
    $company    = $conn->real_escape_string($data['company']);
    $bandNumber = $conn->real_escape_string($data['bandNumber']);
    $date       = $conn->real_escape_string($data['date']);
    $count      = intval($data['count']);
    $weight     = $conn->real_escape_string($data['weight']);
    $strain     = $conn->real_escape_string($data['strain']);
    $age        = intval($data['age']);

    $sql = "INSERT INTO bandes (company, band_number, date_arrivee, count_sujets, poids_moyen, strain, age_actuel) 
            VALUES ('$company', '$bandNumber', '$date', $count, '$weight', '$strain', $age)";

    if ($conn->query($sql) === TRUE) {
        echo json_encode([
            "status" => "success",
            "message" => "Bande enregistrée avec succès !",
            "data" => $data
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Erreur SQL: " . $conn->error]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Données incompletely fournies."]);
}

$conn->close();
?>