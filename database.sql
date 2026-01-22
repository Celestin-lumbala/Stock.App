-- Création de la base de données
CREATE DATABASE IF NOT EXISTS stock_app;
USE stock_app;

-- Table administrateur
CREATE TABLE IF NOT EXISTS administrateur (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



-- Table catégories
CREATE TABLE IF NOT EXISTS categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table stocks
CREATE TABLE IF NOT EXISTS stocks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(255) NOT NULL,
    quantite INT NOT NULL DEFAULT 0,
    prix_usd DECIMAL(10,2) NOT NULL,
    categorie_id INT,
    qualite ENUM('nouveau', 'bon', 'moyen', 'bas') DEFAULT 'bon',
    photo_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Table taux_change
CREATE TABLE IF NOT EXISTS taux_change (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usd_to_fc DECIMAL(10,2) NOT NULL DEFAULT 2300.00,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table ventes_jour
CREATE TABLE IF NOT EXISTS ventes_jour (
    id INT PRIMARY KEY AUTO_INCREMENT,
    stock_id INT NOT NULL,
    utilisateur_id INT NOT NULL,
    quantite INT NOT NULL,
    prix_unitaire_usd DECIMAL(10,2) NOT NULL,
    montant_total_usd DECIMAL(10,2) NOT NULL,
    montant_total_fc DECIMAL(10,2) NOT NULL,
    date_vente DATE NOT NULL,
    heure_vente TIME NOT NULL,
    status ENUM('en_attente', 'valide', 'annule') DEFAULT 'en_attente',
    FOREIGN KEY (stock_id) REFERENCES stocks(id),
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)
);

-- Table ventes_semaine
CREATE TABLE IF NOT EXISTS ventes_semaine (
    id INT PRIMARY KEY AUTO_INCREMENT,
    stock_id INT NOT NULL,
    utilisateur_id INT NOT NULL,
    quantite INT NOT NULL,
    prix_unitaire_usd DECIMAL(10,2) NOT NULL,
    montant_total_usd DECIMAL(10,2) NOT NULL,
    montant_total_fc DECIMAL(10,2) NOT NULL,
    semaine INT NOT NULL,
    annee INT NOT NULL,
    FOREIGN KEY (stock_id) REFERENCES stocks(id),
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)
);

-- Table ventes_mois
CREATE TABLE IF NOT EXISTS ventes_mois (
    id INT PRIMARY KEY AUTO_INCREMENT,
    stock_id INT NOT NULL,
    utilisateur_id INT NOT NULL,
    quantite INT NOT NULL,
    prix_unitaire_usd DECIMAL(10,2) NOT NULL,
    montant_total_usd DECIMAL(10,2) NOT NULL,
    montant_total_fc DECIMAL(10,2) NOT NULL,
    mois INT NOT NULL,
    annee INT NOT NULL,
    FOREIGN KEY (stock_id) REFERENCES stocks(id),
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)
);

-- Insertion des données initiales
-- Administrateur par défaut
INSERT INTO administrateur (username, password) VALUES 
('innovatech', '$2b$10$YourHashedPasswordHere');

-- Taux de change par défaut
INSERT INTO taux_change (usd_to_fc) VALUES (2300.00);

-- Catégories par défaut
INSERT INTO categories (nom, description) VALUES 
('Électronique', 'Appareils électroniques et gadgets'),
('Informatique', 'Ordinateurs, accessoires informatiques'),
('Mobilier', 'Meubles et décoration'),
('Alimentation', 'Produits alimentaires'),
('Vêtements', 'Habits et accessoires vestimentaires');

-- Insertion d'utilisateur de test
INSERT INTO utilisateurs (nom, email, password, role) VALUES 
('Utilisateur Test', 'user@test.com', '$2b$10$YourHashedPasswordHere', 'user'),
('Admin Test', 'admin@test.com', '$2b$10$YourHashedPasswordHere', 'admin');

-- Création des indexes pour optimisation
CREATE INDEX idx_stocks_categorie ON stocks(categorie_id);
CREATE INDEX idx_ventes_date ON ventes_jour(date_vente);
CREATE INDEX idx_ventes_status ON ventes_jour(status);
CREATE INDEX idx_stocks_quantite ON stocks(quantite);