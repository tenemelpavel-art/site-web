<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

$host = "localhost";
$db_name = "elevage_db";
$username = "root";
$password = "";

try {
    $pdo = new PDO("mysql:host=" . $host . ";dbname=" . $db_name . ";charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Connexion échouée : " . $e->getMessage()]);
    exit();
}

$data = json_decode(file_get_contents("php://input"));

if (isset($data->poids_mesure)) {
    try {
        $query = "INSERT INTO graphe (bande_id, code_bande, poids_mesure, poids_cible, age_jour) 
                  VALUES (:bande_id, :code_bande, :poids_mesure, :poids_cible, :age_jour)";
        
        $stmt = $pdo->prepare($query);

        $bande_id = isset($data->bande_id) ? intval($data->bande_id) : null;
        $code_bande = isset($data->code_bande) ? $data->code_bande : null;
        $poids_mesure = floatval($data->poids_mesure);
        $poids_cible = isset($data->poids_cible) ? floatval($data->poids_cible) : 50.00;
        $age_jour = isset($data->age_jour) ? intval($data->age_jour) : 1;

        $stmt->bindParam(":bande_id", $bande_id);
        $stmt->bindParam(":code_bande", $code_bande);
        $stmt->bindParam(":poids_mesure", $poids_mesure);
        $stmt->bindParam(":poids_cible", $poids_cible);
        $stmt->bindParam(":age_jour", $age_jour);

        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "message" => "Pesée enregistrée dans le graphe !"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Échec de l'enregistrement."]);
        }
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Erreur SQL : " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Donnée 'poids_mesure' manquante."]);
}
?>