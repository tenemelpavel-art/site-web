<?php
$server = "localhost";
$dbname="inscription";
$utilisateur = "root";
$password = "";
$charset="utf8mb4";
try{
    $pdo = new PDO('mysql:host=localhost;dbname=inscription;charset=utf8', 'root', '');
     $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
     $sql = "DELETE FROM inscription1 WHERE 1 " ;
     $sth = $pdo->prepare($sql);
     $sth->execute();
     $count = $sth->rowCount();
     print('effacement de'.$count.'entrees');
    }
    catch(PDOException $e){
        echo"echec de supression".$e->getMessage();
    }
    ?>