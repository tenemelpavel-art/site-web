// Verification de session lors de la navigation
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

function sintronisation(){
    const Name = document.getElementById("Name") ? document.getElementById("Name").value : '';
    const Phone = document.getElementById("Phone") ? document.getElementById("Phone").value : '';
}

function envoyerconfigurationwifi(){
    const Name = document.getElementById("Name").value;
    const Phone = document.getElementById("Phone").value;
    if(Name === '' && Phone === ''){
        event.preventDefault();
        alert("veillez entrer un noms et un numeros de téléphone.");
        return;
    }

    const payload = { Name: Name, Phone: Phone };
    try{
        fetch('/api/wifi', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === "success" && data.redirect) {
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
        console.error("Erreur lors de l'envoi:", error);
    }
}

function saveBand(){
    // 1. Récupération de l'ensemble des valeurs du formulaire
    const company = document.getElementById('companyInput').value || '';
    const band = document.getElementById('bandInput').value || '';
    const date = document.getElementById('dateInput').value || '';
    const count = document.getElementById('countInput').value || '';
    const weight = document.getElementById('weightInput').value || '';
    const strain = document.getElementById('strainInput').value || '';
    const age = document.getElementById('ageInput').value || '';

    // 2. Construction du payload complet à transmettre à l'ESP32 / Serveur
    const payload = {
        company: company,
        bandNumber: band,
        date: date,
        count: count,
        weight: weight,
        strain: strain,
        age: age
    };

    fetch('/api/bande',{
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        console.log('Réponse du serveur:', data);
        const tableau = document.getElementById("tableau");
        if(tableau) {
            const nouvelleLigne = tableau.insertRow();

            // Nom de l'entreprise
            const celluleCompany = nouvelleLigne.insertCell();
            const pCompany = document.createElement('p');
            pCompany.innerHTML = data.company || company;
            pCompany.classList.add('form-control', 'text-center');
            celluleCompany.appendChild(pCompany);

            // N° de Bande
            const celluleBand = nouvelleLigne.insertCell();
            const pBand = document.createElement('p');
            pBand.innerHTML = data.bandNumber || band;
            pBand.classList.add('form-control', 'text-center');
            celluleBand.appendChild(pBand);

            // Date d'arrivée
            const celluleDate = nouvelleLigne.insertCell();
            const pDate = document.createElement('p');
            pDate.innerHTML = data.date || date;
            pDate.classList.add('form-control', 'text-center');
            celluleDate.appendChild(pDate);
            
            // Nombre de sujets
            const celluleCount = nouvelleLigne.insertCell();
            const pCount = document.createElement('p');
            pCount.innerHTML = data.count || count;
            pCount.classList.add('form-control', 'text-center');
            celluleCount.appendChild(pCount);

            // Poids moyen
            const celluleWeight = nouvelleLigne.insertCell();
            const pWeight = document.createElement('p');
            pWeight.innerHTML = data.weight || weight;
            pWeight.classList.add('form-control', 'text-center');
            celluleWeight.appendChild(pWeight);

            // Souche de sélection
            const celluleStrain = nouvelleLigne.insertCell();
            const pStrain = document.createElement('p');
            pStrain.innerHTML = data.strain || strain;
            pStrain.classList.add('form-control', 'text-center');
            celluleStrain.appendChild(pStrain);

            // Âge actuel (en jours)
            const celluleAge = nouvelleLigne.insertCell();
            const pAge = document.createElement('p');
            pAge.innerHTML = data.age || age;
            pAge.classList.add('form-control', 'text-center');
            celluleAge.appendChild(pAge);
        }

        // Mise à jour des compteurs globaux
        if (data.totalBandes !== undefined && data.totalSujets !== undefined) {
            document.getElementById('bande').textContent = data.totalBandes;
            document.getElementById('sujet').textContent = data.totalSujets;
        } else {
            totalBandesCumule += 1;
            totalSujetsCumule += parseInt(count, 10) || 0;
            if (document.getElementById('bande')) document.getElementById('bande').textContent = totalBandesCumule;
            if (document.getElementById('sujet')) document.getElementById('sujet').textContent = totalSujetsCumule;
        }
    })
    .catch(error => {   
        console.error('Erreur:', error);
        alert('Impossible de joindre l\'ESP32.');
    });
}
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

function traiterAuthentification(event) {
    event.preventDefault();

    const name = document.getElementById("Name") ? document.getElementById("Name").value : '';
    const phone = document.getElementById("Phone") ? document.getElementById("Phone").value : '';
    const password = document.getElementById("Password") ? document.getElementById("Password").value : '';
    const msg = document.getElementById("messageErreur");

    const urlEndpoint = modeActuel === 'register' ? '/api/register' : '/api/login';

    const payload = { phone: phone, password: password };
    if (modeActuel === 'register') payload.name = name;

    fetch(urlEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === "success") {
            if(msg) msg.className = "w3-small w3-text-green";
            if (modeActuel === 'register') {
                if(msg) msg.innerText = "Inscription réussie ! Connectez-vous.";
                setTimeout(() => basculerMode('login'), 1500);
            } else {
                if(msg) msg.innerText = "Connexion réussie ! Redirection...";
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
            msg.innerText = "Impossible de joindre le serveur.";
        }
    });
}

function fetchStats() {
    fetch('/api/stats')
        .then(res => res.json())
        .then(data => {
            if (data.totalBandes !== undefined && document.getElementById('bande')) {
                totalBandesCumule = data.totalBandes;
                document.getElementById('bande').textContent = data.totalBandes;
            }
            if (data.totalSujets !== undefined && document.getElementById('sujet')) {
                totalSujetsCumule = data.totalSujets;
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

function ajouterMesureAuGraphique(poids, poidsCible = 50) {
    if (!croissanceChart) return;

    peseeIndex++;
    const labelMesure = 'Pesée ' + peseeIndex;

    const labels = croissanceChart.data.labels;
    const dataPoids = croissanceChart.data.datasets[0].data;
    const dataSeuil = croissanceChart.data.datasets[1].data;

    labels.push(labelMesure);
    dataPoids.push(poids);
    dataSeuil.push(poidsCible);

    let pointColor = '#0284c7';
    if (poids > poidsCible) {
        pointColor = '#16a34a';
    } else if (poids < poidsCible) {
        pointColor = '#ea580c';
    }

    if (!Array.isArray(croissanceChart.data.datasets[0].pointBackgroundColor)) {
        croissanceChart.data.datasets[0].pointBackgroundColor = [pointColor];
    } else {
        croissanceChart.data.datasets[0].pointBackgroundColor.push(pointColor);
    }

    croissanceChart.update();
}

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

            if (!data) return;

            const poidsRecu = data.poidsActuel !== undefined ? data.poidsActuel : 0;

            if (moyenElem && data.poidsMoyen !== undefined) {
                moyenElem.textContent = data.poidsMoyen.toFixed(2) + ' g';
            }

            if (data.objetPresent) {
                const soucheActive = document.getElementById('strainInput') ? document.getElementById('strainInput').value : 'cobb500';
                const ageActuel = document.getElementById('ageInput') ? parseInt(document.getElementById('ageInput').value) || 1 : 1;

                const poidsCible = getPoidsStandard(soucheActive, ageActuel);
                const ecart = ((poidsRecu - poidsCible) / poidsCible) * 100;

                if (ecartElem) {
                    if (ecart > 0) {
                        ecartElem.textContent = '+' + ecart.toFixed(1) + ' %';
                        ecartElem.style.color = '#16a34a';
                        if (ecartStatus) ecartStatus.textContent = `En avance sur la norme ${soucheActive.toUpperCase()} (${poidsCible.toFixed(0)}g)`;
                    } else if (ecart < 0) {
                        ecartElem.textContent = ecart.toFixed(1) + ' %';
                        ecartElem.style.color = '#dc2626';
                        if (ecartStatus) ecartStatus.textContent = `En retard sur la norme ${soucheActive.toUpperCase()} (${poidsCible.toFixed(0)}g)`;
                    } else {
                        ecartElem.textContent = '0.0 %';
                        ecartElem.style.color = '#0284c7';
                        if (ecartStatus) ecartStatus.textContent = `Conforme à la norme ${soucheActive.toUpperCase()} (${poidsCible.toFixed(0)}g)`;
                    }
                }

                ajouterMesureAuGraphique(poidsRecu, poidsCible);
            }
        })
        .catch(err => console.error("Erreur lecture poids:", err));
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
            plugins: {
                legend: { position: 'bottom' },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            let value = context.raw || 0;
                            if (label.includes('Poids')) return label + ': ' + value + ' g';
                            return label + ': ' + value + ' sujets';
                        }
                    }
                }
            }
        }
    });
}

function mettreAJourDiagrammePie() {
    const meDepart = parseFloat(document.getElementById('inputDepart').value) || 0;
    const nbMorts = parseFloat(document.getElementById('inputMorts').value) || 0;
    const poidsMoyen = parseFloat(document.getElementById('inputPoids').value) || 0;

    const sujetsVivants = Math.max(0, meDepart - nbMorts);

    if (repartitionPieChart) {
        repartitionPieChart.data.datasets[0].data = [sujetsVivants, nbMorts, poidsMoyen];
        repartitionPieChart.update();
    }
}

function calculerRentabiliteEtIC() {
    const meDepart = parseFloat(document.getElementById('inputDepart').value) || 500;
    const nbMorts = parseFloat(document.getElementById('inputMorts').value) || 0;
    const effectifVivant = Math.max(1, meDepart - nbMorts);

    const costPoussin = parseFloat(document.getElementById('costPoussin').value) || 0;
    const costSacAliment = parseFloat(document.getElementById('costSacAliment').value) || 0;
    const nbSacsConsommes = parseFloat(document.getElementById('nbSacsConsommes').value) || 0;
    const costSante = parseFloat(document.getElementById('costSante').value) || 0;
    
    const poidsFinalPkt = parseFloat(document.getElementById('poidsFinalPkt').value) || 0;
    const prixVenteMarche = parseFloat(document.getElementById('prixVenteMarche').value) || 0;

    const totalAlimentKg = nbSacsConsommes * 50;
    const totalCoutAliment = nbSacsConsommes * costSacAliment;

    const gainPoidsTotalLot = effectifVivant * poidsFinalPkt;
    let ic = 0;
    if (gainPoidsTotalLot > 0) {
        ic = totalAlimentKg / gainPoidsTotalLot;
    }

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
    if (document.getElementById('detailsAlimentation')) {
        document.getElementById('detailsAlimentation').textContent = "Total Aliment: " + totalAlimentKg + " kg (" + nbSacsConsommes + " sacs)";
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
        .catch(error => console.error('Erreur lecture DHT11:', error));
}

function exporterAvisEtPeseesCSV() {
    fetch('/api/historique-pesees')
        .then(response => {
            if (!response.ok) return genererCSVdepuisTableau();
            return response.json();
        })
        .then(data => {
            if (data && Array.isArray(data)) telechargerCSVFromJSON(data);
        })
        .catch(error => {
            console.warn('Génération depuis le tableau HTML...', error);
            genererCSVdepuisTableau();
        });
}

function genererCSVdepuisTableau() {
    const table = document.getElementById("tableau");
    if (!table) {
        alert("Aucun tableau de données disponible.");
        return;
    }

    let csvContent = "\uFEFF"; 
    const rows = table.querySelectorAll("tr");

    rows.forEach((row) => {
        const cols = row.querySelectorAll("th, td");
        const rowData = [];
        cols.forEach((col) => {
            let text = col.innerText.replace(/"/g, '""').trim();
            rowData.push(`"${text}"`);
        });
        if (rowData.length > 0) csvContent += rowData.join(";") + "\n";
    });

    declencherTelechargement(csvContent, "historique_pesees_elevage.csv");
}

function telechargerCSVFromJSON(dataJSON) {
    let csvContent = "\uFEFF";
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

// ================= GESTION WI-FI, AP & OTA =================

function ouvrirModalWifi() {
    document.getElementById('modalWifi').style.display = 'block';
}

function fermerModalWifi() {
    document.getElementById('modalWifi').style.display = 'none';
}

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
            setTimeout(() => fermerModalWifi(), 3000);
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
            setTimeout(() => location.reload(), 5000);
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

// ================= INITIALISATION UNIQUE DE LA PAGE =================

document.addEventListener('DOMContentLoaded', () => {
    // Initialisation des graphiques Chart.js
    initChart();
    initPieChart();
    
    // Calculs initiaux
    calculerRentabiliteEtIC();

    // Appels d'API
    if (document.getElementById('bande')) {
        fetchStats();
    }

    if (document.getElementById('moyen')) {
        fetchPoidsData();
        setInterval(fetchPoidsData, 3000);
    }

    if (document.getElementById('temp-val')) {
        fetchDHTData();
        setInterval(fetchDHTData, 3000);
    }
});