const express = require('express');
const path = require('path');
const { Sequelize, DataTypes } = require('sequelize');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const sequelize = new Sequelize({ dialect: 'sqlite', storage: 'database.sqlite' });

const Team = sequelize.define('Team', {
    nom: DataTypes.STRING,
    ville: DataTypes.STRING
});

const Match = sequelize.define('Match', {
    homeTeam: DataTypes.STRING,
    awayTeam: DataTypes.STRING,
    homeScore: { type: DataTypes.INTEGER, defaultValue: 0 },
    awayScore: { type: DataTypes.INTEGER, defaultValue: 0 }
});

app.get('/api/teams', async (req, res) => {
    const teams = await Team.findAll();
    res.json(teams);
});

app.post('/api/teams', async (req, res) => {
    const team = await Team.create(req.body);
    res.json(team);
});

app.delete('/api/teams/:id', async (req, res) => {
    await Team.destroy({ where: { id: req.params.id } });
    res.json({ message: "Équipe supprimée" });
});

app.get('/api/matchs', async (req, res) => {
    try {
        // On inclut la compétition pour que l'affichage soit complet
        const matches = await Match.findAll({ include: [Competition] });
        res.json(matches);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/matchs', async (req, res) => {
    try {
        const match = await Match.create(req.body);
        res.status(201).json(match);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/matchs/:id', async (req, res) => {
    try {
        const result = await Match.destroy({ where: { id: req.params.id } });
        if (result > 0) {
            res.json({ message: "Match supprimé" });
        } else {
            res.status(404).json({ error: "Match non trouvé" });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/matchs/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { homeScore, awayScore } = req.body;

        const result = await Match.update(
            { homeScore, awayScore }, 
            { where: { id: id } }
        );

        if (result[0] === 1) {
            res.json({ message: "Score mis à jour avec succès !" });
        } else {
            res.status(404).json({ error: "Match non trouvé" });
        }
    } catch (err) {
        console.error("Erreur PUT:", err);
        res.status(500).json({ error: err.message });
    }
});

sequelize.sync().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 SERVEUR ACTIF : http://localhost:${PORT}`);
        console.log(`Routes disponibles : GET, POST, DELETE sur /api/matchs`);
    });
});

const Competition = sequelize.define('Competition', {
    nom: DataTypes.STRING,
    pays: DataTypes.STRING
});

const Player = sequelize.define('Player', {
    nom: DataTypes.STRING,
    poste: DataTypes.STRING, // ex: Attaquant, Gardien
    numero: DataTypes.INTEGER
});

const Statistic = sequelize.define('Statistic', {
    type: DataTypes.STRING,
    minute: DataTypes.INTEGER
});

// --- DÉFINITION DES RELATIONS (ASSOCIATIONS) ---

// Un joueur appartient à une équipe
Player.belongsTo(Team);
Team.hasMany(Player);

// Un match appartient à une compétition
Match.belongsTo(Competition);
Competition.hasMany(Match);

// Une statistique lie un Joueur à un Match
Statistic.belongsTo(Player);
Statistic.belongsTo(Match);
Player.hasMany(Statistic);
Match.hasMany(Statistic);
// Ajouter une compétition
app.post('/api/competitions', async (req, res) => {
    const comp = await Competition.create(req.body);
    res.json(comp);
});

app.get('/api/players', async (req, res) => {
    try {
        const players = await Player.findAll({ include: [{ model: Team }] });
        res.json(players);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Ajouter un joueur à une équipe spécifique
app.post('/api/players', async (req, res) => {
    // req.body doit contenir { nom, poste, numero, TeamId }
    const player = await Player.create(req.body);
    res.json(player);
});

// Récupérer les joueurs d'une équipe précise
app.get('/api/teams/:id/players', async (req, res) => {
    const players = await Player.findAll({ where: { TeamId: req.params.id } });
    res.json(players);
});
app.get('/api/competitions', async (req, res) => {
    try {
        const comps = await Competition.findAll();
        res.json(comps);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- COPIE CE BLOC DANS server.js ---
app.delete('/api/competitions/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const deleted = await Competition.destroy({ where: { id: id } });
        
        if (deleted) {
            res.json({ message: "Compétition supprimée" });
        } else {
            res.status(404).json({ error: "Compétition non trouvée" });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
app.post('/api/statistics', async (req, res) => {
    const stat = await Statistic.create(req.body);
    res.json(stat);
});

// Route pour voir les buteurs (utile pour le classement des buteurs)
app.get('/api/statistics', async (req, res) => {
    const stats = await Statistic.findAll({ include: [Player, Match] });
    res.json(stats);
});
app.delete('/api/statistics/:id', async (req, res) => {
    try {
        await Statistic.destroy({ where: { id: req.params.id } });
        res.json({ message: "Statistique supprimée" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});