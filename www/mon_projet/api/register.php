<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$db_host = 'localhost';
$db_user = 'root';
$db_pass = '';
$db_name = 'elevage_db';

$conn = new mysqli($db_host, $db_user, $db_pass, $db_name);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Erreur BDD : " . $conn->connect_error]);
    exit();
}

$input = file_get_contents('php://input');
$data = json_decode($input, true);

$name = isset($data['name']) ? trim($data['name']) : '';
$phone = isset($data['phone']) ? trim($data['phone']) : '';
$password = isset($data['password']) ? trim($data['password']) : '';

if (empty($name) || empty($phone) || empty($password)) {
    echo json_encode(["status" => "error", "message" => "Tous les champs sont requis."]);
    exit();
}

// Vérifier l'unicité du téléphone
$checkStmt = $conn->prepare("SELECT id FROM users WHERE phone = ?");
$checkStmt->bind_param("s", $phone);
$checkStmt->execute();
if ($checkStmt->get_result()->num_rows > 0) {
    echo json_encode(["status" => "error", "message" => "Ce numéro de téléphone existe déjà."]);
    $checkStmt->close();
    $conn->close();
    exit();
}
$checkStmt->close();

$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

$stmt = $conn->prepare("INSERT INTO users (name, phone, password) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $name, $phone, $hashedPassword);

if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Compte créé avec succès !"]);
} else {
    echo json_encode(["status" => "error", "message" => "Erreur lors de la création du compte."]);
}

$stmt->close();
$conn->close();
?>