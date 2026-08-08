#include <Arduino.h>
#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include <Update.h> // Bibliothèque native pour la mise à jour OTA
#include <SPIFFS.h>
#include <DHT.h>
#include <ArduinoJson.h>
#include <HX711.h>
#include <ESPmDNS.h>
#include <Preferences.h> // Indispensable pour la persistance des identifiants

const float SEUIL_PRESENCE = 5.0;
const char* ap_ssid = "mel DNH 3.0";
const char* ap_password = "mel pavel";

// Configuration du DHT11
#define DHTPIN 4
#define DHTTYPE DHT11
DHT dht(DHTPIN, DHTTYPE);

// Configuration du HX711 (Capteur de poids)
#define LOADCELL_DOUT_PIN 16
#define LOADCELL_SCK_PIN  17

HX711 scale;
float calibration_factor = 2280.0;

float totalPoidsAccumule = 0.0; 
int nombrePesees = 0;
float poidsMoyenCalcule = 0.0;

int totalBandes = 0;
long totalSujets = 0;

const char* ssid = "MTN HomeBox_A8A7E1";
const char* password = "C3A83A57";

AsyncWebServer server(80);
Preferences preferences; // Objet pour la sauvegarde en mémoire flash (NVS)

// ================= FONCTIONS AUXILIAIRES =================
// Définie HORS de setup() pour respecter les règles C++
void intialiserCompteAdmin() {
  preferences.begin("users", false); // Ouvrir en mode lecture/écriture
  
  String adminPhone = "677010595";     // Téléphone de l'Admin
  String adminPass = "admin1234";      // Mot de passe Admin
  String adminName = "Administrateur"; // Nom de l'Admin

  String passKey = "p_" + adminPhone;
  String nameKey = "n_" + adminPhone;

  // Si l'admin n'existe pas encore, on le crée
  if (!preferences.isKey(passKey.c_str())) {
    preferences.putString(passKey.c_str(), adminPass);
    preferences.putString(nameKey.c_str(), adminName);
    Serial.println("Compte Administrateur initialisé avec succès !");
  }
  
  preferences.end();
}

void setup() {
  Serial.begin(115200);

    Serial.println("\nCréation du point d'accès Wi-Fi...");

  // Définir le mode WiFi en Access Point
  WiFi.mode(WIFI_AP);

  // Activer le point d'accès
  bool success = WiFi.softAP(ap_ssid, ap_password);
  
  if (success) {
    Serial.println("Point d'accès créé avec succès !");
    Serial.print("Adresse IP du serveur : ");
    Serial.println(WiFi.softAPIP()); // Par défaut : 192.168.4.1
  } else {
    Serial.println("Échec de la création du point d'accès.");
  }

  // ... votre code d'initialisation ...

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connexion au WiFi...");
  }

  // Initialisation du service mDNS
  if (MDNS.begin("elevage")) { // Le nom souhaité (ex: elevage.local)
    Serial.println("Serveur mDNS démarré : http://elevage.local");
  }

  // Initialisation du compte administrateur au démarrage
  intialiserCompteAdmin();
  
  dht.begin();
  scale.begin(LOADCELL_DOUT_PIN, LOADCELL_SCK_PIN);
  scale.set_scale(calibration_factor);
  scale.tare();
  
  if(!SPIFFS.begin(true)){
    Serial.println("Erreur lors du montage de SPIFFS");
    return;
  }

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connexion au WiFi...");
  }
  Serial.println("Connecté ! Adresse IP :");
  Serial.println(WiFi.localIP());

  // ================= ROUTAGE DES FICHIERS STATIQUES =================
  
  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(SPIFFS, "/index.html", "text/html");
  });

server.on("/api/historique-pesees", HTTP_GET, [](AsyncWebServerRequest *request){
  // Envoi de l'historique incluant les métriques de consommation d'aliment et d'IC
  String json = "[";
  json += "{\"date\":\"2026-08-01\",\"company\":\"Ferme Sud\",\"bandNumber\":\"B-01\",\"count\":500,\"poidsMoyen\":48.5,\"sacsConsommes\":40,\"ic\":1.65},";
  json += "{\"date\":\"2026-08-02\",\"company\":\"Ferme Sud\",\"bandNumber\":\"B-01\",\"count\":500,\"poidsMoyen\":51.2,\"sacsConsommes\":42,\"ic\":1.62}";
  json += "]";
  
  request->send(200, "application/json", json);
});

// ================= ROUTE API : CONNEXION AU WI-FI CLIENT =================
  server.on("/api/connect-wifi", HTTP_POST, [](AsyncWebServerRequest *request){}, NULL,
  [](AsyncWebServerRequest *request, uint8_t *data, size_t len, size_t index, size_t total) {
    StaticJsonDocument<256> doc;
    DeserializationError error = deserializeJson(doc, data, len);

    if (!error) {
      String req_ssid = doc["ssid"] | "";
      String req_pass = doc["password"] | "";

      WiFi.disconnect();
      WiFi.mode(WIFI_STA);
      WiFi.begin(req_ssid.c_str(), req_pass.c_str());

      // Attente de la connexion (max 10 secondes)
      int retries = 0;
      while (WiFi.status() != WL_CONNECTED && retries < 20) {
        delay(500);
        retries++;
      }

      if (WiFi.status() == WL_CONNECTED) {
        String ip = WiFi.localIP().toString();
        String json = "{\"status\":\"success\",\"ip\":\"" + ip + "\"}";
        request->send(200, "application/json", json);
      } else {
        request->send(400, "application/json", "{\"status\":\"error\",\"message\":\"Réseau introuvable ou mot de passe incorrect.\"}");
      }
    } else {
      request->send(400, "application/json", "{\"status\":\"error\",\"message\":\"JSON Invalide.\"}");
    }
  });

  // ================= ROUTE API : ACTIVATION DU POINT D'ACCÈS =================
  server.on("/api/set-ap", HTTP_POST, [](AsyncWebServerRequest *request){
    String response = "{\"status\":\"success\",\"ap_ssid\":\"mel DNH 3.0\"}";
    request->send(200, "application/json", response);

    // On bascule l'ESP32 en Point d'Accès local
    WiFi.disconnect();
    WiFi.mode(WIFI_AP);
    WiFi.softAP("mel DNH 3.0", "mel pavel");
    Serial.println("Point d'accès activé : mel DNH 3.0 (192.168.4.1)");
  });

  // ================= ROUTE API : MISE À JOUR OTA =================
  server.on("/update", HTTP_POST, 
    [](AsyncWebServerRequest *request) {
      // Réponse envoyée à la fin du transfert
      bool errorOccurred = Update.hasError();
      AsyncWebServerResponse *response = request->beginResponse(
        errorOccurred ? 500 : 200, 
        "text/plain", 
        errorOccurred ? "Échec de la mise à jour" : "Mise à jour réussie ! Redémarrage..."
      );
      response->addHeader("Connection", "close");
      request->send(response);
      
      if (!errorOccurred) {
        delay(1000);
        ESP.restart(); // Redémarrage automatique si succès
      }
    }, 
    [](AsyncWebServerRequest *request, String filename, size_t index, uint8_t *data, size_t len, bool final) {
      // Début du traitement du fichier
      if (!index) {
        Serial.printf("Début de la mise à jour OTA : %s\n", filename.c_str());
        // Calcul du stockage disponible
        if (!Update.begin(UPDATE_SIZE_UNKNOWN)) {
          Update.printError(Serial);
        }
      }

      // Écriture du fragment reçu
      if (Update.write(data, len) != len) {
        Update.printError(Serial);
      }

      // Fin du transfert
      if (final) {
        if (Update.end(true)) {
          Serial.printf("Mise à jour réussie : %u octets rédigés.\n", index + len);
        } else {
          Update.printError(Serial);
        }
      }
    }
  );
// ================= ROUTE API : CALCULATEUR DE RATION (/api/ration) =================
server.on("/api/ration", HTTP_GET, [](AsyncWebServerRequest *request){
  if (request->hasParam("age") && request->hasParam("count")) {
    int age = request->getParam("age")->value().toInt();
    int count = request->getParam("count")->value().toInt();

    String phase = "";
    float rationGrammesSujet = 0.0;

    if (age <= 14) {
      phase = "Démarrage";
      rationGrammesSujet = 12.0 + (age * 2.5);
    } else if (age <= 28) {
      phase = "Croissance";
      rationGrammesSujet = 45.0 + ((age - 14) * 4.6);
    } else {
      phase = "Finition";
      rationGrammesSujet = 110.0 + ((age - 28) * 4.2);
      if (rationGrammesSujet > 175.0) rationGrammesSujet = 175.0;
    }

    float totalAlimentKg = (rationGrammesSujet * count) / 1000.0;

    String json = "{\"age\":" + String(age) + 
                 ",\"phase\":\"" + phase + "\"" +
                 ",\"rationSujetGrams\":" + String(rationGrammesSujet, 1) + 
                 ",\"totalAlimentKg\":" + String(totalAlimentKg, 2) + "}";

    request->send(200, "application/json", json);
  } else {
    request->send(400, "application/json", "{\"error\":\"Paramètres 'age' et 'count' requis.\"}");
  }
});

  server.on("/style.css", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(SPIFFS, "/style.css", "text/css");
  });

  server.on("/script.js", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send(SPIFFS, "/script.js", "application/javascript"); 
  });

 // ================= ROUTE ACCUEIL CORRIGÉE =================
server.on("/accueil.html", HTTP_GET, [](AsyncWebServerRequest *request){
  request->send(SPIFFS, "/accueil.html", "text/html");
});

// ================= ROUTE API LOGIN CORRIGÉE =================
server.on("/api/login", HTTP_POST, [](AsyncWebServerRequest *request){}, NULL, 
[](AsyncWebServerRequest *request, uint8_t *data, size_t len, size_t index, size_t total) {
  StaticJsonDocument<256> doc;
  DeserializationError error = deserializeJson(doc, data, len);

  if (!error) {
    String phone = doc["phone"] | "";
    String password = doc["password"] | "";

    preferences.begin("users", true);
    String passKey = "p_" + phone;
    String nameKey = "n_" + phone;

    if (preferences.isKey(passKey.c_str())) {
      String storedPassword = preferences.getString(passKey.c_str(), "");
      String storedName = preferences.getString(nameKey.c_str(), "");
      preferences.end();

      if (storedPassword == password) {
        // CORRECTION DE LA REDIRECTION ICI : accueil.html
        String response = "{\"status\":\"success\",\"redirect\":\"/accueil.html\",\"name\":\"" + storedName + "\"}";
        request->send(200, "application/json", response);
      } else {
        request->send(401, "application/json", "{\"status\":\"error\",\"message\":\"Mot de passe incorrect.\"}");
      }
    } else {
      preferences.end();
      request->send(404, "application/json", "{\"status\":\"error\",\"message\":\"Numéro non trouvé. Veuillez vous inscrire.\"}");
    }
  } else {
    request->send(400, "application/json", "{\"status\":\"error\",\"message\":\"JSON Invalide.\"}");
  }
});

  // ================= ROUTE API : INSCRIPTION (/api/register) =================
  server.on("/api/register", HTTP_POST, [](AsyncWebServerRequest *request){}, NULL, 
  [](AsyncWebServerRequest *request, uint8_t *data, size_t len, size_t index, size_t total) {
    StaticJsonDocument<256> doc;
    DeserializationError error = deserializeJson(doc, data, len);

    if (!error) {
      String phone = doc["phone"] | "";
      String password = doc["password"] | "";
      String name = doc["name"] | "";

      if (phone != "" && password != "") {
        // Enregistrement sécurisé dans NVS
        preferences.begin("users", false);
        
        // Clé unique basée sur le téléphone
        String passKey = "p_" + phone;
        String nameKey = "n_" + phone;

        // Vérification si le compte existe déjà
        if (preferences.isKey(passKey.c_str())) {
          preferences.end();
          request->send(400, "application/json", "{\"status\":\"error\",\"message\":\"Ce numéro est déjà inscrit.\"}");
          return;
        }

        // Sauvegarde des données
        preferences.putString(passKey.c_str(), password);
        preferences.putString(nameKey.c_str(), name);
        preferences.end();

        request->send(200, "application/json", "{\"status\":\"success\",\"message\":\"Compte créé avec succès.\"}");
      } else {
        request->send(400, "application/json", "{\"status\":\"error\",\"message\":\"Champs incomplets.\"}");
      }
    } else {
      request->send(400, "application/json", "{\"status\":\"error\",\"message\":\"JSON Invalide.\"}");
    }
  });



  // ================= AUTRES ROUTES DÉJÀ EXISTANTES =================
  server.on("/api/dht", HTTP_GET, [](AsyncWebServerRequest *request){
    float temp = dht.readTemperature();
    float hum = dht.readHumidity();

    if (isnan(temp) || isnan(hum)) {
      request->send(500, "application/json", "{\"error\":\"Erreur de lecture DHT11\"}");
      return;
    }

    String json = "{\"temperature\":" + String(temp, 1) + ",\"humidity\":" + String(hum, 1) + "}";
    request->send(200, "application/json", json);
  });

// Seuil minimal pour considérer qu'un sujet/objet est posé (en grammes)
const float SEUIL_PRESENCE = 5.0; 

// Remplacez [] par [SEUIL_PRESENCE] au début de la lambda
server.on("/api/poids", HTTP_GET, [SEUIL_PRESENCE](AsyncWebServerRequest *request){
  if (scale.is_ready()) { //[cite: 3]
    float poidsInstantane = scale.get_units(5); //[cite: 3]

    if (poidsInstantane < 0) {
      poidsInstantane = 0.0;
    }

    bool objetPresent = false;

    // SEUIL_PRESENCE est maintenant bien capturé !
    if (poidsInstantane >= SEUIL_PRESENCE) { 
      objetPresent = true;
      totalPoidsAccumule += poidsInstantane; //[cite: 3]
      nombrePesees++; //[cite: 3]
      poidsMoyenCalcule = totalPoidsAccumule / nombrePesees; //[cite: 3]
    }

    String json = "{\"poidsActuel\":" + String(poidsInstantane, 2) + 
                 ",\"poidsMoyen\":" + String(poidsMoyenCalcule, 2) +  //[cite: 3]
                 ",\"objetPresent\":" + String(objetPresent ? "true" : "false") + "}";
                 
    request->send(200, "application/json", json); //[cite: 3]
  } else {
    request->send(500, "application/json", "{\"error\":\"Capteur non prêt\"}"); //[cite: 3]
  }
});
  server.on("/api/stats", HTTP_GET, [](AsyncWebServerRequest *request){
    String json = "{\"totalBandes\":" + String(totalBandes) + ",\"totalSujets\":" + String(totalSujets) + "}";
    request->send(200, "application/json", json);
  });

  server.on("/api/bande", HTTP_POST, [](AsyncWebServerRequest *request){}, NULL, 
[](AsyncWebServerRequest *request, uint8_t *data, size_t len, size_t index, size_t total) {
    StaticJsonDocument<384> doc; // Taille augmentée pour accueillir les nouveaux champs
    DeserializationError error = deserializeJson(doc, data, len);

    if (!error) {
        int count = doc["count"] | 0;
        String souche = doc["strain"] | "cobb500"; // Récupération de la souche (Cobb 500 / Hubbard)
        
        totalBandes++;
        totalSujets += count;

        doc["totalBandes"] = totalBandes;
        doc["totalSujets"] = totalSujets;

        String response;
        serializeJson(doc, response);
        request->send(200, "application/json", response);
    } else {
        request->send(400, "application/json", "{\"status\":\"error\",\"message\":\"JSON invalide\"}");
    }
});

  server.begin();
}

void loop() {

}