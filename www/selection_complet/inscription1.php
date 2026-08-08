

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Formulaire et Connexion PDO</title>
   
</head>
<body>

    <h2>Formulaire d'inscription 3.0</h2>
    
    
   

    
    <form method="POST" action="valeur.php">
        <label for="id">id:</label>
        <input type="text" id="id" name="id" require><br>
        <label for="nom">Nom :</label>
        <input type="text" id="nom" name="nom" required><br>

        <label for="email">Email :</label>
        <input type="email" id="email" name="email" required><br>

        <label for="prenoms">prenoms :</label>
        <input type="text" id="prenoms" name="prenoms" required><br>

        <button type="submit" value="connexions">connexion </button>
    </form>

</body>
</html>