console.log("Le fichier api.js est bien chargé !");

async function loadMatches() {
    const container = document.getElementById('matches-container');
    if (!container) return; 

    try {
        const response = await fetch('/api/matchs');
        const matchs = await response.json();
        
        if (matchs.length === 0) {
            container.innerHTML = "<p style='color: white; text-align: center;'>Aucun match en cours.</p>";
            return;
        }

        container.innerHTML = matchs.map(m => `
            <tr>
                <td style="font-size: 0.8em; color: gray;">
                     ${m.Competition ? m.Competition.nom : 'Amical'} 
                </td>
                <td>${m.homeTeam} ${m.homeScore} - ${m.awayScore} ${m.awayTeam}</td>
            </tr>
            <div class="match-card" style="border: 1px solid #333; margin: 10px; padding: 15px; background: #1a1a1a; border-radius: 8px;">
                <div style="display: flex; justify-content: space-between; align-items: center; color: white;">
                    <span style="flex: 1; text-align: right;">${m.homeTeam}</span>
                    <span style="flex: 0 0 100px; text-align: center; font-size: 1.5em; font-weight: bold; color: #00ff00;">
                        ${m.homeScore} - ${m.awayScore}
                    </span>
                    <span style="flex: 1; text-align: left;">${m.awayTeam}</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error("Erreur chargement Match.html:", error);
    }
}

async function loadAdminTeams() {
    const tableBody = document.getElementById('admin-teams-table');
    
    // Sécurité : on arrête la fonction si on n'est pas sur la bonne page
    if (!tableBody) return;

    try {
        // 1. Appel au serveur pour récupérer les équipes
        const response = await fetch('/api/teams');
        const teams = await response.json();

        // 2. Génération du HTML pour chaque ligne du tableau
        tableBody.innerHTML = teams.map(t => `
            <tr>
                <td>${t.id}</td>
                <td>
                    <a href="Effectif.html?id=${t.id}" class="team-link" style="color: #e91e63; font-weight: bold; text-decoration: none;">
                        ${t.nom}
                    </a>
                </td>
                <td>${t.ville}</td>
                <td>
                    <button onclick="deleteTeam(${t.id})" class="btn-delete">Supprimer</button>
                </td>
            </tr>
        `).join(''); // .join('') retire les virgules entre les éléments du tableau

    } catch (error) {
        console.error("Erreur lors du chargement des équipes dans l'admin:", error);
    }
}
const addForm = document.getElementById('add-team-form');
if (addForm) {
    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const teamData = {
            nom: document.getElementById('team-nom').value,
            ville: document.getElementById('team-ville').value
        };

        await fetch('/api/teams', { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(teamData)
        });

        if (response.ok) {
           alert("Équipe ajoutée !");
           // IMPORTANT : Cette ligne doit correspondre exactement au nom de ta fonction
           await loadAdminTeams(); 
           // Vider le formulaire
           e.target.reset();
        }
    });
}

async function deleteTeam(id) {
    if (confirm("Supprimer cette équipe ?")) {
        await fetch(`/api/teams/${id}`, { method: 'DELETE' }); 
        loadAdminTeams();
    }
}

async function fillTeamSelects() {
    const homeSelect = document.getElementById('home-team-select');
    const awaySelect = document.getElementById('away-team-select');
    if (!homeSelect || !awaySelect) return;

    const response = await fetch('/api/teams');
    const teams = await response.json();

    const options = teams.map(t => `<option value="${t.nom}">${t.nom}</option>`).join('');
    homeSelect.innerHTML += options;
    awaySelect.innerHTML += options;
}

document.getElementById('add-match-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const matchData = {
        homeTeam: document.getElementById('home-team-select').value,
        awayTeam: document.getElementById('away-team-select').value,
        homeScore: parseInt(document.getElementById('home-score').value),
        awayScore: parseInt(document.getElementById('away-score').value),
        CompetitionId: document.getElementById('match-competition-select').value
    };

    const response = await fetch('/api/matchs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(matchData)
    });

    if (response.ok) {
        alert("Match enregistré !");
        await loadAdminMatches(); 
        if (typeof loadMatches === 'function') await loadMatches(); 
    } 
});

async function loadAdminMatches() {
    const tableBody = document.getElementById('admin-matches-table');
    if (!tableBody) return;

    const response = await fetch('/api/matchs');
    const matchs = await response.json();

    tableBody.innerHTML = matchs.map(m => `
        <tr>
            <td>${m.homeTeam} vs ${m.awayTeam}</td>
            <td>
                <button onclick="changeScore(${m.id}, 'home', -1)">-</button>
                <strong id="score-home-${m.id}">${m.homeScore}</strong>
                <button onclick="changeScore(${m.id}, 'home', 1)">+</button>
                <span> - </span>
                <button onclick="changeScore(${m.id}, 'away', -1)">-</button>
                <strong id="score-away-${m.id}">${m.awayScore}</strong>
                <button onclick="changeScore(${m.id}, 'away', 1)">+</button>
            </td>
            <td>
                <button onclick="deleteMatch(${m.id})" class="btn-delete">Supprimer</button>
            </td>
        </tr>
    `).join('');
}
async function deleteMatch(id) {
    if (confirm("Supprimer ce match définitivement ?")) {
        const response = await fetch(`/api/matchs/${id}`, { 
            method: 'DELETE'
        });

        if (response.ok) {
            loadAdminMatches(); 
        } else {
            alert("Erreur lors de la suppression");
        }
    }
}


async function refreshTeamSelects() {
    const homeSelect = document.getElementById('home-team-select');
    const awaySelect = document.getElementById('away-team-select');
    if (!homeSelect) return;

    const response = await fetch('/api/teams');
    const teams = await response.json();

    const options = teams.map(t => `<option value="${t.nom}">${t.nom}</option>`).join('');
    
    homeSelect.innerHTML = '<option value="">-- Domicile --</option>' + options;
    awaySelect.innerHTML = '<option value="">-- Extérieur --</option>' + options;
}
async function updateScore(id, homeScore, awayScore) {
    await fetch(`/api/matchs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ homeScore, awayScore })
    });
    loadAdminMatches();
}
async function changeScore(id, team, delta) {
    let homeScore = parseInt(document.getElementById(`score-home-${id}`).innerText);
    let awayScore = parseInt(document.getElementById(`score-away-${id}`).innerText);

    if (team === 'home') homeScore = Math.max(0, homeScore + delta);
    if (team === 'away') awayScore = Math.max(0, awayScore + delta);

    await fetch(`/api/matchs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ homeScore, awayScore })
    });

    loadAdminMatches();
}
if (document.getElementById('matches-container')) {
    setInterval(loadMatches, 5000); 
}

async function loadDashboardStats() {
    const teamsCountElement = document.getElementById('total-teams');
    const matchesCountElement = document.getElementById('total-matches');

    if (!teamsCountElement || !matchesCountElement) return;

    try {
        const resTeams = await fetch('/api/teams');
        const teams = await resTeams.json();
        teamsCountElement.innerText = teams.length;

        const resMatches = await fetch('/api/matchs');
        const matchs = await resMatches.json();
        matchesCountElement.innerText = matchs.length;
    } catch (error) {
        console.error("Erreur stats index:", error);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadDashboardStats(); 
    loadMatches();        
    loadAdminMatches();   
    loadAdminTeams();     
    fillTeamSelects(); 
    displayTeams();
    fillPlayerTeamSelect();   
    fillCompetitionSelect();
    loadAdminCompetitions();
    fillStatPlayerSelect();
    fillStatMatchSelect();
    loadTeamEffectif();
    loadAdminStats();
    loadGlobalStats();
    loadTeams();
});

async function displayTeams() {
    const grid = document.getElementById('teams-grid');
    if (!grid) return; 

    try {
        const response = await fetch('/api/teams');
        const teams = await response.json();

        if (teams.length === 0) {
            grid.innerHTML = "<p>Aucune équipe n'est enregistrée pour le moment.</p>";
            return;
        }

        grid.innerHTML = teams.map(t => `
            <div class="team-card">
                <div class="team-logo-placeholder">${t.nom.charAt(0)}</div>
                <h2>${t.nom}</h2>
                <p>📍 ${t.ville}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error("Erreur lors du chargement des équipes :", error);
    }
}
async function fillPlayerTeamSelect() {
    const select = document.getElementById('player-team-select');
    if (!select) return;

    const response = await fetch('/api/teams');
    const teams = await response.json();
    
    select.innerHTML = '<option value="">-- Choisir son Équipe --</option>' + 
        teams.map(t => `<option value="${t.id}">${t.nom}</option>`).join('');
}

// 2. Gérer l'envoi du formulaire joueur
document.getElementById('add-player-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const playerData = {
        nom: document.getElementById('player-name').value,
        poste: document.getElementById('player-post').value,
        numero: parseInt(document.getElementById('player-number').value),
        TeamId: document.getElementById('player-team-select').value // L'ID de l'équipe
    };

    const response = await fetch('/api/players', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(playerData)
    });

    if (response.ok) {
        alert("Joueur ajouté !");
        location.reload();
    }
});
document.getElementById('add-competition-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        nom: document.getElementById('comp-name').value,
        pays: document.getElementById('comp-country').value
    };

    await fetch('/api/competitions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    alert("Compétition créée !");
    location.reload();
});
async function loadTeamEffectif() {
    const params = new URLSearchParams(window.location.search);
    const teamId = params.get('id');
    const container = document.getElementById('players-list');
    const title = document.getElementById('team-name-display');

    if (!teamId || !container) return;

    try {
        // 1. Récupérer les infos de l'équipe (pour le titre)
        const resTeam = await fetch('/api/teams');
        const teams = await resTeam.json();
        const currentTeam = teams.find(t => t.id == teamId);
        if (currentTeam) title.innerText = `Effectif : ${currentTeam.nom}`;

        // 2. Récupérer les joueurs de cette équipe
        const resPlayers = await fetch(`/api/players`);
        const allPlayers = await resPlayers.json();
        
        // Filtrer pour ne garder que ceux de l'équipe actuelle
        const teamPlayers = allPlayers.filter(p => p.TeamId == teamId);

        if (teamPlayers.length === 0) {
            container.innerHTML = "<p>Aucun joueur enregistré pour cette équipe.</p>";
            return;
        }

        container.innerHTML = teamPlayers.map(p => `
            <div class="player-card">
                <div class="player-number">#${p.numero}</div>
                <div class="player-info">
                    <strong>${p.nom}</strong>
                    <span>${p.poste}</span>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error("Erreur effectif:", err);
    }
}
// 1. Enregistrer une compétition
document.getElementById('add-competition-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        nom: document.getElementById('comp-name').value,
        pays: document.getElementById('comp-country').value
    };

    const response = await fetch('/api/competitions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (response.ok) {
        alert("Compétition créée !");
        loadAdminCompetitions();
        e.target.reset();
    }
});

// 2. Charger les compétitions dans le tableau
async function loadAdminCompetitions() {
    const tableBody = document.getElementById('admin-comps-table');
    if (!tableBody) return;

    const res = await fetch('/api/competitions');
    const comps = await res.json();

    tableBody.innerHTML = comps.map(c => `
        <tr>
           <td>${c.id}</td>
           <td><strong>${c.nom}</strong></td>
           <td>${c.pays}</td>
           <td>
               <button onclick="deleteCompetition(${c.id})" class="btn-delete">Supprimer</button>
           </td>
        </tr>
    `).join('');
}
async function fillCompetitionSelect() {
    const select = document.getElementById('match-competition-select');
    if (!select) return;

    const res = await fetch('/api/competitions');
    const comps = await res.json();
    
    select.innerHTML = '<option value="">-- Sélectionner la Compétition --</option>' + 
        comps.map(c => `<option value="${c.id}">${c.nom}</option>`).join('');
}
async function deleteCompetition(id) {
    if (confirm("Voulez-vous vraiment supprimer cette compétition ?")) {
        await fetch(`/api/competitions/${id}`, { method: 'DELETE' });
        loadAdminCompetitions(); // On rafraîchit le tableau
    }
}
// 1. Remplir la liste des matchs
async function fillStatMatchSelect() {
    const select = document.getElementById('stat-match-select');
    if (!select) return;
    try {
        const res = await fetch('/api/matchs');
        if (!res.ok) throw new Error("Erreur serveur"); // Sécurité
        const matches = await res.json();
        
        select.innerHTML = '<option value="">-- Choisir le Match --</option>' + 
            matches.map(m => `<option value="${m.id}">${m.homeTeam} vs ${m.awayTeam}</option>`).join('');
    } catch (err) {
        console.error("Impossible de charger les matchs dans la liste:", err);
    }
}

// 2. Quand on choisit un match, on charge tous les joueurs (simplifié)
async function fillStatPlayerSelect() {
    const select = document.getElementById('stat-player-select');
    if (!select) return;
    const res = await fetch('/api/players');
    const players = await res.json();
    select.innerHTML = '<option value="">-- Choisir le Joueur --</option>' + 
        players.map(p => `<option value="${p.id}">${p.nom} (${p.poste})</option>`).join('');
}

// 3. Envoi de la statistique au serveur
document.getElementById('add-stat-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        MatchId: document.getElementById('stat-match-select').value,
        PlayerId: document.getElementById('stat-player-select').value,
        type: document.getElementById('stat-type').value,
        minute: document.getElementById('stat-minute').value
    };

    await fetch('/api/statistics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    alert("Statistique enregistrée !");
});
// 1. Charger et afficher les statistiques
async function loadAdminStats() {
    const tableBody = document.getElementById('admin-stats-table');
    if (!tableBody) return;

    try {
        const response = await fetch('/api/statistics');
        const stats = await response.json();

        tableBody.innerHTML = stats.map(s => {
            // On vérifie chaque donnée pour éviter le "undefined"
            const matchName = s.Match ? `${s.Match.homeTeam} vs ${s.Match.awayTeam}` : 'Match inconnu';
            const playerName = s.Player ? s.Player.nom : 'Joueur inconnu';
            const actionType = s.type || "Action"; // Vérifie si c'est .type ou .action dans ton modèle
            const minute = s.minute || "?";

            return `
                <tr>
                    <td>${matchName}</td>
                    <td>${playerName}</td>
                    <td>${actionType}</td>
                    <td>${minute}'</td>
                    <td>
                        <button onclick="deleteStat(${s.id})" class="btn-delete">Supprimer</button>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        console.error("Erreur d'affichage des stats:", error);
    }
}

// 2. Supprimer une statistique
async function deleteStat(id) {
    if (confirm("Supprimer cet événement ?")) {
        const response = await fetch(`/api/statistics/${id}`, { method: 'DELETE' });
        if (response.ok) {
            loadAdminStats(); // Rafraîchir le tableau
        }
    }
}
async function loadGlobalStats() {
    const tableBody = document.getElementById('stats-global-table');
    if (!tableBody) return;

    try {
        // 1. On récupère les stats et les joueurs
        const statsRes = await fetch('/api/statistics');
        const playersRes = await fetch('/api/players');
        const teamsRes = await fetch('/api/teams');
        
        const stats = await statsRes.json();
        const players = await playersRes.json();
        const teams = await teamsRes.json();
        console.log("Liste des joueurs avec teams :", players);

        // 2. On prépare un tableau pour cumuler les données
        const results = players.map(player => {
            // On filtre les événements pour ce joueur précis
            const playerEvents = stats.filter(s => s.PlayerId === player.id);
            
            return {
                nom: player.nom,
                equipeNom: player.Team ? player.Team.nom : "Sans équipe", 
                buts: playerEvents.filter(e => e.type === 'But').length,
                jaunes: playerEvents.filter(e => e.type === 'Carton Jaune').length,
                rouges: playerEvents.filter(e => e.type === 'Carton Rouge').length
            };
        });

        // 3. Tri par nombre de buts (décroissant)
        results.sort((a, b) => b.buts - a.buts);

        // 4. Affichage
        tableBody.innerHTML = results.map(r => `
            <tr>
                <td><strong>${r.nom}</strong></td>
                <td>${r.equipeNom}</td>
                <td>${r.buts}</td>
                <td>${r.jaunes}</td>
                <td>${r.rouges}</td>
            </tr>
        `).join('');

    } catch (error) {
        console.error("Erreur lors du calcul des statistiques:", error);
    }
}
async function loadTeams() {
    // 1. On cherche les deux conteneurs possibles
    const adminTable = document.getElementById('admin-teams-table');
    const publicContainer = document.getElementById('teams-container');

    try {
        const response = await fetch('/api/teams');
        const teams = await response.json();

        // CAS ADMIN : Si on est sur admin.html
        if (adminTable) {
            adminTable.innerHTML = teams.map(t => `
                <tr>
                    <td>${t.id}</td>
                    <td><a href="Effectif.html?id=${t.id}" class="team-link">${t.nom}</a></td>
                    <td>${t.ville}</td>
                    <td><button onclick="deleteTeam(${t.id})" class="btn-delete">Supprimer</button></td>
                </tr>
            `).join('');
        }

        // CAS PUBLIC : Si on est sur team.html
        if (publicContainer) {
            publicContainer.innerHTML = teams.map(t => `
                <div class="team-card">
                    <h3><a href="Effectif.html?id=${t.id}">${t.nom}</a></h3>
                    <p>📍 ${t.ville}</p>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error("Erreur lors du chargement des équipes:", error);
    }
}