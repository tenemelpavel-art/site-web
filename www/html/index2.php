

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Formulaire et Connexion PDO</title>
   
</head>
<body>

    <h2>Formulaire d'inscription 3.0</h2>
    
    
    <?php echo $message; ?>

    
    <form method="POST" action="inscription_base_de_donnée.php">
        <label for="nom">Nom :</label>
        <input type="text" id="nom" name="nom" required>

        <label for="email">Email :</label>
        <input type="email" id="email" name="email" required>

        <button type="submit" value="connexions">connexion </button>
    </form>

</body>
</html>