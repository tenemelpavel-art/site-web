<?php

$server = 'mysql:host=localhost;dbname=inscription;charset=utf8mb4';
$utilisateur = 'root';
$password = '';


try {
    $pdo = new PDO($server, $utilisateur, $password);

    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Erreur de connexion : " . $e->getMessage());
}


$id = 250; 
$nom = 'tchenkou';
$prenoms = 'yobs';
$email = 'joyce150@email.com';


$sql = "UPDATE inscription1
        SET nom = :nom, 
            prenoms = :prenoms, 
            email = :email 
        WHERE id = :id";

$stmt = $pdo->prepare($sql);


try {
    $stmt->execute([
        ':nom' => $nom,
        ':prenoms' => $prenoms,
        ':email' => $email,
        ':id' => $id
    ]);

      if ($stmt->rowCount() > 0) {
        echo "modification reusite !";
    } else {
        echo " erreur de modification.";
    }
} catch (PDOException $e) {
    echo "Erreur lors de la mise à jour : " . $e->getMessage();
}

$pdo = null;
?>