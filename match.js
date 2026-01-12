const params = new URLSearchParams(window.location.search);
const matchId = params.get("id");

const homeTeamEl = document.getElementById("homeTeam");
const awayTeamEl = document.getElementById("awayTeam");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const eventsEl = document.getElementById("events");

let statsChart = null;

async function chargerMatch() {
  const match = await apiGet(`/matches/${matchId}`);

  homeTeamEl.textContent = match.equipeDomicile.nom;
  awayTeamEl.textContent = match.equipeExterieure.nom;
  scoreEl.textContent = `${match.scoreDomicile} - ${match.scoreExterieur}`;
  statusEl.textContent = match.statut;
}

async function chargerStats() {
  const stats = await apiGet(`/matches/${matchId}/stats`);

  const data = {
    labels: ["Possession", "Tirs", "Corners"],
    datasets: [
      {
        label: "Domicile",
        data: [stats.possessionDomicile, stats.tirsDomicile, stats.cornersDomicile]
      },
      {
        label: "Extérieur",
        data: [stats.possessionExterieure, stats.tirsExterieure, stats.cornersExterieure]
      }
    ]
  };

  if (statsChart) {
    statsChart.data = data;
    statsChart.update();
  } else {
    statsChart = new Chart(document.getElementById("statsChart"), {
      type: "bar",
      data: data
    });
  }
}

async function chargerEvenements() {
  const evenements = await apiGet(`/matches/${matchId}/evenements`);
  eventsEl.innerHTML = "";

  evenements.forEach(ev => {
    const li = document.createElement("li");
    li.textContent = `${ev.minute}' - ${ev.typeEvenement} (${ev.joueur.nom})`;
    eventsEl.appendChild(li);
  });
}

function initMatchPage() {
  if (!matchId) return;

  chargerMatch();
  chargerStats();
  chargerEvenements();

  setInterval(() => {
    chargerMatch();
    chargerStats();
  }, 5000); // simulation live
}

initMatchPage();