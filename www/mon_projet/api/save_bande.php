<?php
// Configuration des entêtes JSON et CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Gestion des requêtes OPTIONS (preflight CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Informations de connexion à WampServer
$host = "localhost";
$dbname = "elevage_db";
$username = "root";
$password = ""; // Mot de passe par défaut sous WampServer

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode([
        "status" => "error",
        "message" => "Erreur de connexion : " . $e->getMessage()
    ]);
    exit();
}

// Récupération des données JSON envoyées
$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode(["status" => "error", "message" => "Données invalides"]);
    exit();
}

// Préparation de la requête d'insertion
$sql = "INSERT INTO bande (nom_entreprise, numero_bande, date_arrivee, nombre_sujets, poids_moyen, souche, age_actuel) 
        VALUES (:nom_entreprise, :numero_bande, :date_arrivee, :nombre_sujets, :poids_moyen, :souche, :age_actuel)";

$stmt = $pdo->prepare($sql);

try {
    $stmt->execute([
        ':nom_entreprise' => $data['company'] ?? '',
        ':numero_bande'   => $data['bandNumber'] ?? '',
        ':date_arrivee'   => $data['date'] ?? null,
        ':nombre_sujets'  => intval($data['count'] ?? 0),
        ':poids_moyen'    => $data['weight'] ?? '',
        ':souche'         => $data['strain'] ?? '',
        ':age_actuel'     => intval($data['age'] ?? 0)
    ]);

    echo json_encode([
        "status" => "success",
        "message" => "Bande enregistrée avec succès dans la base de données !",
        "id" => $pdo->lastInsertId()
    ]);
} catch (PDOException $e) {
    echo json_encode([
        "status" => "error",
        "message" => "Erreur lors de l'enregistrement : " . $e->getMessage()
    ]);
}
?>