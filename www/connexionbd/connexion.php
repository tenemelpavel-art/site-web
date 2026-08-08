<?php
$server="localhost";
$db="inscription";
$utilisateur="root";
$password="";
$charset="utf8mb4";
try{
     $db = new PDO("mysql:host=$server;dbname=$db;charset=$charset",$utilisateur,$password);
     $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
     echo"connexion reussie";
     $sql = "inser";
    }catch(PDOException $e){
        echo"echec de connexion".$e->getMessage();
    }
    ?>