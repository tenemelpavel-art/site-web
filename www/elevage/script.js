// ================= CONFIGURATION WAMPSERVER =================
// Adresse IP fixe de votre ordinateur exécutant WampServer (sans espace)
const WAMP_SERVER_URL = "http://192.168.1.194/mon_projet";

// Vérification de session lors de la navigation
if (window.location.pathname.includes("accueil.html")) {
    const isLogged = localStorage.getItem('userLoggedIn');
    if (!isLogged || isLogged !== 'true') {
        window.location.href = "index.html"; 
    }
}

// Fonction de Déconnexion
function deconnexion() {
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('userName');
    window.location.href = "index.html";
}

// Variables globales
let totalSujetsCumule = 0;
let totalBandesCumule = 0;
let modeActuel = 'login';
let croissanceChart = null;
let repartitionPieChart = null;
let peseeIndex = 1;

// Tables de référence du poids théorique moyen (en grammes) selon l'âge (en jours)
const STANDARDS_CROISSANCE = {
    cobb500: { 0: 42, 1: 53, 7: 185, 14: 450, 21: 920, 28: 1530, 35: 2250, 42: 3000 },
    hubbard: { 0: 42, 1: 50, 7: 170, 14: 420, 21: 880, 28: 1470, 35: 2150, 42: 2900 }
};

function getPoidsStandard(souche, jour) {
    const table = STANDARDS_CROISSANCE[souche] || STANDARDS_CROISSANCE['cobb500'];
    if (table[jour] !== undefined) return table[jour];
    
    const jours = Object.keys(table).map(Number).sort((a, b) => a - b);
    let minDay = jours[0], maxDay = jours[jours.length - 1];
    
    if (jour <= minDay) return table[minDay];
    if (jour >= maxDay) return table[maxDay];

    for (let i = 0; i < jours.length - 1; i++) {
        if (jour >= jours[i] && jour <= jours[i+1]) {
            const p1 = table[jours[i]], p2 = table[jours[i+1]];
            const t1 = jours[i], t2 = jours[i+1];
            return p1 + ((p2 - p1) / (t2 - t1)) * (jour - t1);
        }
    }
    return 50;
}

// GESTION DES MODES (Connexion / Inscription)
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
    
    if(msg) msg.innerText = '';

    if (mode === 'register') {
        if(groupName) groupName.style.display = 'flex';
        if(nameInput) nameInput.required = true;
        if(btnSubmit) btnSubmit.innerText = "CRÉER UN COMPTE";
        if(formTitle) formTitle.innerText = "Inscription";
        if(formSubTitle) formSubTitle.innerText = "Remplissez les champs pour vous inscrire";
        
        if(btnTabRegister) {
            btnTabRegister.classList.add('w3-border-blue', 'w3-border-bottom', 'w3-bold');
            btnTabRegister.classList.remove('w3-text-gray');
        }
        if(btnTabLogin) {
            btnTabLogin.classList.remove('w3-border-blue', 'w3-border-bottom', 'w3-bold');
            btnTabLogin.classList.add('w3-text-gray');
        }
    } else {
        if(groupName) groupName.style.display = 'none';
        if(nameInput) nameInput.required = false;
        if(btnSubmit) btnSubmit.innerText = "SE CONNECTER";
        if(formTitle) formTitle.innerText = "Connexion";
        if(formSubTitle) formSubTitle.innerText = "Entrez vos identifiants pour continuer";
        
        if(btnTabLogin) {
            btnTabLogin.classList.add('w3-border-blue', 'w3-border-bottom', 'w3-bold');
            btnTabLogin.classList.remove('w3-text-gray');
        }
        if(btnTabRegister) {
            btnTabRegister.classList.remove('w3-border-blue', 'w3-border-bottom', 'w3-bold');
            btnTabRegister.classList.add('w3-text-gray');
        }
    }
}

// TRAITEMENT D'AUTHENTIFICATION AVEC WAMPSERVER
function traiterAuthentification(event) {
    event.preventDefault();

    const name = document.getElementById("Name") ? document.getElementById("Name").value : '';
    const phone = document.getElementById("Phone") ? document.getElementById("Phone").value : '';
    const password = document.getElementById("Password") ? document.getElementById("Password").value : '';
    const msg = document.getElementById("messageErreur");

    // Endpoint dynamique PHP sur WampServer
    const endpoint = modeActuel === 'register' ? '/api/register.php' : '/api/login.php';
    const urlEndpoint = WAMP_SERVER_URL + endpoint;

    const payload = { phone: phone, password: password };
    if (modeActuel === 'register') payload.name = name;

    fetch(urlEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (!response.ok) throw new Error("Erreur serveur : HTTP " + response.status);
        return response.json();
    })
    .then(data => {
        if (data.status === "success") {
            if(msg) {
                msg.className = "w3-small w3-text-green";
                msg.innerText = data.message || "Succès !";
            }
            if (modeActuel === 'register') {
                setTimeout(() => basculerMode('login'), 1500);
            } else {
                localStorage.setItem('userLoggedIn', 'true');
                localStorage.setItem('userName', data.name || phone);
                setTimeout(() => { window.location.href = data.redirect || "accueil.html"; }, 1000);
            }
        } else {
            if(msg) {
                msg.className = "w3-small w3-text-red";
                msg.innerText = data.message || "Erreur d'authentification.";
            }
        }
    })
    .catch(error => {
        console.error('Erreur:', error);
        if(msg) {
            msg.className = "w3-small w3-text-red";
            msg.innerText = "Impossible de joindre le serveur. Vérifiez WampServer et l'adresse IP.";
        }
    });
}

// FONCTION SAUVEGARDE BANDE DE POULETS
// FONCTION SAUVEGARDE BANDE DE POULETS DANS MYSQL
function saveBand() {
    const company = document.getElementById('companyInput') ? document.getElementById('companyInput').value.trim() : '';
    const band = document.getElementById('bandInput') ? document.getElementById('bandInput').value.trim() : '';
    const date = document.getElementById('dateInput') ? document.getElementById('dateInput').value : '';
    const count = document.getElementById('countInput') ? document.getElementById('countInput').value : '';
    const weight = document.getElementById('weightInput') ? document.getElementById('weightInput').value.trim() : '';
    const strain = document.getElementById('strainInput') ? document.getElementById('strainInput').value : '';
    const age = document.getElementById('ageInput') ? document.getElementById('ageInput').value : '';

    if (!band || !date || !count) {
        alert("Veuillez remplir au moins le numéro de bande, la date et le nombre de sujets.");
        return;
    }

    const payload = {
        company: company,
        bandNumber: band,
        date: date,
        count: count,
        weight: weight,
        strain: strain,
        age: age
    };

    // Appel vers l'API PHP sur WampServer
    fetch(WAMP_SERVER_URL + '/api/save_bande.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (!response.ok) throw new Error("HTTP error " + response.status);
        return response.json();
    })
    .then(data => {
        if (data.status === 'success') {
            alert(data.message);

            // Ajout dynamique de la ligne dans le tableau
            const tableau = document.getElementById("tableau");
            if (tableau) {
                const tbody = tableau.querySelector('tbody') || tableau;
                const nouvelleLigne = tbody.insertRow();

                const createCell = (text) => {
                    const cell = nouvelleLigne.insertCell();
                    cell.textContent = text;
                };

                createCell(company);
                createCell(band);
                createCell(date);
                createCell(count);
                createCell(weight);
                createCell(strain);
                createCell(age);
            }

            // Mise à jour des compteurs globaux
            totalBandesCumule += 1;
            totalSujetsCumule += parseInt(count, 10) || 0;
            if (document.getElementById('bande')) document.getElementById('bande').textContent = totalBandesCumule;
            if (document.getElementById('sujet')) document.getElementById('sujet').textContent = totalSujetsCumule;

            // Réinitialisation optionnelle des champs du formulaire
            document.getElementById('bandInput').value = '';
            document.getElementById('countInput').value = '';
            document.getElementById('weightInput').value = '';
        } else {
            alert("Erreur serveur : " + data.message);
        }
    })
    .catch(error => {   
        console.error('Erreur lors de la sauvegarde:', error);
        alert('Impossible de contacter la base de données. Vérifiez que WampServer est bien lancé.');
    });
}
function fetchStats() {
    fetch('/api/stats')
        .then(res => res.json())
        .then(data => {
            if (data.totalBandes !== undefined && document.getElementById('bande')) {
                document.getElementById('bande').textContent = data.totalBandes;
            }
            if (data.totalSujets !== undefined && document.getElementById('sujet')) {
                document.getElementById('sujet').textContent = data.totalSujets;
            }
        })
        .catch(err => console.error("Erreur récupération stats:", err));
}

function initChart() {
    const ctx = document.getElementById('croissanceChart');
    if (!ctx) return;

    croissanceChart = new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
            labels: ['Départ'],
            datasets: [{
                label: 'Évolution du Poids Mesuré (g)',
                data: [0],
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
                x: { title: { display: true, text: 'Relevés de Pesée' } },
                y: { title: { display: true, text: 'Poids (Grammes)' }, beginAtZero: true }
            }
        }
    });
}

function initPieChart() {
    const ctx = document.getElementById('repartitionPieChart');
    if (!ctx) return;

    repartitionPieChart = new Chart(ctx.getContext('2d'), {
        type: 'pie',
        data: {
            labels: ['Sujets Vivants', 'Mortalité (Sujets morts)', 'Poids Moyen (g)'],
            datasets: [{
                data: [480, 20, 45],
                backgroundColor: ['#3022ee', '#eb2525', '#b9106d'],
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } }
        }
    });
}

function mettreAJourDiagrammePie() {
    const meDepart = parseFloat(document.getElementById('inputDepart').value) || 0;
    const nbMorts = parseFloat(document.getElementById('inputMorts').value) || 0;
    const poidsMoyen = parseFloat(document.getElementById('inputPoids').value) || 0;

    const sujetsVivants = Math.max(0, meDepart - nbMorts);

    // 1. Mise à jour visuelle du graphique Chart.js
    if (repartitionPieChart) {
        repartitionPieChart.data.datasets[0].data = [sujetsVivants, nbMorts, poidsMoyen];
        repartitionPieChart.update();
    }

    // 2. Envoi des données à WampServer (Base de données MySQL)
    const payload = {
        depart: meDepart,
        morts: nbMorts,
        poids: poidsMoyen
    };

    fetch(WAMP_SERVER_URL + '/api/save_repartition.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            console.log('Répartition enregistrée dans elevage_db !');
        } else {
            console.error('Erreur d\'enregistrement:', data.message);
        }
    })
    .catch(error => {
        console.error('Erreur réseau / serveur:', error);
    });
}

function calculerRentabiliteEtIC() {
    const meDepart = parseFloat(document.getElementById('inputDepart')?.value) || 500;
    const nbMorts = parseFloat(document.getElementById('inputMorts')?.value) || 0;
    const effectifVivant = Math.max(1, meDepart - nbMorts);

    const costPoussin = parseFloat(document.getElementById('costPoussin')?.value) || 0;
    const costSacAliment = parseFloat(document.getElementById('costSacAliment')?.value) || 0;
    const nbSacsConsommes = parseFloat(document.getElementById('nbSacsConsommes')?.value) || 0;
    const costSante = parseFloat(document.getElementById('costSante')?.value) || 0;
    
    const poidsFinalPkt = parseFloat(document.getElementById('poidsFinalPkt')?.value) || 0;
    const prixVenteMarche = parseFloat(document.getElementById('prixVenteMarche')?.value) || 0;

    const totalAlimentKg = nbSacsConsommes * 50;
    const totalCoutAliment = nbSacsConsommes * costSacAliment;

    const gainPoidsTotalLot = effectifVivant * poidsFinalPkt;
    let ic = gainPoidsTotalLot > 0 ? (totalAlimentKg / gainPoidsTotalLot) : 0;

    const icResultElem = document.getElementById('icResult');
    const icBadgeElem = document.getElementById('icBadge');
    
    if (icResultElem) icResultElem.textContent = ic.toFixed(2);
    
    if (icBadgeElem && icResultElem) {
        if (ic >= 1.5 && ic <= 1.8) {
            icResultElem.style.color = "#16a34a";
            icBadgeElem.className = "w3-badge w3-small w3-green";
            icBadgeElem.textContent = "Optimal (1.5 - 1.8)";
        } else if (ic < 1.5 && ic > 0) {
            icResultElem.style.color = "#0284c7";
            icBadgeElem.className = "w3-badge w3-small w3-blue";
            icBadgeElem.textContent = "Très Performant (< 1.5)";
        } else {
            icResultElem.style.color = "#e11d48";
            icBadgeElem.className = "w3-badge w3-small w3-red";
            icBadgeElem.textContent = "Élevé (> 1.8 - Gaspillage)";
        }
    }

    const totalInvestissementLot = (meDepart * costPoussin) + totalCoutAliment + costSante;
    const coutRevientUnitaire = totalInvestissementLot / effectifVivant;

    if (document.getElementById('costRevientResult')) {
        document.getElementById('costRevientResult').textContent = Math.round(coutRevientUnitaire).toLocaleString() + " FCFA";
    }

    const margeUnitaire = prixVenteMarche - coutRevientUnitaire;
    const margeTotaleLot = margeUnitaire * effectifVivant;

    const margeResultElem = document.getElementById('margeResult');
    if (margeResultElem) {
        margeResultElem.textContent = Math.round(margeUnitaire).toLocaleString() + " FCFA";
        margeResultElem.style.color = margeUnitaire >= 0 ? "#16a34a" : "#e11d48";
    }

    if (document.getElementById('margeTotalLot')) {
        document.getElementById('margeTotalLot').textContent = "Marge Totale Lot: " + Math.round(margeTotaleLot).toLocaleString() + " FCFA";
    }
}

function fetchDHTData() {
    fetch(WAMP_SERVER_URL + '/api/get_dht.php')
        .then(response => response.json())
        .then(data => {
            if (document.getElementById('temp-val') && data.temperature !== undefined) {
                document.getElementById('temp-val').textContent = data.temperature.toFixed(1) + ' °C';
            }
            if (document.getElementById('hum-val') && data.humidity !== undefined) {
                document.getElementById('hum-val').textContent = data.humidity.toFixed(1) + ' %';
            }
        })
        .catch(error => console.error("Erreur de lecture DHT:", error));
}
// Initialisation globale
document.addEventListener('DOMContentLoaded', () => {
    initChart();
    initPieChart();
    calculerRentabiliteEtIC();

    if (document.getElementById('bande')) fetchStats();
    if (document.getElementById('temp-val')) {
        fetchDHTData();
        setInterval(fetchDHTData, 3000);
    }
});

function enregistrerPeseeGraphe(poidsMesure, poidsCible = 50, ageJour = 1, codeBande = '') {
    const payload = {
        code_bande: codeBande,
        poids_mesure: parseFloat(poidsMesure),
        poids_cible: parseFloat(poidsCible),
        age_jour: parseInt(ageJour, 10)
    };

    fetch(WAMP_SERVER_URL + '/api/save_graphe.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === 'success') {
            console.log('Mesure enregistrée dans la table graphe !');
        } else {
            console.error('Erreur graphe :', data.message);
        }
    })
    .catch(err => console.error('Erreur envoi graphe :', err));
}