<?php
$server="localhost";
$db="inscription";
$utilisateur="root";
$password="";
$charset="utf8mb4";
try{
     $db = new PDO("mysql:host=$server;dbname=$dbname;charset=$charset",$utilisateur,$password);
     $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
     echo"connexion reussie";
    }
    catch(PDOException $e){
        echo"connexion echouée:".$e->getMessage();
    }
    ?>