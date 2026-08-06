

// Verification de session lors de la navigation
if (window.location.pathname.includes("accueil.html")) {
    const isLogged = localStorage.getItem('userLoggedIn');
    if (!isLogged || isLogged !== 'true') {
        window.location.href = "index.html"; 
    }
}

// Optionnel : Fonction de Déconnexion à lier à un bouton sur la sidebar
function deconnexion() {
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('userName');
    window.location.href = "index.html";
}


// Variable globale pour accumuler le nombre total de sujets
let totalSujetsCumule = 0;
let totalBandesCumule = 0;


 function sintronisation(){
    const Name = document.getElementById("Name").value;
    const Phone = document.getElementById("Phone").value;

  
   
}
//Exemple de fonction déclenchée par un bouton "Enregistrement"
function envoyerconfigurationwifi(){
    const Name = document.getElementById("Name").value;
    const Phone = document.getElementById("Phone").value;
    if(Name === '' && Phone === ''){
        //1. on empêche le formulaire de s'envoyer (recharger la page)
        event.preventDefault();
        alert("veillez entrer un noms et un numeros de téléphone.");
       return;

    } else{
        // si au moins un champ est rempli, on cache le message
        
    }

    const payload = {
        Name: Name,
        Phone: Phone

    };
    try{
        fetch('/api/wifi', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === "success" && data.redirect) {
                // L'ESP32 a validé les données -> Redirection automatique
                window.location.href = data.redirect; 
            } else {
                alert("Erreur de validation : " + (data.message || "Inconnue"));
            }
        })
        .catch(error => {
            console.error('Erreur:', error);
            alert("Erreur de connexion au serveur.");
        });
    }catch(error){
        console.error("Erreur lors de l'envoi:",error);
    }
}

function saveBand(){
    const company = document.getElementById('companyInput').value || '';
    const band = document.getElementById('bandInput').value || '';
    const date = document.getElementById('dateInput').value || '';
    const count = document.getElementById('countInput').value || '';
    const weight = document.getElementById('weightInput').value || '';

    const payload = {
        company: company,
        bandNumber: band,
        date: date,
        count: count,
        weight: weight
    };

fetch('/api/bande',{
    method: 'POST',
    headers: {
        'content-type': 'application/json'
    },
    body: JSON.stringify(payload)

})
  .then(response => response.json())
  .then(data => {
   console.log('Réponse du serveur:', data);
   // Mettre à jour le tableau avec les nouvelles données
   const tableau = document.getElementById("tableau");
   const nouvelleLigne = tableau.insertRow();

   const nouvellecellule1 = nouvelleLigne.insertCell();
   const noms = document.createElement('p');
   noms.innerHTML = data.company;
   noms.classList.add('form-control', 'text-center');
   nouvellecellule1.appendChild(noms);

   const nouvellecellule2 = nouvelleLigne.insertCell();
   const numeros = document.createElement('p');
    numeros.innerHTML = data.bandNumber;
    numeros.classList.add('form-control', 'text-center');
    nouvellecellule2.appendChild(numeros);

    const nouvellecellule3 = nouvelleLigne.insertCell();
    const dates = document.createElement('p');
    dates.innerHTML = data.date;
    dates.classList.add('form-control', 'text-center');
    nouvellecellule3.appendChild(dates);
    
    const nouvellecellule4 = nouvelleLigne.insertCell();
    const sujet = document.createElement('p');
    sujet.innerHTML = data.count;
    sujet.classList.add('form-control', 'text-center');
    nouvellecellule4.appendChild(sujet);

    const nouvellecellule5 = nouvelleLigne.insertCell();
    const poids = document.createElement('p');
    poids.innerHTML = data.weight;
    poids.classList.add('form-control', 'text-center');
    nouvellecellule5.appendChild(poids);

    if (data.totalBandes !== undefined && data.totalSujets !== undefined) {
            document.getElementById('bande').textContent = data.totalBandes;
            document.getElementById('sujet').textContent = data.totalSujets;
        } else {
            // Calcul local de secours
            totalBandesCumule += 1;
            totalSujetsCumule += parseInt(data.count, 10) || 0;
            document.getElementById('bande').textContent = totalBandesCumule;
            document.getElementById('sujet').textContent = totalSujetsCumule;
        }
    })
    .catch(error => {   
        console.error('Erreur:', error);
        alert('Impossible de joindre l\'ESP32.');
    });
}

let modeActuel = 'login'; // Mode par défaut

// Permet de basculer entre l'onglet Connexion et Inscription
function basculerMode(mode) {
    modeActuel = mode;
    const groupName = document.getElementById('groupName');
    const nameInput = document.getElementById('Name');
    const btnSubmit = document.getElementById('btnSubmit');
    const formTitle = document.getElementById('formTitle');
    const formSubTitle = document.getElementById('formSubTitle');
    const btnTabLogin = document.getElementById('btnTabLogin');
    const btnTabRegister = document.getElementById('btnTabRegister');
    const msg = document.getElementById('messageErreur');
    
    msg.innerText = '';

    if (mode === 'register') {
        groupName.style.display = 'flex';
        nameInput.required = true;
        btnSubmit.innerText = "CRÉER UN COMPTE";
        formTitle.innerText = "Inscription";
        formSubTitle.innerText = "Remplissez les champs pour vous inscrire";
        
        btnTabRegister.classList.add('w3-border-blue', 'w3-border-bottom', 'w3-bold');
        btnTabRegister.classList.remove('w3-text-gray');
        btnTabLogin.classList.remove('w3-border-blue', 'w3-border-bottom', 'w3-bold');
        btnTabLogin.classList.add('w3-text-gray');
    } else {
        groupName.style.display = 'none';
        nameInput.required = false;
        btnSubmit.innerText = "SE CONNECTER";
        formTitle.innerText = "Connexion";
        formSubTitle.innerText = "Entrez vos identifiants pour continuer";
        
        btnTabLogin.classList.add('w3-border-blue', 'w3-border-bottom', 'w3-bold');
        btnTabLogin.classList.remove('w3-text-gray');
        btnTabRegister.classList.remove('w3-border-blue', 'w3-border-bottom', 'w3-bold');
        btnTabRegister.classList.add('w3-text-gray');
    }
}

// Fonction globale d'authentification
function traiterAuthentification(event) {
    event.preventDefault();

    const name = document.getElementById("Name").value;
    const phone = document.getElementById("Phone").value;
    const password = document.getElementById("Password").value;
    const msg = document.getElementById("messageErreur");

    // Endpoint cible selon le mode
    const urlEndpoint = modeActuel === 'register' ? '/api/register' : '/api/login';

    const payload = {
        phone: phone,
        password: password
    };

    if (modeActuel === 'register') {
        payload.name = name;
    }

    fetch(urlEndpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === "success") {
            msg.className = "w3-small w3-text-green";
            if (modeActuel === 'register') {
                msg.innerText = "Inscription réussie ! Connectez-vous.";
                setTimeout(() => basculerMode('login'), 1500);
            } else {
                msg.innerText = "Connexion réussie ! Redirection...";
                // Sauvegarde d'un indicateur de connexion dans le navigateur
                localStorage.setItem('userLoggedIn', 'true');
                localStorage.setItem('userName', data.name || phone);
                
                setTimeout(() => {
                    window.location.href = data.redirect || "accueil.html"; 
                }, 1000);
            }
        } else {
            msg.className = "w3-small w3-text-red";
            msg.innerText = data.message || "Erreur d'authentification.";
        }
    })
    .catch(error => {
        console.error('Erreur:', error);
        msg.className = "w3-small w3-text-red";
        msg.innerText = "Impossible de joindre le serveur.";
    });
}

// Fonction pour récupérer les statistiques enregistrées sur l'ESP32 au chargement de la page
function fetchStats() {
    fetch('/api/stats')
        .then(res => res.json())
        .then(data => {
            if (data.totalBandes !== undefined) {
                totalBandesCumule = data.totalBandes;
                document.getElementById('bande').textContent = data.totalBandes;
            }
            if (data.totalSujets !== undefined) {
                totalSujetsCumule = data.totalSujets;
                document.getElementById('sujet').textContent = data.totalSujets;
            }
        })
        .catch(err => console.error("Erreur récupération stats:", err));
}

// Charger les données dès l'ouverture de la page
document.addEventListener('DOMContentLoaded', () => {
    fetchStats();
});

// Variable globale pour stocker l'instance du graphique
let croissanceChart = null;
let peseeIndex = 1;

// Initialisation du graphique Chart.js
function initChart() {
    const ctx = document.getElementById('croissanceChart');
    if (!ctx) return;

    croissanceChart = new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
            labels: ['Départ'], // Axe X (numéro de pesée)
            datasets: [{
                label: 'Évolution du Poids Mesuré (g)',
                data: [0], // Axe Y (Poids en grammes)
                borderColor: '#0284c7',
                backgroundColor: 'rgba(2, 132, 199, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.2,
                pointRadius: 6,
                pointBackgroundColor: '#0284c7'
            }, {
                label: 'Seuil Cible (50g)',
                data: [50],
                borderColor: '#94a3b8',
                borderDash: [5, 5],
                borderWidth: 2,
                fill: false,
                pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    title: { display: true, text: 'Relevés de Pesée' }
                },
                y: {
                    title: { display: true, text: 'Poids (Grammes)' },
                    beginAtZero: true
                }
            }
        }
    });
}

// Fonction pour mettre à jour la courbe selon la logique métier de 50g
function ajouterMesureAuGraphique(poids) {
    if (!croissanceChart) return;

    peseeIndex++;
    const labelMesure = 'Pesée ' + peseeIndex;

    // Récupération des données existantes
    const labels = croissanceChart.data.labels;
    const dataPoids = croissanceChart.data.datasets[0].data;
    const dataSeuil = croissanceChart.data.datasets[1].data;

    labels.push(labelMesure);
    dataPoids.push(poids);
    dataSeuil.push(50); // Maintien de la ligne de référence à 50g

    // Logique de couleur des points selon la valeur rapportée aux 50g :
    // - Poids > 50g : Grimpe (Vert / Bleu foncé)
    // - Poids = 50g : Croissant normal (Bleu standard)
    // - Poids < 50g : Chute (Orange / Rouge)
    let pointColor = '#0284c7';
    if (poids > 50) {
        pointColor = '#16a34a'; // Vert : Progression supérieure
    } else if (poids < 50) {
        pointColor = '#ea580c'; // Orange : Régression / Chute
    }

    // Appliquer la couleur au dernier point inséré
    if (!Array.isArray(croissanceChart.data.datasets[0].pointBackgroundColor)) {
        croissanceChart.data.datasets[0].pointBackgroundColor = [pointColor];
    } else {
        croissanceChart.data.datasets[0].pointBackgroundColor.push(pointColor);
    }

    // Mise à jour visuelle fluide du graphique
    croissanceChart.update();
}

// --- Section Récupération Données Poids ---

function fetchPoidsData() {
    fetch('/api/poids')
        .then(response => {
            if (!response.ok) throw new Error("Erreur serveur poids");
            return response.json();
        })
        .then(data => {
            const moyenElem = document.getElementById('moyen');
            const ecartElem = document.getElementById('ecart-val');
            const ecartStatus = document.getElementById('ecart-status');

            // Vérification de sécurité sur les données reçues
            if (!data) return;

            const poidsRecu = data.poidsActuel !== undefined ? data.poidsActuel : 0;

            // 1. Mise à jour du poids moyen
            if (moyenElem && data.poidsMoyen !== undefined) {
                moyenElem.textContent = data.poidsMoyen.toFixed(2) + ' g';
            }

            // 2. Mise à jour des graphiques et calculs uniquement si un objet est détecté
            // Note: Assurez-vous que l'ESP32 envoie bien 'objetPresent'
            if (data.objetPresent) {
                const poidsCible = 50.0; // Standard de référence (50g)
                const ecart = ((poidsRecu - poidsCible) / poidsCible) * 100;

                if (ecartElem) {
                    if (ecart > 0) {
                        ecartElem.textContent = '+' + ecart.toFixed(1) + ' %';
                        ecartElem.style.color = '#16a34a';
                        if (ecartStatus) ecartStatus.textContent = 'En avance sur la norme (50g)';
                    } else if (ecart < 0) {
                        ecartElem.textContent = ecart.toFixed(1) + ' %';
                        ecartElem.style.color = '#dc2626';
                        if (ecartStatus) ecartStatus.textContent = 'En retard sur la norme (50g)';
                    } else {
                        ecartElem.textContent = '0.0 %';
                        ecartElem.style.color = '#0284c7';
                        if (ecartStatus) ecartStatus.textContent = 'Conforme à la norme (50g)';
                    }
                }

                // Ajout du point sur la courbe Chart.js uniquement lors d'une mesure effective
                ajouterMesureAuGraphique(poidsRecu);
            } else {
                if (ecartStatus) {
               ecartStatus.textContent = 'Balance vide (en attente...)';
                }
            }
        })
        .catch(error => {
            console.error('Erreur lecture capteur de poids:', error);
        });
}

// Initialisation globale au chargement de la page HTML
document.addEventListener('DOMContentLoaded', () => {
    initChart();

    if (document.getElementById('moyen')) {
        fetchPoidsData();
        setInterval(fetchPoidsData, 3000); // Interrogation toutes les 3 secondes[cite: 3]
    }
});

// Lancement automatique au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('moyen')) {
        fetchPoidsData();
        setInterval(fetchPoidsData, 3000); // Rafraîchissement toutes les 3 secondes[cite: 3]
    }
});

// Variable globale pour stocker l'instance du graphique circulaire
let repartitionPieChart = null;

// Initialisation du diagramme circulaire
function initPieChart() {
    const ctx = document.getElementById('repartitionPieChart');
    if (!ctx) return;

    repartitionPieChart = new Chart(ctx.getContext('2d'), {
        type: 'pie', // Type circulaire
        data: {
            labels: ['Sujets Vivants', 'Mortalité (Sujets morts)', 'Poids Moyent (g)'],
            datasets: [{
                data: [480, 20, 45], // Valeurs initiales par défaut
                backgroundColor: [
                    '#3022ee', // Cyan / Bleu clair (Sujets Vivants)
                    '#eb2525', // Bleu Roi (Morts)
                    '#b9106d'  // Vert Émeraude (Poids Moyen)
                ],
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            let value = context.raw || 0;
                            if (label.includes('Poids')) {
                                return label + ': ' + value + ' g';
                            }
                            return label + ': ' + value + ' sujets';
                        }
                    }
                }
            }
        }
    });
}

// Fonction pour mettre à jour les données du graphique dynamiquement
function mettreAJourDiagrammePie() {
    const meDepart = parseFloat(document.getElementById('inputDepart').value) || 0;
    const nbMorts = parseFloat(document.getElementById('inputMorts').value) || 0;
    const poidsMoyen = parseFloat(document.getElementById('inputPoids').value) || 0;

    // Calcul du nombre de sujets vivants restants
    const sujetsVivants = Math.max(0, meDepart - nbMorts);

    if (repartitionPieChart) {
        // Mise à jour des valeurs du dataset
        repartitionPieChart.data.datasets[0].data = [sujetsVivants, nbMorts, poidsMoyen];
        
        // Rafraîchissement visuel du graphique
        repartitionPieChart.update();
    }
}

// Lancement automatique à la charge de la page
document.addEventListener('DOMContentLoaded', () => {
    initPieChart();
});

// Fonction de calcul de l'Indice de Consommation (IC) et du coût de revient
function calculerRentabiliteEtIC() {
    // 1. Récupération de l'effectif vivant depuis les entrées du graphique
    const meDepart = parseFloat(document.getElementById('inputDepart').value) || 500;
    const nbMorts = parseFloat(document.getElementById('inputMorts').value) || 0;
    const effectifVivant = Math.max(1, meDepart - nbMorts);

    // 2. Entrées financières et alimentaires
    const costPoussin = parseFloat(document.getElementById('costPoussin').value) || 0;
    const costSacAliment = parseFloat(document.getElementById('costSacAliment').value) || 0;
    const nbSacsConsommes = parseFloat(document.getElementById('nbSacsConsommes').value) || 0;
    const costSante = parseFloat(document.getElementById('costSante').value) || 0;
    
    const poidsFinalPkt = parseFloat(document.getElementById('poidsFinalPkt').value) || 0; // en kg
    const prixVenteMarche = parseFloat(document.getElementById('prixVenteMarche').value) || 0;

    // 3. Calcul de l'alimentation totale en kg (1 sac standard = 50 kg)
    const totalAlimentKg = nbSacsConsommes * 50;
    const totalCoutAliment = nbSacsConsommes * costSacAliment;

    // 4. Calcul de l'Indice de Consommation (IC)
    // IC = Total Aliment Consommé (kg) / Gain de Poids Total du Lot (kg)
    const gainPoidsTotalLot = effectifVivant * poidsFinalPkt;
    let ic = 0;
    if (gainPoidsTotalLot > 0) {
        ic = totalAlimentKg / gainPoidsTotalLot;
    }

    // Affichage et interprétation de l'IC (norme optimale : 1.5 à 1.8)[cite: 10]
    const icResultElem = document.getElementById('icResult');
    const icBadgeElem = document.getElementById('icBadge');
    
    icResultElem.textContent = ic.toFixed(2);
    
    if (ic >= 1.5 && ic <= 1.8) {
        icResultElem.style.color = "#16a34a"; // Vert
        icBadgeElem.className = "w3-badge w3-small w3-green";
        icBadgeElem.textContent = "Optimal (1.5 - 1.8)";
    } else if (ic < 1.5 && ic > 0) {
        icResultElem.style.color = "#0284c7"; // Bleu
        icBadgeElem.className = "w3-badge w3-small w3-blue";
        icBadgeElem.textContent = "Très Performant (< 1.5)";
    } else {
        icResultElem.style.color = "#e11d48"; // Rouge
        icBadgeElem.className = "w3-badge w3-small w3-red";
        icBadgeElem.textContent = "Élevé (> 1.8 - Énergie/Aliment gaspillé)";
    }

    // 5. Calcul du Coût de Revient par poulet
    // Coût Total = (Prix d'achat des poussins) + (Total Alimentation) + (Dépenses Santé)
    const totalInvestissementLot = (meDepart * costPoussin) + totalCoutAliment + costSante;
    const coutRevientUnitaire = totalInvestissementLot / effectifVivant;

    document.getElementById('costRevientResult').textContent = Math.round(coutRevientUnitaire).toLocaleString() + " FCFA";
    document.getElementById('detailsAlimentation').textContent = "Total Aliment: " + totalAlimentKg + " kg (" + nbSacsConsommes + " sacs)";

    // 6. Calcul de la Marge Nette par poulet
    const margeUnitaire = prixVenteMarche - coutRevientUnitaire;
    const margeTotaleLot = margeUnitaire * effectifVivant;

    const margeResultElem = document.getElementById('margeResult');
    margeResultElem.textContent = Math.round(margeUnitaire).toLocaleString() + " FCFA";
    
    if (margeUnitaire >= 0) {
        margeResultElem.style.color = "#16a34a";
    } else {
        margeResultElem.style.color = "#e11d48";
    }

    document.getElementById('margeTotalLot').textContent = "Marge Totale Lot: " + Math.round(margeTotaleLot).toLocaleString() + " FCFA";
}

// Lancement automatique au chargement
document.addEventListener('DOMContentLoaded', () => {
    calculerRentabiliteEtIC();
});

// Fonction pour exporter toute la page web ou la zone principale sous forme de Rapport PDF
function exporterRapportPDF() {
    // Option 1 : Utilisation de la boîte de dialogue d'impression native (recommandé et ultra léger pour l'ESP32)
    window.print();
}

// Fonction de récupération des données du DHT11
function fetchDHTData() {
    fetch('/api/dht')
        .then(response => {
            if (!response.ok) throw new Error("Erreur serveur");
            return response.json();
        })
        .then(data => {
            const tempElem = document.getElementById('temp-val');
            const humElem = document.getElementById('hum-val');

            if (tempElem && data.temperature !== undefined) {
                tempElem.textContent = data.temperature.toFixed(1) + ' °C';
            }
            if (humElem && data.humidity !== undefined) {
                humElem.textContent = data.humidity.toFixed(1) + ' %';
            }
        })
        .catch(error => {
            console.error('Erreur lecture DHT11:', error);
        });
}

// Fonction principale pour exporter l'historique des pesées et rations au format CSV
function exporterAvisEtPeseesCSV() {
    // 1. Tentative de récupération de l'historique global via l'API ESP32
    fetch('/api/historique-pesees')
        .then(response => {
            if (!response.ok) {
                // Fallback si l'API globale n'est pas encore créée
                return genererCSVdepuisTableau();
            }
            return response.json();
        })
        .then(data => {
            if (data && Array.isArray(data)) {
                telechargerCSVFromJSON(data);
            }
        })
        .catch(error => {
            console.warn('Endpoint API /api/historique-pesees non disponible. Génération depuis le tableau HTML...', error);
            genererCSVdepuisTableau();
        });
}

// Option 1 : Extraction directe depuis la table HTML (#tableau)
function genererCSVdepuisTableau() {
    const table = document.getElementById("tableau");
    if (!table) {
        alert("Aucun tableau de données disponible.");
        return;
    }

    // Inclusion du BOM UTF-8 (\uFEFF) pour préserver les caractères accentués dans Excel
    let csvContent = "\uFEFF"; 
    const rows = table.querySelectorAll("tr");

    rows.forEach((row) => {
        const cols = row.querySelectorAll("th, td");
        const rowData = [];
        cols.forEach((col) => {
            let text = col.innerText.replace(/"/g, '""').trim();
            rowData.push(`"${text}"`);
        });
        if (rowData.length > 0) {
            csvContent += rowData.join(";") + "\n"; // Séparateur point-virgule adapté aux versions francophones d'Excel
        }
    });

    declencherTelechargement(csvContent, "historique_pesees_elevage.csv");
}

// Option 2 : Structuration CSV à partir d'un tableau d'objets JSON provenant de l'ESP32
function telechargerCSVFromJSON(dataJSON) {
    let csvContent = "\uFEFF"; // BOM UTF-8
    
    // En-têtes des colonnes
    csvContent += "Date;Nom Entreprise;N° Bande;Nombre Sujets;Poids Moyen (g);Ration / Sujet (g)\n";

    dataJSON.forEach(item => {
        const ligne = [
            `"${item.date || ''}"`,
            `"${item.company || ''}"`,
            `"${item.bandNumber || ''}"`,
            `"${item.count || ''}"`,
            `"${item.poidsMoyen || ''}"`,
            `"${item.ration || ''}"`
        ];
        csvContent += ligne.join(";") + "\n";
    });

    declencherTelechargement(csvContent, "historique_complet_elevage.csv");
}

// Fonction utilitaire de génération et déclenchement du téléchargement de fichier
function declencherTelechargement(contenu, nomFichier) {
    const blob = new Blob([contenu], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", nomFichier);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Lancement automatique si les éléments de température/humidité existent sur la page
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('temp-val')) {
        fetchDHTData();
        setInterval(fetchDHTData, 3000); // Mise à jour toutes les 3 secondes
    }
});


// ================= GESTION WI-FI & POINT D'ACCÈS =================

function ouvrirModalWifi() {
    document.getElementById('modalWifi').style.display = 'block';
}

function fermerModalWifi() {
    document.getElementById('modalWifi').style.display = 'none';
}

// 1. Connexion au réseau Wi-Fi personnalisé
function connexionWifi(event) {
    event.preventDefault();
    
    const ssid = document.getElementById('wifiSsid').value;
    const password = document.getElementById('wifiPassword').value;
    const statusDiv = document.getElementById('wifiStatus');
    const btn = document.getElementById('btnConnectWifi');

    statusDiv.style.display = 'block';
    statusDiv.className = 'w3-text-blue';
    statusDiv.innerText = "Connexion en cours à " + ssid + "... Veuillez patienter.";
    btn.disabled = true;

    fetch('/api/connect-wifi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ssid: ssid, password: password })
    })
    .then(res => res.json())
    .then(data => {
        btn.disabled = false;
        if (data.status === "success") {
            statusDiv.className = 'w3-text-green';
            statusDiv.innerText = "Connecté avec succès ! Adresse IP : " + data.ip;
            setTimeout(() => {
                fermerModalWifi();
            }, 3000);
        } else {
            statusDiv.className = 'w3-text-red';
            statusDiv.innerText = data.message || "Impossible de se connecter à ce réseau.";
        }
    })
    .catch(err => {
        btn.disabled = false;
        statusDiv.className = 'w3-text-red';
        statusDiv.innerText = "Erreur de communication avec l'ESP32.";
    });
}

// 2. Basculement en mode Point d'Accès (mel DNH 3.0)
function activerPointAcces() {
    if (confirm("Voulez-vous activer le Point d'Accès local (mel DNH 3.0) ?")) {
        fetch('/api/set-ap', { method: 'POST' })
            .then(res => res.json())
            .then(data => {
                alert("Point d'accès activé !\n\n1. Connectez-vous au Wi-Fi : mel DNH 3.0\n2. Mot de passe : mel pavel\n3. Ouvrez votre navigateur sur : http://192.168.4.1");
            })
            .catch(err => {
                alert("Le point d'accès est en cours de démarrage. Basculez sur le réseau 'mel DNH 3.0'.");
            });
    }
}
// ================= GESTION DE LA MISE À JOUR OTA =================

function ouvrirModalOta() {
    document.getElementById('modalOta').style.display = 'block';
}

function fermerModalOta() {
    document.getElementById('modalOta').style.display = 'none';
}

function envoyerFichierOTA(event) {
    event.preventDefault();

    const fileInput = document.getElementById('otaFile');
    const statusDiv = document.getElementById('otaStatus');
    const btnSubmit = document.getElementById('btnSubmitOta');

    if (fileInput.files.length === 0) {
        alert("Veuillez sélectionner un fichier .bin");
        return;
    }

    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append("update", file);

    statusDiv.style.display = 'block';
    statusDiv.className = 'w3-text-blue';
    statusDiv.innerText = "Mise à jour en cours... Ne coupez pas l'alimentation !";
    btnSubmit.disabled = true;

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/update", true);

    // Suivi de la progression du téléversement
    xhr.upload.onprogress = function (e) {
        if (e.lengthComputable) {
            const percent = Math.round((e.loaded / e.total) * 100);
            statusDiv.innerText = "Téléversement : " + percent + "%";
        }
    };

    xhr.onload = function () {
        btnSubmit.disabled = false;
        if (xhr.status === 200) {
            statusDiv.className = 'w3-text-green';
            statusDiv.innerText = "Mise à jour réussie ! Redémarrage de l'ESP32 en cours...";
            setTimeout(() => {
                location.reload();
            }, 5000);
        } else {
            statusDiv.className = 'w3-text-red';
            statusDiv.innerText = "Échec de la mise à jour : " + xhr.responseText;
        }
    };

    xhr.onerror = function () {
        btnSubmit.disabled = false;
        statusDiv.className = 'w3-text-red';
        statusDiv.innerText = "Erreur de connexion lors du transfert.";
    };

    xhr.send(formData);
}
