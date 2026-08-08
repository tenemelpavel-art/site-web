<?php

$server = 'mysql:host=localhost;dbname=inscription;charset=utf8mb4';
$utilisateur = 'root';
$password = '';

try {
    $pdo = new PDO('mysql:host=localhost;dbname=inscription;charset=utf8', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(Exception $e) {
    die('Erreur : '.$e->getMessage());
}

$sql = "SELECT id, nom, email, prenoms FROM inscription1";
$stmt = $pdo->prepare($sql);
$stmt->execute();
$resultats = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($resultats as $ligne) {
    echo "ID : " . $ligne['id'] . "<br>";
    echo "Nom : " . $ligne['nom'] . "<br>";
    echo "Email : " . $ligne['email'] . "<br>";
    echo "Prénoms : " . $ligne['prenoms'] . "<hr>";
}
?>