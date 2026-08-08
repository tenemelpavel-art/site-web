<?php
// Configuration des en-têtes CORS pour autoriser l'accès depuis l'application JS
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Connexion à la base de données WampServer
$host = "localhost";
$db_name = "elevage_db";
$username = "root";
$password = "";

try {
    $pdo = new PDO("mysql:host=" . $host . ";dbname=" . $db_name . ";charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode([
        "status" => "error",
        "message" => "Connexion échouée : " . $e->getMessage()
    ]);
    exit();
}

// Récupération des données POST au format JSON
$data = json_decode(file_get_contents("php://input"));

if (!empty($data->depart) || !empty($data->morts) || !empty($data->poids)) {
    try {
        $query = "INSERT INTO repartition (code_bande, sujets_depart, nb_morts, poids_moyen) VALUES (:code_bande, :depart, :morts, :poids)";
        $stmt = $pdo->prepare($query);

        $code_bande = isset($data->codeBande) ? $data->codeBande : null;
        $depart = intval($data->depart);
        $morts = intval($data->morts);
        $poids = floatval($data->poids);

        $stmt->bindParam(":code_bande", $code_bande);
        $stmt->bindParam(":depart", $depart);
        $stmt->bindParam(":morts", $morts);
        $stmt->bindParam(":poids", $poids);

        if ($stmt->execute()) {
            echo json_encode([
                "status" => "success",
                "message" => "Données de répartition sauvegardées avec succès !"
            ]);
        } else {
            echo json_encode([
                "status" => "error",
                "message" => "Impossible d'enregistrer la répartition."
            ]);
        }
    } catch (PDOException $e) {
        echo json_encode([
            "status" => "error",
            "message" => "Erreur SQL : " . $e->getMessage()
        ]);
    }
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Données incomplètes."
    ]);
}
?>