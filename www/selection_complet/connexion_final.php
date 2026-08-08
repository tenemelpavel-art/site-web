<?php

$serveur = 'localhost';
$dbname = 'inscription';
$user = 'root';
$pass = '';

try {
    $pdo = new PDO("mysql:host=localhost;dbname=inscription;charset=utf8", "root", '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Erreur de connexion : " . $e->getMessage());
}


if (isset($_POST['inserer'])) {
    if (!empty($_POST['nom']) && !empty($_POST['email'])&& !empty($_POST['prenoms'])) {
        $sql = "INSERT INTO inscription1(nom, email, prenoms) VALUES (:nom, :email, :prenoms)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute(['nom' => $_POST['nom'], 'email' => $_POST['email'], 'prenoms' => $_POST['prenoms']]);
        $message = "Données insérées avec succès !";
    } else {
        $message = "Veuillez remplir tous les champs.";
    }
}


if (isset($_POST['modifier'])) {
    $sql = "UPDATE inscription1 SET nom = :nom, email = :email, prenoms = :prenoms WHERE id = 12";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'nom' => $_POST['nom_modif'], 
        'email' => $_POST['email_modif'], 
         'prenoms' => $_POST['prenoms_modif'], 
        'id' => $_POST['id_modif']
    ]);
    $message = "Modification enregistrée !";
}
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Gestion inscription, - Connexion, Insertion, Sélection , modification</title>
  
</head>
<body>

    <h2>Formulaire d'Insertion</h2>
    <?php if(isset($message)) echo "<p class='success'>$message</p>"; ?>
    
  
    <form method="POST" action="select.php">
         <label>id :</label>
        <input type="text" name="id" required>
        <br><br>
        <label>Nom :</label>
        <input type="text" name="nom" required>
        <br><br>
        <label>Email :</label>
        <input type="email" name="email" required>
        <br><br>
         <label>prenoms :</label>
        <input type="text" name="prenoms" required>
        <br><br>
        <button type="submit" name="inserer">Insérer les données</button>
    </form>

    <hr>

    <form method="GET" action="">
        <button type="submit" name="afficher">Afficher les données</button>
    </form>

   
    <?php
    if (isset($_GET['afficher'])) {
        $sql = "SELECT * FROM inscription1";
        $stmt = $pdo->query($sql);
        $utilisateurs = $stmt->fetchAll(PDO::FETCH_ASSOC);
        ?>
        
        <h2>Liste des utilisateurs de  melDNH</h2>
        <table>
            
            <?php foreach ($utilisateurs as $user) { ?>
                <tr>
                    <td><?= $user['id'] ?></td>
                    
                    <td>
                       
                        <form method="POST" action="modifie.php">
                            <input type="hidden" name="id_modif" value="<?= $user['id'] ?>">
                            <input type="text" name="nom_modif" value="<?= htmlspecialchars($user['nom']) ?>" required>
                            <input type="email" name="email_modif" value="<?= htmlspecialchars($user['email']) ?>" required>
                             <input type="text" name="prenoms_modif" value="<?= htmlspecialchars($user['prenoms']) ?>" required>
                            <button type="submit" name="modifier">Modifier</button>
                        </form>
                    </td>
                </tr>
            <?php } ?>
        </table>
        
    <?php } ?>

</body>
</html>