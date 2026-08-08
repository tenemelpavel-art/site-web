<?php

$server = 'mysql:host=localhost;dbname=inscription;charset=utf8mb4';
$utilisateur = 'root';
$password = '';

try {
    $pdo = new PDO($server, $utilisateur, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die('Erreur de connexion : ' . $e->getMessage());
}
$id = 15; 
$nom = 'tata';
$prenoms = 'fabiola';
$email = 'tenemelpavel@gmail.com';

$sql = "INSERT INTO inscription1 (id, nom, prenoms, email) VALUES (:id, :nom, :prenoms, :email)";
$stmt = $pdo->prepare($sql);

try {
    $stmt->execute([
        ':id' => $id,
        ':nom' => $nom,
        ':prenoms' => $prenoms,
        ':email' => $email
    ]);
    echo "valeur inserer !";
} catch (PDOException $e) {
    echo "Erreur lors de l'insertion : " . $e->getMessage();
}
?>
