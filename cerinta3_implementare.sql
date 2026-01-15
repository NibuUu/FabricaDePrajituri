-- ============================================================================
-- CERINTA 3: Implementarea modelului relational folosind SQL
-- Fabrica de Prajituri
-- ============================================================================

-- Activare extensie pentru UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- PARTEA A: Crearea tabelelor si constrangerilor
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tabel: CATEGORII
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS comanda_prajituri CASCADE;
DROP TABLE IF EXISTS angajat_prajituri CASCADE;
DROP TABLE IF EXISTS reteta_ingrediente CASCADE;
DROP TABLE IF EXISTS comenzi CASCADE;
DROP TABLE IF EXISTS retete CASCADE;
DROP TABLE IF EXISTS prajituri CASCADE;
DROP TABLE IF EXISTS ingrediente CASCADE;
DROP TABLE IF EXISTS clienti CASCADE;
DROP TABLE IF EXISTS angajati CASCADE;
DROP TABLE IF EXISTS furnizori CASCADE;
DROP TABLE IF EXISTS categorii CASCADE;

CREATE TABLE categorii (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    denumire VARCHAR(100) NOT NULL,
    descriere TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- Tabel: FURNIZORI
-- ----------------------------------------------------------------------------
CREATE TABLE furnizori (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    denumire VARCHAR(200) NOT NULL,
    cui VARCHAR(20) UNIQUE,
    telefon VARCHAR(15),
    email VARCHAR(255),
    adresa TEXT,
    persoana_contact VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- Tabel: INGREDIENTE
-- ----------------------------------------------------------------------------
CREATE TABLE ingrediente (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    denumire VARCHAR(200) NOT NULL,
    unitate_masura VARCHAR(20) NOT NULL,
    stoc DECIMAL(10,2) DEFAULT 0,
    pret_unitar DECIMAL(10,2),
    furnizor_id UUID REFERENCES furnizori(id),
    data_expirare DATE,
    este_alergen BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- Tabel: PRAJITURI
-- ----------------------------------------------------------------------------
CREATE TABLE prajituri (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    denumire VARCHAR(200) NOT NULL,
    descriere TEXT,
    categorie_id UUID REFERENCES categorii(id),
    pret DECIMAL(10,2) NOT NULL CHECK (pret > 0),
    gramaj INTEGER CHECK (gramaj > 0),
    calorii INTEGER CHECK (calorii >= 0),
    timp_preparare INTEGER,
    este_disponibila BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- Tabel: RETETE
-- ----------------------------------------------------------------------------
CREATE TABLE retete (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prajitura_id UUID UNIQUE NOT NULL REFERENCES prajituri(id) ON DELETE CASCADE,
    instructiuni TEXT,
    timp_preparare INTEGER,
    dificultate VARCHAR(20) CHECK (dificultate IN ('usor', 'mediu', 'dificil', 'expert')),
    numar_portii INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- Tabel: RETETA_INGREDIENTE (relatie N:M intre RETETE si INGREDIENTE)
-- ----------------------------------------------------------------------------
CREATE TABLE reteta_ingrediente (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reteta_id UUID NOT NULL REFERENCES retete(id) ON DELETE CASCADE,
    ingredient_id UUID NOT NULL REFERENCES ingrediente(id),
    cantitate DECIMAL(10,2) NOT NULL CHECK (cantitate > 0),
    unitate_masura VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(reteta_id, ingredient_id)
);

-- ----------------------------------------------------------------------------
-- Tabel: ANGAJATI
-- ----------------------------------------------------------------------------
CREATE TABLE angajati (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cnp VARCHAR(13) UNIQUE NOT NULL,
    nume VARCHAR(100) NOT NULL,
    prenume VARCHAR(100) NOT NULL,
    telefon VARCHAR(15),
    email VARCHAR(255),
    data_angajare DATE DEFAULT CURRENT_DATE,
    functie VARCHAR(50),
    salariu DECIMAL(10,2) CHECK (salariu > 0),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- Tabel: CLIENTI
-- ----------------------------------------------------------------------------
CREATE TABLE clienti (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nume VARCHAR(100) NOT NULL,
    prenume VARCHAR(100) NOT NULL,
    telefon VARCHAR(15),
    email VARCHAR(255),
    adresa TEXT,
    data_inregistrare DATE DEFAULT CURRENT_DATE,
    puncte_fidelitate INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- Tabel: COMENZI
-- ----------------------------------------------------------------------------
CREATE TABLE comenzi (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clienti(id),
    angajat_id UUID REFERENCES angajati(id),
    data_comanda TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_livrare TIMESTAMP,
    adresa_livrare TEXT,
    total DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'noua' CHECK (status IN ('noua', 'in_procesare', 'pregatita', 'livrata', 'anulata')),
    metoda_plata VARCHAR(30) CHECK (metoda_plata IN ('cash', 'card', 'transfer', 'online')),
    observatii TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- Tabel: COMANDA_PRAJITURI (relatie N:M intre COMENZI si PRAJITURI)
-- ----------------------------------------------------------------------------
CREATE TABLE comanda_prajituri (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    comanda_id UUID NOT NULL REFERENCES comenzi(id) ON DELETE CASCADE,
    prajitura_id UUID NOT NULL REFERENCES prajituri(id),
    cantitate INTEGER NOT NULL CHECK (cantitate > 0),
    pret_unitar DECIMAL(10,2),
    subtotal DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(comanda_id, prajitura_id)
);

-- ----------------------------------------------------------------------------
-- Tabel: ANGAJAT_PRAJITURI (relatie N:M intre ANGAJATI si PRAJITURI)
-- ----------------------------------------------------------------------------
CREATE TABLE angajat_prajituri (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    angajat_id UUID NOT NULL REFERENCES angajati(id),
    prajitura_id UUID NOT NULL REFERENCES prajituri(id),
    data_preparare TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    cantitate_preparata INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================================
-- PARTEA B: Inserarea datelor (minim 5 inregistrari per tabel)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Inserare CATEGORII (5 inregistrari)
-- ----------------------------------------------------------------------------
INSERT INTO categorii (id, denumire, descriere) VALUES
('ca111111-1111-1111-1111-111111111111', 'Torturi', 'Torturi festive si pentru ocazii speciale'),
('ca222222-2222-2222-2222-222222222222', 'Prajituri traditionale', 'Prajituri romanesti traditionale'),
('ca333333-3333-3333-3333-333333333333', 'Eclere si Profiterol', 'Prajituri din aluat oparit'),
('ca444444-4444-4444-4444-444444444444', 'Tarte', 'Tarte cu fructe si creme'),
('ca555555-5555-5555-5555-555555555555', 'Miniprajituri', 'Prajituri portionate individual');

-- ----------------------------------------------------------------------------
-- Inserare FURNIZORI (5 inregistrari)
-- ----------------------------------------------------------------------------
INSERT INTO furnizori (id, denumire, cui, telefon, email, adresa, persoana_contact, is_active) VALUES
('f1111111-1111-1111-1111-111111111111', 'Faina Alba SRL', 'RO12345678', '0721111111', 'contact@fainaalba.ro', 'Str. Morii 10, Bucuresti', 'Ion Popescu', TRUE),
('f2222222-2222-2222-2222-222222222222', 'Lactate Premium SA', 'RO23456789', '0722222222', 'comenzi@lactatepremium.ro', 'Str. Vacii 5, Brasov', 'Maria Ionescu', TRUE),
('f3333333-3333-3333-3333-333333333333', 'Fructe Proaspete SRL', 'RO34567890', '0723333333', 'fructe@proaspete.ro', 'Piata Centrala, Cluj', 'Andrei Popa', TRUE),
('f4444444-4444-4444-4444-444444444444', 'Ciocolata Fina Import', 'RO45678901', '0724444444', 'office@ciocolatafina.ro', 'Str. Dulce 20, Timisoara', 'Elena Radu', TRUE),
('f5555555-5555-5555-5555-555555555555', 'Oua de Ferma BIO', 'RO56789012', '0725555555', 'bio@ouadeferma.ro', 'Sat Ferma, Ilfov', 'Gheorghe Marin', FALSE);

-- ----------------------------------------------------------------------------
-- Inserare INGREDIENTE (8 inregistrari)
-- ----------------------------------------------------------------------------
INSERT INTO ingrediente (id, denumire, unitate_masura, stoc, pret_unitar, furnizor_id, data_expirare, este_alergen) VALUES
('1a111111-1111-1111-1111-111111111111', 'Faina alba 000', 'kg', 100.00, 4.50, 'f1111111-1111-1111-1111-111111111111', '2025-06-01', TRUE),
('1a222222-2222-2222-2222-222222222222', 'Zahar', 'kg', 80.00, 5.00, 'f1111111-1111-1111-1111-111111111111', '2026-01-01', FALSE),
('1a333333-3333-3333-3333-333333333333', 'Oua', 'buc', 200.00, 1.20, 'f5555555-5555-5555-5555-555555555555', '2025-02-15', TRUE),
('1a444444-4444-4444-4444-444444444444', 'Lapte', 'litru', 50.00, 6.00, 'f2222222-2222-2222-2222-222222222222', '2025-02-01', TRUE),
('1a555555-5555-5555-5555-555555555555', 'Unt', 'kg', 30.00, 45.00, 'f2222222-2222-2222-2222-222222222222', '2025-03-01', TRUE),
('1a666666-6666-6666-6666-666666666666', 'Ciocolata neagra', 'kg', 20.00, 80.00, 'f4444444-4444-4444-4444-444444444444', '2025-12-01', FALSE),
('1a777777-7777-7777-7777-777777777777', 'Capsuni', 'kg', 15.00, 25.00, 'f3333333-3333-3333-3333-333333333333', '2025-01-25', FALSE),
('1a888888-8888-8888-8888-888888888888', 'Frisca', 'litru', 25.00, 35.00, 'f2222222-2222-2222-2222-222222222222', '2025-02-10', TRUE);

-- ----------------------------------------------------------------------------
-- Inserare PRAJITURI (8 inregistrari)
-- ----------------------------------------------------------------------------
INSERT INTO prajituri (id, denumire, descriere, categorie_id, pret, gramaj, calorii, timp_preparare, este_disponibila) VALUES
('2a111111-1111-1111-1111-111111111111', 'Tort Ciocolata', 'Tort cu 3 blaturi de ciocolata si crema ganache', 'ca111111-1111-1111-1111-111111111111', 180.00, 1200, 450, 180, TRUE),
('2a222222-2222-2222-2222-222222222222', 'Ecler cu vanilie', 'Ecler cu crema de vanilie si glazura de ciocolata', 'ca333333-3333-3333-3333-333333333333', 12.00, 80, 280, 45, TRUE),
('2a333333-3333-3333-3333-333333333333', 'Amandina', 'Prajitura traditionala cu crema de ciocolata si rom', 'ca222222-2222-2222-2222-222222222222', 15.00, 100, 350, 60, TRUE),
('2a444444-4444-4444-4444-444444444444', 'Tarta cu capsuni', 'Tarta cu crema patisiera si capsuni proaspete', 'ca444444-4444-4444-4444-444444444444', 95.00, 800, 320, 90, TRUE),
('2a555555-5555-5555-5555-555555555555', 'Profiterol', 'Profiterol cu inghetata si sos de ciocolata', 'ca333333-3333-3333-3333-333333333333', 18.00, 120, 400, 50, TRUE),
('2a666666-6666-6666-6666-666666666666', 'Tort Red Velvet', 'Tort rosu catifea cu crema de branza', 'ca111111-1111-1111-1111-111111111111', 220.00, 1500, 420, 200, TRUE),
('2a777777-7777-7777-7777-777777777777', 'Savarina', 'Savarina insiropata cu frisca', 'ca222222-2222-2222-2222-222222222222', 10.00, 90, 310, 40, FALSE),
('2a888888-8888-8888-8888-888888888888', 'Mini cheesecake', 'Cheesecake individual cu fructe de padure', 'ca555555-5555-5555-5555-555555555555', 22.00, 100, 380, 30, TRUE);

-- ----------------------------------------------------------------------------
-- Inserare RETETE (5 inregistrari)
-- ----------------------------------------------------------------------------
INSERT INTO retete (id, prajitura_id, instructiuni, timp_preparare, dificultate, numar_portii) VALUES
('3a111111-1111-1111-1111-111111111111', '2a111111-1111-1111-1111-111111111111', 'Se prepara blaturile din faina, oua, zahar si cacao. Se coace la 180C. Se prepara crema ganache din ciocolata si frisca. Se asambleaza tortul.', 180, 'dificil', 12),
('3a222222-2222-2222-2222-222222222222', '2a222222-2222-2222-2222-222222222222', 'Se prepara aluatul oparit. Se formeaza eclere. Se coace. Se umple cu crema de vanilie si se glazureaza.', 45, 'mediu', 20),
('3a333333-3333-3333-3333-333333333333', '2a333333-3333-3333-3333-333333333333', 'Se face blatul din faina si oua. Se prepara crema de ciocolata cu rom. Se taie in patrate.', 60, 'usor', 16),
('3a444444-4444-4444-4444-444444444444', '2a444444-4444-4444-4444-444444444444', 'Se face aluatul fraged. Se coace tarta. Se umple cu crema patisiera si se decoreaza cu capsuni.', 90, 'mediu', 8),
('3a555555-5555-5555-5555-555555555555', '2a555555-5555-5555-5555-555555555555', 'Se prepara aluatul oparit si se formeaza bilute. Se coace si se umple cu inghetata. Se serveste cu sos de ciocolata.', 50, 'mediu', 10);

-- ----------------------------------------------------------------------------
-- Inserare RETETA_INGREDIENTE (12 inregistrari)
-- ----------------------------------------------------------------------------
INSERT INTO reteta_ingrediente (reteta_id, ingredient_id, cantitate, unitate_masura) VALUES
('3a111111-1111-1111-1111-111111111111', '1a111111-1111-1111-1111-111111111111', 0.500, 'kg'),
('3a111111-1111-1111-1111-111111111111', '1a222222-2222-2222-2222-222222222222', 0.400, 'kg'),
('3a111111-1111-1111-1111-111111111111', '1a333333-3333-3333-3333-333333333333', 8, 'buc'),
('3a111111-1111-1111-1111-111111111111', '1a666666-6666-6666-6666-666666666666', 0.300, 'kg'),
('3a111111-1111-1111-1111-111111111111', '1a888888-8888-8888-8888-888888888888', 0.500, 'litru'),
('3a222222-2222-2222-2222-222222222222', '1a111111-1111-1111-1111-111111111111', 0.250, 'kg'),
('3a222222-2222-2222-2222-222222222222', '1a333333-3333-3333-3333-333333333333', 5, 'buc'),
('3a222222-2222-2222-2222-222222222222', '1a555555-5555-5555-5555-555555555555', 0.150, 'kg'),
('3a333333-3333-3333-3333-333333333333', '1a111111-1111-1111-1111-111111111111', 0.300, 'kg'),
('3a333333-3333-3333-3333-333333333333', '1a666666-6666-6666-6666-666666666666', 0.200, 'kg'),
('3a444444-4444-4444-4444-444444444444', '1a777777-7777-7777-7777-777777777777', 0.500, 'kg'),
('3a444444-4444-4444-4444-444444444444', '1a444444-4444-4444-4444-444444444444', 0.300, 'litru');

-- ----------------------------------------------------------------------------
-- Inserare ANGAJATI (6 inregistrari)
-- ----------------------------------------------------------------------------
INSERT INTO angajati (id, cnp, nume, prenume, telefon, email, data_angajare, functie, salariu, is_active) VALUES
('a1111111-1111-1111-1111-111111111111', '1800515123456', 'Munteanu', 'Alexandru', '0731111111', 'alexandru.munteanu@fabrica.ro', '2020-01-15', 'Director', 12000.00, TRUE),
('a2222222-2222-2222-2222-222222222222', '2850620234567', 'Stanescu', 'Maria', '0732222222', 'maria.stanescu@fabrica.ro', '2021-03-01', 'Sef Patiser', 8000.00, TRUE),
('a3333333-3333-3333-3333-333333333333', '1900725345678', 'Dobre', 'Ionut', '0733333333', 'ionut.dobre@fabrica.ro', '2022-06-15', 'Patiser', 5500.00, TRUE),
('a4444444-4444-4444-4444-444444444444', '2950830456789', 'Vasilescu', 'Ana', '0734444444', 'ana.vasilescu@fabrica.ro', '2022-08-01', 'Patiser', 5500.00, TRUE),
('a5555555-5555-5555-5555-555555555555', '1880910567890', 'Florea', 'Mihai', '0735555555', 'mihai.florea@fabrica.ro', '2023-01-10', 'Vanzator', 4000.00, TRUE),
('a6666666-6666-6666-6666-666666666666', '2920115678901', 'Nistor', 'Elena', '0736666666', 'elena.nistor@fabrica.ro', '2019-05-20', 'Patiser', 5000.00, FALSE);

-- ----------------------------------------------------------------------------
-- Inserare CLIENTI (6 inregistrari)
-- ----------------------------------------------------------------------------
INSERT INTO clienti (id, nume, prenume, telefon, email, adresa, data_inregistrare, puncte_fidelitate) VALUES
('c1111111-1111-1111-1111-111111111111', 'Popescu', 'Ion', '0741111111', 'ion.popescu@email.com', 'Str. Florilor 10, Bucuresti', '2023-01-15', 150),
('c2222222-2222-2222-2222-222222222222', 'Ionescu', 'Maria', '0742222222', 'maria.ionescu@email.com', 'Bd. Unirii 25, Bucuresti', '2023-03-20', 280),
('c3333333-3333-3333-3333-333333333333', 'Georgescu', 'Andrei', '0743333333', 'andrei.g@email.com', 'Str. Lalelelor 5, Ploiesti', '2023-06-10', 50),
('c4444444-4444-4444-4444-444444444444', 'Radu', 'Elena', '0744444444', 'elena.radu@email.com', 'Str. Pacii 15, Brasov', '2023-08-05', 420),
('c5555555-5555-5555-5555-555555555555', 'Marin', 'George', '0745555555', 'george.marin@email.com', 'Str. Libertatii 30, Cluj', '2024-01-01', 75),
('c6666666-6666-6666-6666-666666666666', 'Stefan', 'Ioana', '0746666666', 'ioana.stefan@email.com', 'Bd. Eroilor 12, Timisoara', '2024-02-14', 0);

-- ----------------------------------------------------------------------------
-- Inserare COMENZI (7 inregistrari)
-- ----------------------------------------------------------------------------
INSERT INTO comenzi (id, client_id, angajat_id, data_comanda, data_livrare, adresa_livrare, total, status, metoda_plata, observatii) VALUES
('d1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 'a5555555-5555-5555-5555-555555555555', '2024-12-20 10:00:00', '2024-12-20 14:00:00', 'Str. Florilor 10, Bucuresti', 204.00, 'livrata', 'card', 'Livrare la usa'),
('d2222222-2222-2222-2222-222222222222', 'c2222222-2222-2222-2222-222222222222', 'a5555555-5555-5555-5555-555555555555', '2024-12-21 09:30:00', '2024-12-21 12:00:00', 'Bd. Unirii 25, Bucuresti', 315.00, 'livrata', 'cash', NULL),
('d3333333-3333-3333-3333-333333333333', 'c3333333-3333-3333-3333-333333333333', 'a5555555-5555-5555-5555-555555555555', '2024-12-22 14:00:00', NULL, 'Str. Lalelelor 5, Ploiesti', 95.00, 'in_procesare', 'online', 'Surpriza pentru sot'),
('d4444444-4444-4444-4444-444444444444', 'c4444444-4444-4444-4444-444444444444', 'a5555555-5555-5555-5555-555555555555', '2024-12-23 11:00:00', '2024-12-23 16:00:00', 'Str. Pacii 15, Brasov', 440.00, 'livrata', 'transfer', 'Petrecere copii'),
('d5555555-5555-5555-5555-555555555555', 'c5555555-5555-5555-5555-555555555555', NULL, '2024-12-24 08:00:00', NULL, 'Str. Libertatii 30, Cluj', 54.00, 'noua', 'card', NULL),
('d6666666-6666-6666-6666-666666666666', 'c1111111-1111-1111-1111-111111111111', 'a5555555-5555-5555-5555-555555555555', '2024-12-24 15:00:00', NULL, 'Str. Florilor 10, Bucuresti', 180.00, 'pregatita', 'cash', 'Tort aniversare'),
('d7777777-7777-7777-7777-777777777777', 'c6666666-6666-6666-6666-666666666666', NULL, '2024-12-25 10:00:00', NULL, NULL, 0.00, 'anulata', 'online', 'Client a renuntat');

-- ----------------------------------------------------------------------------
-- Inserare COMANDA_PRAJITURI (10 inregistrari)
-- ----------------------------------------------------------------------------
INSERT INTO comanda_prajituri (comanda_id, prajitura_id, cantitate, pret_unitar, subtotal) VALUES
('d1111111-1111-1111-1111-111111111111', '2a111111-1111-1111-1111-111111111111', 1, 180.00, 180.00),
('d1111111-1111-1111-1111-111111111111', '2a222222-2222-2222-2222-222222222222', 2, 12.00, 24.00),
('d2222222-2222-2222-2222-222222222222', '2a666666-6666-6666-6666-666666666666', 1, 220.00, 220.00),
('d2222222-2222-2222-2222-222222222222', '2a444444-4444-4444-4444-444444444444', 1, 95.00, 95.00),
('d3333333-3333-3333-3333-333333333333', '2a444444-4444-4444-4444-444444444444', 1, 95.00, 95.00),
('d4444444-4444-4444-4444-444444444444', '2a666666-6666-6666-6666-666666666666', 2, 220.00, 440.00),
('d5555555-5555-5555-5555-555555555555', '2a222222-2222-2222-2222-222222222222', 2, 12.00, 24.00),
('d5555555-5555-5555-5555-555555555555', '2a333333-3333-3333-3333-333333333333', 2, 15.00, 30.00),
('d6666666-6666-6666-6666-666666666666', '2a111111-1111-1111-1111-111111111111', 1, 180.00, 180.00),
('d4444444-4444-4444-4444-444444444444', '2a888888-8888-8888-8888-888888888888', 5, 22.00, 110.00);

-- ----------------------------------------------------------------------------
-- Inserare ANGAJAT_PRAJITURI (8 inregistrari)
-- ----------------------------------------------------------------------------
INSERT INTO angajat_prajituri (angajat_id, prajitura_id, data_preparare, cantitate_preparata) VALUES
('a3333333-3333-3333-3333-333333333333', '2a111111-1111-1111-1111-111111111111', '2024-12-20 06:00:00', 2),
('a4444444-4444-4444-4444-444444444444', '2a222222-2222-2222-2222-222222222222', '2024-12-20 07:00:00', 20),
('a3333333-3333-3333-3333-333333333333', '2a333333-3333-3333-3333-333333333333', '2024-12-21 06:00:00', 16),
('a4444444-4444-4444-4444-444444444444', '2a444444-4444-4444-4444-444444444444', '2024-12-21 08:00:00', 3),
('a2222222-2222-2222-2222-222222222222', '2a666666-6666-6666-6666-666666666666', '2024-12-22 05:00:00', 3),
('a3333333-3333-3333-3333-333333333333', '2a555555-5555-5555-5555-555555555555', '2024-12-22 07:00:00', 10),
('a4444444-4444-4444-4444-444444444444', '2a888888-8888-8888-8888-888888888888', '2024-12-23 06:00:00', 15),
('a2222222-2222-2222-2222-222222222222', '2a111111-1111-1111-1111-111111111111', '2024-12-24 05:00:00', 1);


-- ============================================================================
-- PARTEA C: Operatii de actualizare si stergere (inclusiv cu subinterogari)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- C1. Exemple simple de UPDATE si DELETE
-- ----------------------------------------------------------------------------

-- UPDATE simplu: Actualizare pret prajitura
UPDATE prajituri
SET pret = pret * 1.10
WHERE denumire = 'Ecler cu vanilie';

-- UPDATE simplu: Actualizare puncte fidelitate client
UPDATE clienti
SET puncte_fidelitate = puncte_fidelitate + 50
WHERE nume = 'Popescu' AND prenume = 'Ion';

-- DELETE simplu: Stergere ingredient expirat (simulare)
-- DELETE FROM ingrediente WHERE data_expirare < CURRENT_DATE;

-- UPDATE simplu: Marcare prajitura ca indisponibila
UPDATE prajituri
SET este_disponibila = FALSE
WHERE denumire = 'Savarina';

-- ----------------------------------------------------------------------------
-- C2. UPDATE cu subinterogare: Actualizare stoc ingrediente folosite
-- ----------------------------------------------------------------------------
-- Scadem stocul de faina pentru toate retetele care o folosesc
UPDATE ingrediente
SET stoc = stoc - 5
WHERE id IN (
    SELECT DISTINCT ri.ingredient_id
    FROM reteta_ingrediente ri
    INNER JOIN ingrediente i ON ri.ingredient_id = i.id
    WHERE i.denumire = 'Faina alba 000'
);

-- ----------------------------------------------------------------------------
-- C3. UPDATE cu subinterogare: Acordare bonus puncte clientilor fideli
-- ----------------------------------------------------------------------------
-- Clientii care au comenzi livrate primesc 10% bonus la puncte
UPDATE clienti
SET puncte_fidelitate = puncte_fidelitate + ROUND(puncte_fidelitate * 0.10)
WHERE id IN (
    SELECT DISTINCT c.client_id
    FROM comenzi c
    WHERE c.status = 'livrata'
      AND c.total > 100
);

-- ----------------------------------------------------------------------------
-- C4. DELETE cu subinterogare: Stergere comenzi anulate fara produse
-- ----------------------------------------------------------------------------
-- Stergem inregistrarile din comanda_prajituri pentru comenzile anulate
DELETE FROM comanda_prajituri
WHERE comanda_id IN (
    SELECT id
    FROM comenzi
    WHERE status = 'anulata'
);

-- ----------------------------------------------------------------------------
-- C5. UPDATE cu subinterogare corelata: Actualizare status comenzi vechi
-- ----------------------------------------------------------------------------
-- Comenzile in procesare de mai mult de 24h devin pregatite (simulare)
UPDATE comenzi
SET status = 'pregatita'
WHERE status = 'in_procesare'
  AND data_comanda < NOW() - INTERVAL '24 hours'
  AND EXISTS (
      SELECT 1
      FROM comanda_prajituri cp
      WHERE cp.comanda_id = comenzi.id
  );
