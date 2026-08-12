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
$id = 16; 
$nom = 'pavel';
$prenoms = 'karl';
$email = 'tenejoyce@email.com';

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
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <form action="select.php"></form>
     <button type="submit" value="connexions">afficher </button>
</body>
</html>