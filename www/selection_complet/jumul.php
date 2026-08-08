<?php

$serveur = "localhost";
$nom_bdd = "inscription";
$utilisateur = "root";
$mot_de_passe = "";


try {
    $pdo = new PDO("mysql:host=$serveur;dbname=$nom_bdd;charset=utf8", $utilisateur, $mot_de_passe);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    die("Erreur de connexion : " . $e->getMessage());
}

$message_insertion = "";
if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST['inserer'])) {
    if (!empty($_POST['nom']) && !empty($_POST['prenoms'])) {
        $sql_insert = "INSERT INTO inscription1 (nom, prenoms) VALUES (:nom, :prenoms)";
        $stmt_insert = $pdo->prepare($sql_insert);
        
        // Exécution en associant les variables du formulaire
        $stmt_insert->execute([
            ':nom' => htmlspecialchars($_POST['nom']),
            ':prenom' => htmlspecialchars($_POST['prenom'])
        ]);
        $message_insertion = "Données insérées avec succès !";
    } else {
        $message_insertion = "Veuillez remplir tous les champs.";
    }
}
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Insertion et Affichage</title>
   
</head>
<body>

   
    <h2>Formulaire d'insertion</h2>
    <?php if($message_insertion) echo "<p class='success'>$message_insertion</p>"; ?>
    <form method="POST" action="">
        <label for="nom">Nom :</label>
        <input type="text" name="nom" id="nom" required><br><br>
        
        <label for="prenom">Prénom :</label>
        <input type="text" name="prenom" id="prenom" required><br><br>

        <label for="email">email :</label>
        <input type="email" name="email" id="email" required><br><br>

        <button type="submit" name="inserer">Insérer les données</button>
    </form>

    <hr>

    <h2>Liste des données</h2>
    <form method="POST" action="">
        <button type="submit" name="afficher">Afficher les données</button>
    </form>

    <?php
   
    if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST['afficher'])) {
        $sql_select = "SELECT id, nom, prenoms FROM inscription1";
        $stmt_select = $pdo->query($sql_select); 
        $utilisateurs = $stmt_select->fetchAll(PDO::FETCH_ASSOC);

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
            
        } else {
            echo "<p>Aucune donnée trouvée dans la table.</p>";
        }

        
    
    ?>

</body>
</html>