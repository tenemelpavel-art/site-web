<?php
// ============================================================
// FICHIER PRINCIPAL : inscription.php
// ============================================================

// --- 1. CONNEXION À LA BASE DE DONNÉES (connexion.php) ---
function connexionBD() {
    $server="localhost";
    $db="inscription";
    $utilisateur="root";
    $password="";
    $charset="utf8mb4";
    try {
        $db = new PDO("mysql:host=$server;dbname=$db;charset=$charset", $utilisateur, $password);
        $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return $db;
    } catch(PDOException $e) {
        die("connexion echouée: " . $e->getMessage());
    }
}

// --- 2. TRAITEMENT DES DONNÉES ---
$message = "";
$pdo = connexionBD();

// Traitement du formulaire
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['nom']) && isset($_POST['email'])) {
    $nom = trim($_POST['nom']);
    $email = trim($_POST['email']);
    
    if (!empty($nom) && !empty($email)) {
        // Insertion (valeur.php)
        try {
            $sql = "INSERT INTO inscription1 (nom, email) VALUES (:nom, :email)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([':nom' => $nom, ':email' => $email]);
            $message = "Inscription réussie !";
        } catch (PDOException $e) {
            $message = "Erreur lors de l'insertion : " . $e->getMessage();
        }
    } else {
        $message = "Veuillez remplir tous les champs.";
    }
}

// Mise à jour automatique (modifie.php)
try {
    $id = 154;
    $nom = 'tchenkou';
    $prenoms = 'marco';
    $email = 'joyce@email.com';
    
    $sql = "UPDATE inscription1 SET nom = :nom, prenoms = :prenoms, email = :email WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':nom' => $nom,
        ':prenoms' => $prenoms,
        ':email' => $email,
        ':id' => $id
    ]);
    // On ne stocke pas le message de modification pour ne pas interférer
} catch (PDOException $e) {
    // Ignorer silencieusement pour l'affichage principal
}

// --- 3. RÉCUPÉRATION ET AFFICHAGE DES DONNÉES (select.php) ---
$resultats = [];
try {
    $sql = "SELECT id, nom, email, prenoms FROM inscription1";
    $stmt = $pdo->prepare($sql);
    $stmt->execute();
    $resultats = $stmt->fetchAll(PDO::FETCH_ASSOC);
} catch(Exception $e) {
    $message = "Erreur lors de l'affichage : " . $e->getMessage();
}

// --- 4. AFFICHAGE DE LA PAGE (inscription1.php) ---
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Formulaire et Connexion PDO</title>
</head>
<body>

    <h2>Formulaire d'inscription 3.0</h2>
    
    <?php if (!empty($message)): ?>
        <p style="color: <?php echo strpos($message, 'réussie') !== false || strpos($message, 'succès') !== false ? 'green' : 'red'; ?>;">
            <?php echo htmlspecialchars($message); ?>
        </p>
    <?php endif; ?>

    <form method="POST" action="<?php echo htmlspecialchars($_SERVER['PHP_SELF']); ?>">
        <label for="nom">Nom :</label>
        <input type="text" id="nom" name="nom" required>

        <label for="email">Email :</label>
        <input type="email" id="email" name="email" required>

        <button type="submit">Connexion</button>
    </form>

    <hr>

    <h3>Liste des inscriptions</h3>
    <?php foreach ($resultats as $ligne): ?>
        <p>
            ID : <?php echo htmlspecialchars($ligne['id']); ?><br>
            Nom : <?php echo htmlspecialchars($ligne['nom']); ?><br>
            Email : <?php echo htmlspecialchars($ligne['email']); ?><br>
            Prénoms : <?php echo htmlspecialchars($ligne['prenoms']); ?>
        </p>
        <hr>
    <?php endforeach; ?>

</body>
</html>
<?php
// Fermeture de la connexion (facultatif car PHP le fait automatiquement)
$pdo = null;
?>