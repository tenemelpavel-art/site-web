<?php

$db_host = 'localhost';
$db_name = 'nom_de_votre_base'; 
$db_utilisateur = 'root';
$db_mot_de_passe = '';     


try {
    $pdo = new PDO("mysql:host=$db_host;dbname=$db_name;charset=utf8mb4", $db_utilisateur, $db_mot_de_passe);
   
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Erreur de connexion : " . $e->getMessage());
}

// 3. Traitement du formulaire
$message = "";
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Récupération et sécurisation des données du formulaire
    $nom = htmlspecialchars(trim($_POST['nom']));
    $email = htmlspecialchars(trim($_POST['email']));

    // Vérification que les champs ne sont pas vides
    if (!empty($nom) && !empty($email)) {
        try {
            // Préparation de la requête SQL (utilisation de marqueurs nommés pour éviter les injections SQL)
            $sql = "INSERT INTO utilisateurs (nom, email) VALUES (:nom, :email)";
            $stmt = $pdo->prepare($sql);
            
            // Exécution de la requête avec les données
            $stmt->execute([
                ':nom' => $nom,
                ':email' => $email
            ]);
            
            $message = "<p style='color: green;'>Données enregistrées avec succès !</p>";
        } catch (PDOException $e) {
            $message = "<p style='color: red;'>Erreur lors de l'enregistrement : " . $e->getMessage() . "</p>";
        }
    } else {
        $message = "<p style='color: red;'>Veuillez remplir tous les champs.</p>";
    }
}
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Formulaire et Connexion PDO</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        form { max-width: 400px; padding: 20px; border: 1px solid #ccc; background: #f9f9f9; }
        label { display: block; margin-bottom: 8px; font-weight: bold; }
        input[type="text"], input[type="email"] { width: 100%; padding: 8px; margin-bottom: 15px; box-sizing: border-box; }
        button { padding: 10px 15px; background: #007BFF; color: white; border: none; cursor: pointer; }
        button:hover { background: #0056b3; }
    </style>
</head>
<body>

    <h2>Ajouter un utilisateur</h2>
    
   
    <?php echo $message; ?>

    
    <form action="" method="POST">
        <label for="nom">Nom :</label>
        <input type="text" id="nom" name="nom" required>

        <label for="email">Email :</label>
        <input type="email" id="email" name="email" required>

        <button type="submit">Envoyer</button>
    </form>

</body>
</html>