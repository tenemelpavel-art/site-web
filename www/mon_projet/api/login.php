<?php
// En-têtes CORS obligatoires pour autoriser la communication JS <-> WampServer
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Paramètres de la BDD WampServer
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

$phone = isset($data['phone']) ? trim($data['phone']) : '';
$password = isset($data['password']) ? trim($data['password']) : '';

if (empty($phone) || empty($password)) {
    echo json_encode(["status" => "error", "message" => "Veuillez saisir votre numéro et mot de passe."]);
    exit();
}

$stmt = $conn->prepare("SELECT id, name, password FROM users WHERE phone = ?");
$stmt->bind_param("s", $phone);
$stmt->execute();
$result = $stmt->get_result();

if ($user = $result->fetch_assoc()) {
    if (password_verify($password, $user['password']) || $password === $user['password']) {
        echo json_encode([
            "status" => "success",
            "message" => "Connexion réussie.",
            "name" => $user['name'],
            "redirect" => "accueil.html"
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Mot de passe incorrect."]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Numéro non reconnu."]);
}

$stmt->close();
$conn->close();
?>