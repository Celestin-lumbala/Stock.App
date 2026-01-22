// Backend Server for Stock-App

const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'stock_app',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'stock-app-secret-key-2026';

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Accès non autorisé' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Token invalide' });
        }
        req.user = user;
        next();
    });
};

// Admin authentication middleware
const authenticateAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Accès administrateur requis' });
    }
    next();
};

// Routes

// Authentication Routes
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Check admin credentials
        if (username === 'innovatech' && password === 'innovatech2026') {
            const token = jwt.sign(
                { username, role: 'admin' },
                JWT_SECRET,
                { expiresIn: '24h' }
            );

            return res.json({
                success: true,
                token,
                user: { username, role: 'admin' }
            });
        }

        // Check user in database
        const [users] = await pool.execute(
            'SELECT * FROM utilisateurs WHERE email = ?',
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Identifiants incorrects' });
        }

        const user = users[0];
        
        // In production, use bcrypt.compare for hashed passwords
        const isValid = password === 'user123'; // Default password for testing

        if (!isValid) {
            return res.status(401).json({ error: 'Identifiants incorrects' });
        }

        // Update last login
        await pool.execute(
            'UPDATE utilisateurs SET last_login = NOW() WHERE id = ?',
            [user.id]
        );

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                nom: user.nom,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Stocks Routes
app.get('/api/stocks', async (req, res) => {
    try {
        const [stocks] = await pool.execute(`
            SELECT s.*, c.nom as categorie_nom 
            FROM stocks s 
            LEFT JOIN categories c ON s.categorie_id = c.id 
            ORDER BY s.created_at DESC
        `);
        res.json(stocks);
    } catch (error) {
        console.error('Error fetching stocks:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.post('/api/stocks', authenticateToken, authenticateAdmin, async (req, res) => {
    try {
        const { nom, quantite, prix_usd, categorie_id, qualite, photo_url } = req.body;

        const [result] = await pool.execute(
            `INSERT INTO stocks (nom, quantite, prix_usd, categorie_id, qualite, photo_url) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [nom, quantite, prix_usd, categorie_id, qualite, photo_url]
        );

        const [newStock] = await pool.execute(
            'SELECT s.*, c.nom as categorie_nom FROM stocks s LEFT JOIN categories c ON s.categorie_id = c.id WHERE s.id = ?',
            [result.insertId]
        );

        res.status(201).json(newStock[0]);
    } catch (error) {
        console.error('Error creating stock:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.put('/api/stocks/:id', authenticateToken, authenticateAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { nom, quantite, prix_usd, categorie_id, qualite, photo_url } = req.body;

        await pool.execute(
            `UPDATE stocks 
             SET nom = ?, quantite = ?, prix_usd = ?, categorie_id = ?, qualite = ?, photo_url = ?, updated_at = NOW() 
             WHERE id = ?`,
            [nom, quantite, prix_usd, categorie_id, qualite, photo_url, id]
        );

        const [updatedStock] = await pool.execute(
            'SELECT s.*, c.nom as categorie_nom FROM stocks s LEFT JOIN categories c ON s.categorie_id = c.id WHERE s.id = ?',
            [id]
        );

        res.json(updatedStock[0]);
    } catch (error) {
        console.error('Error updating stock:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.delete('/api/stocks/:id', authenticateToken, authenticateAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        await pool.execute('DELETE FROM stocks WHERE id = ?', [id]);
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting stock:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Categories Routes
app.get('/api/categories', async (req, res) => {
    try {
        const [categories] = await pool.execute(`
            SELECT c.*, COUNT(s.id) as stock_count 
            FROM categories c 
            LEFT JOIN stocks s ON c.id = s.categorie_id 
            GROUP BY c.id 
            ORDER BY c.nom
        `);
        res.json(categories);
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.post('/api/categories', authenticateToken, authenticateAdmin, async (req, res) => {
    try {
        const { nom, description } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO categories (nom, description) VALUES (?, ?)',
            [nom, description]
        );
        res.status(201).json({ id: result.insertId, nom, description });
    } catch (error) {
        console.error('Error creating category:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Sales Routes
app.get('/api/sales/today', authenticateToken, async (req, res) => {
    try {
        const [sales] = await pool.execute(`
            SELECT v.*, s.nom as stock_nom, s.prix_usd, u.nom as utilisateur_nom
            FROM ventes_jour v
            JOIN stocks s ON v.stock_id = s.id
            JOIN utilisateurs u ON v.utilisateur_id = u.id
            WHERE date_vente = CURDATE()
            ORDER BY v.heure_vente DESC
        `);
        res.json(sales);
    } catch (error) {
        console.error('Error fetching today sales:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.post('/api/sales', authenticateToken, async (req, res) => {
    try {
        const { stock_id, quantite, utilisateur_id } = req.body;

        // Get stock price
        const [stocks] = await pool.execute(
            'SELECT prix_usd, quantite FROM stocks WHERE id = ?',
            [stock_id]
        );

        if (stocks.length === 0) {
            return res.status(404).json({ error: 'Stock non trouvé' });
        }

        const stock = stocks[0];
        const prix_unitaire_usd = stock.prix_usd;
        const montant_total_usd = prix_unitaire_usd * quantite;

        // Get exchange rate
        const [rates] = await pool.execute(
            'SELECT usd_to_fc FROM taux_change ORDER BY updated_at DESC LIMIT 1'
        );
        const exchangeRate = rates[0]?.usd_to_fc || 2300;
        const montant_total_fc = montant_total_usd * exchangeRate;

        // Create sale
        const [result] = await pool.execute(
            `INSERT INTO ventes_jour 
             (stock_id, utilisateur_id, quantite, prix_unitaire_usd, montant_total_usd, montant_total_fc, date_vente, heure_vente, status) 
             VALUES (?, ?, ?, ?, ?, ?, CURDATE(), CURTIME(), 'en_attente')`,
            [stock_id, utilisateur_id, quantite, prix_unitaire_usd, montant_total_usd, montant_total_fc]
        );

        // Update stock quantity
        await pool.execute(
            'UPDATE stocks SET quantite = quantite - ? WHERE id = ?',
            [quantite, stock_id]
        );

        res.status(201).json({
            id: result.insertId,
            success: true,
            message: 'Vente enregistrée avec succès'
        });
    } catch (error) {
        console.error('Error creating sale:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Exchange Rate Routes
app.get('/api/exchange-rate', async (req, res) => {
    try {
        const [rates] = await pool.execute(
            'SELECT usd_to_fc, updated_at FROM taux_change ORDER BY updated_at DESC LIMIT 1'
        );
        res.json(rates[0] || { usd_to_fc: 2300, updated_at: new Date() });
    } catch (error) {
        console.error('Error fetching exchange rate:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

app.put('/api/exchange-rate', authenticateToken, authenticateAdmin, async (req, res) => {
    try {
        const { usd_to_fc } = req.body;
        await pool.execute(
            'INSERT INTO taux_change (usd_to_fc) VALUES (?)',
            [usd_to_fc]
        );
        res.json({ success: true, message: 'Taux mis à jour avec succès' });
    } catch (error) {
        console.error('Error updating exchange rate:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Dashboard Statistics
app.get('/api/dashboard/stats', authenticateToken, authenticateAdmin, async (req, res) => {
    try {
        // Today's sales
        const [todaySales] = await pool.execute(`
            SELECT COALESCE(SUM(montant_total_usd), 0) as total_usd,
                   COALESCE(SUM(montant_total_fc), 0) as total_fc
            FROM ventes_jour 
            WHERE date_vente = CURDATE() AND status = 'valide'
        `);

        // Weekly sales
        const [weekSales] = await pool.execute(`
            SELECT COALESCE(SUM(montant_total_usd), 0) as total_usd,
                   COALESCE(SUM(montant_total_fc), 0) as total_fc
            FROM ventes_jour 
            WHERE YEARWEEK(date_vente, 1) = YEARWEEK(CURDATE(), 1) 
            AND status = 'valide'
        `);

        // Monthly sales
        const [monthSales] = await pool.execute(`
            SELECT COALESCE(SUM(montant_total_usd), 0) as total_usd,
                   COALESCE(SUM(montant_total_fc), 0) as total_fc
            FROM ventes_jour 
            WHERE MONTH(date_vente) = MONTH(CURDATE()) 
            AND YEAR(date_vente) = YEAR(CURDATE()) 
            AND status = 'valide'
        `);

        // Total stocks
        const [totalStocks] = await pool.execute(`
            SELECT COUNT(*) as count, COALESCE(SUM(quantite), 0) as total_quantity
            FROM stocks
        `);

        // Recent sales chart data
        const [salesChart] = await pool.execute(`
            SELECT DATE(date_vente) as date, 
                   COALESCE(SUM(montant_total_usd), 0) as total_usd
            FROM ventes_jour 
            WHERE date_vente >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
            AND status = 'valide'
            GROUP BY DATE(date_vente)
            ORDER BY date
        `);

        // Category distribution
        const [categoryDist] = await pool.execute(`
            SELECT c.nom, COUNT(s.id) as count
            FROM categories c
            LEFT JOIN stocks s ON c.id = s.categorie_id
            GROUP BY c.id, c.nom
            ORDER BY count DESC
        `);

        res.json({
            today: todaySales[0],
            week: weekSales[0],
            month: monthSales[0],
            stocks: totalStocks[0],
            salesChart,
            categoryDist
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Users Routes
app.get('/api/users', authenticateToken, authenticateAdmin, async (req, res) => {
    try {
        const [users] = await pool.execute(`
            SELECT id, nom, email, role, created_at, last_login
            FROM utilisateurs
            ORDER BY created_at DESC
        `);
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api`);
});