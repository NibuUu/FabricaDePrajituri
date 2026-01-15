-- ============================================================================
-- CERINTA 5: Interogari SQL
-- Fabrica de Prajituri
-- ============================================================================

-- ============================================================================
-- PARTEA A: Interogari cu operatii de jonctiune (minim 4: INNER JOIN + OUTER JOIN)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- A1. INNER JOIN: Lista prajiturilor cu categoriile si retetele lor
-- ----------------------------------------------------------------------------
SELECT
    p.denumire AS prajitura,
    p.pret,
    p.gramaj,
    c.denumire AS categorie,
    r.dificultate,
    r.timp_preparare AS timp_min,
    r.numar_portii
FROM prajituri p
INNER JOIN categorii c ON p.categorie_id = c.id
INNER JOIN retete r ON p.id = r.prajitura_id
WHERE p.este_disponibila = TRUE
ORDER BY c.denumire, p.denumire;

-- ----------------------------------------------------------------------------
-- A2. INNER JOIN: Detalii comenzi cu clienti, angajati si prajituri comandate
-- ----------------------------------------------------------------------------
SELECT
    cmd.id AS comanda_id,
    cl.nume || ' ' || cl.prenume AS client,
    cl.telefon,
    a.nume || ' ' || a.prenume AS procesat_de,
    p.denumire AS prajitura,
    cp.cantitate,
    cp.subtotal,
    cmd.status,
    cmd.data_comanda
FROM comenzi cmd
INNER JOIN clienti cl ON cmd.client_id = cl.id
INNER JOIN angajati a ON cmd.angajat_id = a.id
INNER JOIN comanda_prajituri cp ON cmd.id = cp.comanda_id
INNER JOIN prajituri p ON cp.prajitura_id = p.id
ORDER BY cmd.data_comanda DESC, p.denumire;

-- ----------------------------------------------------------------------------
-- A3. LEFT OUTER JOIN: Toate prajiturile cu retetele lor (inclusiv cele fara reteta)
-- ----------------------------------------------------------------------------
SELECT
    p.denumire AS prajitura,
    p.pret,
    p.este_disponibila,
    r.dificultate,
    r.instructiuni,
    CASE
        WHEN r.id IS NULL THEN 'Fara reteta definita'
        ELSE 'Reteta disponibila'
    END AS status_reteta
FROM prajituri p
LEFT JOIN retete r ON p.id = r.prajitura_id
ORDER BY p.denumire;

-- ----------------------------------------------------------------------------
-- A4. RIGHT OUTER JOIN: Toti furnizorii cu ingredientele livrate (inclusiv cei fara livrari)
-- ----------------------------------------------------------------------------
SELECT
    f.denumire AS furnizor,
    f.persoana_contact,
    f.is_active AS furnizor_activ,
    i.denumire AS ingredient,
    i.stoc,
    i.pret_unitar
FROM ingrediente i
RIGHT JOIN furnizori f ON i.furnizor_id = f.id
ORDER BY f.denumire, i.denumire;

-- ----------------------------------------------------------------------------
-- A5. FULL OUTER JOIN: Toti clientii si toate comenzile lor
-- ----------------------------------------------------------------------------
SELECT
    cl.nume || ' ' || cl.prenume AS client,
    cl.puncte_fidelitate,
    cmd.id AS comanda_id,
    cmd.total,
    cmd.status,
    cmd.data_comanda
FROM clienti cl
FULL OUTER JOIN comenzi cmd ON cl.id = cmd.client_id
ORDER BY cl.nume, cmd.data_comanda;


-- ============================================================================
-- PARTEA B: Interogari cu functii de agregare si GROUP BY (minim 4)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- B1. Numarul de prajituri per categorie si statistici preturi
-- ----------------------------------------------------------------------------
SELECT
    c.denumire AS categorie,
    COUNT(p.id) AS numar_prajituri,
    COUNT(CASE WHEN p.este_disponibila = TRUE THEN 1 END) AS disponibile,
    MIN(p.pret) AS pret_minim,
    MAX(p.pret) AS pret_maxim,
    ROUND(AVG(p.pret), 2) AS pret_mediu,
    SUM(p.gramaj) AS gramaj_total
FROM categorii c
LEFT JOIN prajituri p ON c.id = p.categorie_id
GROUP BY c.id, c.denumire
ORDER BY numar_prajituri DESC;

-- ----------------------------------------------------------------------------
-- B2. Statistici vanzari per client
-- ----------------------------------------------------------------------------
SELECT
    cl.nume || ' ' || cl.prenume AS client,
    cl.puncte_fidelitate,
    COUNT(cmd.id) AS numar_comenzi,
    COUNT(CASE WHEN cmd.status = 'livrata' THEN 1 END) AS comenzi_livrate,
    SUM(cmd.total) AS total_cumparat,
    ROUND(AVG(cmd.total), 2) AS valoare_medie_comanda,
    MIN(cmd.data_comanda) AS prima_comanda,
    MAX(cmd.data_comanda) AS ultima_comanda
FROM clienti cl
LEFT JOIN comenzi cmd ON cl.id = cmd.client_id
GROUP BY cl.id, cl.nume, cl.prenume, cl.puncte_fidelitate
HAVING COUNT(cmd.id) > 0
ORDER BY total_cumparat DESC;

-- ----------------------------------------------------------------------------
-- B3. Statistici ingrediente per furnizor
-- ----------------------------------------------------------------------------
SELECT
    f.denumire AS furnizor,
    f.is_active,
    COUNT(i.id) AS numar_ingrediente,
    COUNT(CASE WHEN i.este_alergen = TRUE THEN 1 END) AS ingrediente_alergene,
    SUM(i.stoc) AS stoc_total,
    SUM(i.stoc * i.pret_unitar) AS valoare_stoc,
    MIN(i.data_expirare) AS prima_expirare
FROM furnizori f
LEFT JOIN ingrediente i ON f.id = i.furnizor_id
GROUP BY f.id, f.denumire, f.is_active
ORDER BY valoare_stoc DESC NULLS LAST;

-- ----------------------------------------------------------------------------
-- B4. Top prajituri dupa numarul de comenzi
-- ----------------------------------------------------------------------------
SELECT
    p.denumire AS prajitura,
    c.denumire AS categorie,
    p.pret,
    COUNT(cp.id) AS numar_comenzi,
    SUM(cp.cantitate) AS cantitate_totala_vanduta,
    SUM(cp.subtotal) AS venit_total,
    ROUND(AVG(cp.cantitate), 2) AS cantitate_medie_per_comanda
FROM prajituri p
LEFT JOIN categorii c ON p.categorie_id = c.id
LEFT JOIN comanda_prajituri cp ON p.id = cp.prajitura_id
GROUP BY p.id, p.denumire, c.denumire, p.pret
ORDER BY cantitate_totala_vanduta DESC NULLS LAST;

-- ----------------------------------------------------------------------------
-- B5. Activitatea angajatilor - prajituri preparate
-- ----------------------------------------------------------------------------
SELECT
    a.nume || ' ' || a.prenume AS angajat,
    a.functie,
    COUNT(ap.id) AS sesiuni_preparare,
    SUM(ap.cantitate_preparata) AS total_prajituri_preparate,
    COUNT(DISTINCT ap.prajitura_id) AS tipuri_prajituri,
    MIN(ap.data_preparare) AS prima_preparare,
    MAX(ap.data_preparare) AS ultima_preparare
FROM angajati a
LEFT JOIN angajat_prajituri ap ON a.id = ap.angajat_id
WHERE a.is_active = TRUE
GROUP BY a.id, a.nume, a.prenume, a.functie
ORDER BY total_prajituri_preparate DESC NULLS LAST;


-- ============================================================================
-- PARTEA C: Subinterogari (minim 4 cu IN, ANY, EXISTS, etc.)
-- ============================================================================

-- ============================================================================
-- C.i. Subinterogari CORELATE (minim 3 tabele implicate)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- C1. EXISTS corelat: Prajiturile care contin ingrediente alergene
-- (3 tabele: prajituri, retete, reteta_ingrediente, ingrediente)
-- ----------------------------------------------------------------------------
SELECT
    p.denumire AS prajitura,
    p.pret,
    c.denumire AS categorie
FROM prajituri p
INNER JOIN categorii c ON p.categorie_id = c.id
WHERE EXISTS (
    SELECT 1
    FROM retete r
    INNER JOIN reteta_ingrediente ri ON r.id = ri.reteta_id
    INNER JOIN ingrediente i ON ri.ingredient_id = i.id
    WHERE r.prajitura_id = p.id
      AND i.este_alergen = TRUE
);

-- ----------------------------------------------------------------------------
-- C2. Subinterogare corelata cu comparatie: Clientii cu comenzi peste media
-- (3 tabele: clienti, comenzi, comanda_prajituri)
-- ----------------------------------------------------------------------------
SELECT
    cl.nume || ' ' || cl.prenume AS client,
    cl.email,
    (SELECT COUNT(*) FROM comenzi cmd WHERE cmd.client_id = cl.id) AS numar_comenzi,
    (SELECT SUM(total) FROM comenzi cmd WHERE cmd.client_id = cl.id) AS total_comenzi
FROM clienti cl
WHERE (
    SELECT SUM(cmd.total)
    FROM comenzi cmd
    WHERE cmd.client_id = cl.id
) > (
    SELECT AVG(total_per_client)
    FROM (
        SELECT SUM(total) as total_per_client
        FROM comenzi
        GROUP BY client_id
    ) subq
);

-- ----------------------------------------------------------------------------
-- C3. NOT EXISTS corelat: Ingredientele care nu sunt folosite in nicio reteta
-- (3 tabele: ingrediente, reteta_ingrediente, retete)
-- ----------------------------------------------------------------------------
SELECT
    i.denumire AS ingredient,
    i.unitate_masura,
    i.stoc,
    i.pret_unitar,
    f.denumire AS furnizor
FROM ingrediente i
LEFT JOIN furnizori f ON i.furnizor_id = f.id
WHERE NOT EXISTS (
    SELECT 1
    FROM reteta_ingrediente ri
    INNER JOIN retete r ON ri.reteta_id = r.id
    WHERE ri.ingredient_id = i.id
);


-- ============================================================================
-- C.ii. Subinterogari NECORELATE (minim 3 tabele implicate)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- C4. IN necorelat: Comenzile care contin prajituri din categoria "Torturi"
-- (4 tabele: comenzi, comanda_prajituri, prajituri, categorii)
-- ----------------------------------------------------------------------------
SELECT DISTINCT
    cmd.id AS comanda_id,
    cl.nume || ' ' || cl.prenume AS client,
    cmd.data_comanda,
    cmd.total,
    cmd.status
FROM comenzi cmd
INNER JOIN clienti cl ON cmd.client_id = cl.id
WHERE cmd.id IN (
    SELECT cp.comanda_id
    FROM comanda_prajituri cp
    INNER JOIN prajituri p ON cp.prajitura_id = p.id
    INNER JOIN categorii c ON p.categorie_id = c.id
    WHERE c.denumire = 'Torturi'
);

-- ----------------------------------------------------------------------------
-- C5. ANY necorelat: Angajatii care au preparat mai multe prajituri decat oricare angajat inactiv
-- (3 tabele: angajati, angajat_prajituri, prajituri)
-- ----------------------------------------------------------------------------
SELECT
    a.nume || ' ' || a.prenume AS angajat,
    a.functie,
    SUM(ap.cantitate_preparata) AS total_preparate
FROM angajati a
LEFT JOIN angajat_prajituri ap ON a.id = ap.angajat_id
WHERE a.is_active = TRUE
GROUP BY a.id, a.nume, a.prenume, a.functie
HAVING SUM(ap.cantitate_preparata) > ANY (
    SELECT COALESCE(SUM(ap2.cantitate_preparata), 0)
    FROM angajati a2
    LEFT JOIN angajat_prajituri ap2 ON a2.id = ap2.angajat_id
    WHERE a2.is_active = FALSE
    GROUP BY a2.id
);

-- ----------------------------------------------------------------------------
-- C6. ALL necorelat: Prajiturile mai scumpe decat toate prajiturile din categoria "Miniprajituri"
-- (3 tabele: prajituri, categorii, comanda_prajituri)
-- ----------------------------------------------------------------------------
SELECT
    p.denumire AS prajitura,
    c.denumire AS categorie,
    p.pret
FROM prajituri p
INNER JOIN categorii c ON p.categorie_id = c.id
WHERE p.pret > ALL (
    SELECT p2.pret
    FROM prajituri p2
    INNER JOIN categorii c2 ON p2.categorie_id = c2.id
    WHERE c2.denumire = 'Miniprajituri'
);

-- ----------------------------------------------------------------------------
-- C7. IN necorelat: Retetele care folosesc ingrediente de la furnizori activi
-- (4 tabele: retete, reteta_ingrediente, ingrediente, furnizori)
-- ----------------------------------------------------------------------------
SELECT DISTINCT
    r.id AS reteta_id,
    p.denumire AS prajitura,
    r.dificultate,
    r.timp_preparare
FROM retete r
INNER JOIN prajituri p ON r.prajitura_id = p.id
WHERE r.id IN (
    SELECT ri.reteta_id
    FROM reteta_ingrediente ri
    INNER JOIN ingrediente i ON ri.ingredient_id = i.id
    INNER JOIN furnizori f ON i.furnizor_id = f.id
    WHERE f.is_active = TRUE
);


-- ============================================================================
-- PARTEA D: Functii pe siruri, date calendaristice si expresii CASE
-- ============================================================================

-- ----------------------------------------------------------------------------
-- D1. Functii pe siruri de caractere (minim 2)
-- ----------------------------------------------------------------------------

-- UPPER, LOWER, LENGTH, SUBSTRING, CONCAT
SELECT
    UPPER(p.denumire) AS denumire_upper,
    LOWER(c.denumire) AS categorie_lower,
    LENGTH(p.denumire) AS lungime_denumire,
    SUBSTRING(p.descriere FROM 1 FOR 50) AS descriere_scurta,
    CONCAT(p.denumire, ' - ', c.denumire) AS prajitura_completa,
    REPLACE(p.denumire, 'Tort', 'Cake') AS denumire_engleza
FROM prajituri p
INNER JOIN categorii c ON p.categorie_id = c.id;

-- TRIM, LEFT, RIGHT, POSITION, INITCAP
SELECT
    a.cnp,
    LEFT(a.nume, 3) AS prefix_nume,
    RIGHT(a.email, 15) AS sufix_email,
    POSITION('@' IN a.email) AS pozitie_at,
    TRIM(BOTH ' ' FROM a.prenume) AS prenume_curat,
    INITCAP(a.nume || ' ' || a.prenume) AS nume_formatat,
    CONCAT_WS(' - ', a.functie, a.nume) AS angajat_functie
FROM angajati a
WHERE a.is_active = TRUE;

-- ----------------------------------------------------------------------------
-- D2. Functii pe date calendaristice (minim 2)
-- ----------------------------------------------------------------------------

-- EXTRACT, DATE_PART, AGE, NOW, DATE_TRUNC
SELECT
    cl.nume || ' ' || cl.prenume AS client,
    cl.data_inregistrare,
    EXTRACT(YEAR FROM cl.data_inregistrare) AS an_inregistrare,
    EXTRACT(MONTH FROM cl.data_inregistrare) AS luna_inregistrare,
    DATE_PART('dow', cl.data_inregistrare) AS zi_saptamana,
    AGE(NOW(), cl.data_inregistrare) AS vechime_client,
    EXTRACT(DAY FROM AGE(NOW(), cl.data_inregistrare)) AS zile_de_la_inregistrare,
    DATE_TRUNC('month', cl.data_inregistrare) AS inceput_luna
FROM clienti cl;

-- CURRENT_DATE, CURRENT_TIMESTAMP, TO_CHAR, INTERVAL
SELECT
    cmd.id,
    cmd.data_comanda,
    CURRENT_DATE AS data_curenta,
    CURRENT_TIMESTAMP AS moment_curent,
    TO_CHAR(cmd.data_comanda, 'DD/MM/YYYY HH24:MI') AS data_formatata,
    TO_CHAR(cmd.data_comanda, 'Day, DD Month YYYY') AS data_completa,
    cmd.data_comanda + INTERVAL '3 days' AS termen_livrare_maxim,
    cmd.data_comanda - INTERVAL '1 hour' AS ora_acceptare
FROM comenzi cmd
WHERE cmd.status != 'anulata';

-- ----------------------------------------------------------------------------
-- D3. Expresii CASE (minim 1)
-- ----------------------------------------------------------------------------

-- CASE pentru clasificare prajituri dupa pret
SELECT
    p.denumire AS prajitura,
    p.pret,
    p.gramaj,
    p.calorii,
    CASE
        WHEN p.pret < 15 THEN 'Economic'
        WHEN p.pret BETWEEN 15 AND 50 THEN 'Standard'
        WHEN p.pret BETWEEN 51 AND 150 THEN 'Premium'
        ELSE 'Luxury'
    END AS segment_pret,
    CASE
        WHEN p.calorii < 300 THEN 'Low calorie'
        WHEN p.calorii BETWEEN 300 AND 400 THEN 'Medium calorie'
        ELSE 'High calorie'
    END AS categorie_calorii,
    CASE
        WHEN p.este_disponibila = TRUE THEN 'In stoc'
        ELSE 'Indisponibil'
    END AS disponibilitate
FROM prajituri p
ORDER BY p.pret DESC;

-- CASE pentru statistici comenzi
SELECT
    cmd.id AS comanda_id,
    cl.nume || ' ' || cl.prenume AS client,
    cmd.total,
    cmd.status,
    CASE cmd.status
        WHEN 'noua' THEN 'Asteptare procesare'
        WHEN 'in_procesare' THEN 'Se prepara'
        WHEN 'pregatita' THEN 'Gata de livrare'
        WHEN 'livrata' THEN 'Finalizata'
        WHEN 'anulata' THEN 'Anulata de client'
        ELSE 'Status necunoscut'
    END AS status_detaliat,
    CASE
        WHEN cmd.total < 50 THEN 'Comanda mica'
        WHEN cmd.total BETWEEN 50 AND 150 THEN 'Comanda medie'
        WHEN cmd.total BETWEEN 151 AND 300 THEN 'Comanda mare'
        ELSE 'Comanda foarte mare'
    END AS tip_comanda,
    CASE cmd.metoda_plata
        WHEN 'cash' THEN 'Numerar la livrare'
        WHEN 'card' THEN 'Card bancar'
        WHEN 'transfer' THEN 'Transfer bancar'
        WHEN 'online' THEN 'Plata online'
        ELSE 'Nefinalizat'
    END AS metoda_plata_descriere
FROM comenzi cmd
INNER JOIN clienti cl ON cmd.client_id = cl.id
ORDER BY cmd.data_comanda DESC;


-- ============================================================================
-- PARTEA E: Vederi (Views) - minim 3
-- ============================================================================

-- ----------------------------------------------------------------------------
-- E1. VIEW: Catalog complet prajituri cu detalii
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_catalog_prajituri AS
SELECT
    p.id AS prajitura_id,
    p.denumire,
    p.descriere,
    c.denumire AS categorie,
    p.pret,
    p.gramaj,
    p.calorii,
    p.timp_preparare,
    p.este_disponibila,
    r.dificultate,
    r.numar_portii,
    CASE
        WHEN p.pret < 20 THEN 'Budget'
        WHEN p.pret < 100 THEN 'Standard'
        ELSE 'Premium'
    END AS segment
FROM prajituri p
LEFT JOIN categorii c ON p.categorie_id = c.id
LEFT JOIN retete r ON p.id = r.prajitura_id;

-- Interogare pe vedere
SELECT * FROM v_catalog_prajituri ORDER BY categorie, denumire;

-- ----------------------------------------------------------------------------
-- E2. VIEW: Raport comenzi detaliat
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_raport_comenzi AS
SELECT
    cmd.id AS comanda_id,
    cmd.data_comanda,
    cmd.data_livrare,
    cl.nume || ' ' || cl.prenume AS client,
    cl.telefon AS client_telefon,
    cl.email AS client_email,
    a.nume || ' ' || a.prenume AS procesat_de,
    cmd.adresa_livrare,
    cmd.total,
    cmd.status,
    cmd.metoda_plata,
    COUNT(cp.id) AS numar_produse,
    SUM(cp.cantitate) AS cantitate_totala,
    CASE
        WHEN cmd.status = 'livrata' THEN 'Finalizata'
        WHEN cmd.status = 'anulata' THEN 'Anulata'
        ELSE 'In procesare'
    END AS stare_comanda
FROM comenzi cmd
INNER JOIN clienti cl ON cmd.client_id = cl.id
LEFT JOIN angajati a ON cmd.angajat_id = a.id
LEFT JOIN comanda_prajituri cp ON cmd.id = cp.comanda_id
GROUP BY cmd.id, cmd.data_comanda, cmd.data_livrare, cl.nume, cl.prenume,
         cl.telefon, cl.email, a.nume, a.prenume, cmd.adresa_livrare,
         cmd.total, cmd.status, cmd.metoda_plata;

-- Interogare pe vedere
SELECT * FROM v_raport_comenzi ORDER BY data_comanda DESC;

-- ----------------------------------------------------------------------------
-- E3. VIEW: Stoc ingrediente cu detalii furnizor
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_stoc_ingrediente AS
SELECT
    i.id AS ingredient_id,
    i.denumire AS ingredient,
    i.unitate_masura,
    i.stoc,
    i.pret_unitar,
    i.stoc * i.pret_unitar AS valoare_stoc,
    i.data_expirare,
    i.este_alergen,
    f.denumire AS furnizor,
    f.telefon AS furnizor_telefon,
    f.is_active AS furnizor_activ,
    CASE
        WHEN i.data_expirare < CURRENT_DATE THEN 'EXPIRAT'
        WHEN i.data_expirare < CURRENT_DATE + INTERVAL '7 days' THEN 'Expira curand'
        WHEN i.data_expirare < CURRENT_DATE + INTERVAL '30 days' THEN 'Atentie'
        ELSE 'OK'
    END AS status_expirare,
    CASE
        WHEN i.stoc = 0 THEN 'Fara stoc'
        WHEN i.stoc < 10 THEN 'Stoc critic'
        WHEN i.stoc < 30 THEN 'Stoc scazut'
        ELSE 'Stoc OK'
    END AS status_stoc
FROM ingrediente i
LEFT JOIN furnizori f ON i.furnizor_id = f.id;

-- Interogare pe vedere
SELECT * FROM v_stoc_ingrediente ORDER BY status_expirare, ingredient;


-- ============================================================================
-- E.i. Operatii LMD pe vederi - PERMISE si NEPERMISE
-- ============================================================================

-- ----------------------------------------------------------------------------
-- VEDERE SIMPLA pentru demonstratie LMD
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_prajituri_disponibile AS
SELECT
    id,
    denumire,
    descriere,
    pret,
    gramaj,
    este_disponibila
FROM prajituri
WHERE este_disponibila = TRUE;

-- ----------------------------------------------------------------------------
-- OPERATIE LMD PERMISA: UPDATE pe vedere simpla (o singura tabela, fara agregari)
-- ----------------------------------------------------------------------------
-- Aceasta operatie este PERMISA deoarece:
-- 1. Vederea contine o singura tabela (prajituri)
-- 2. Nu contine functii de agregare (COUNT, SUM, AVG, etc.)
-- 3. Nu contine GROUP BY sau DISTINCT
-- 4. Include cheia primara (id)
-- 5. Nu contine subinterogari in SELECT

UPDATE v_prajituri_disponibile
SET pret = pret * 1.05
WHERE denumire = 'Ecler cu vanilie';

-- Verificare
SELECT * FROM v_prajituri_disponibile WHERE denumire = 'Ecler cu vanilie';

-- INSERT pe vedere simpla (PERMIS)
-- INSERT INTO v_prajituri_disponibile (id, denumire, descriere, pret, gramaj, este_disponibila)
-- VALUES (uuid_generate_v4(), 'Prajitura Test', 'Descriere test', 25.00, 150, TRUE);

-- ----------------------------------------------------------------------------
-- OPERATIE LMD NEPERMISA: UPDATE pe vedere cu JOIN-uri multiple si agregari
-- ----------------------------------------------------------------------------
-- Aceasta operatie este NEPERMISA deoarece:
-- 1. Vederea v_raport_comenzi contine mai multe tabele (JOIN-uri)
-- 2. Contine functii de agregare (COUNT, SUM)
-- 3. Contine GROUP BY
-- 4. Nu se poate determina in ce tabela sa se faca UPDATE-ul

-- Urmatoarea comanda va genera EROARE:
-- UPDATE v_raport_comenzi
-- SET client = 'Nume Modificat'
-- WHERE comanda_id = 'com11111-1111-1111-1111-111111111111';

-- ERROR: cannot update view "v_raport_comenzi"
-- DETAIL: Views containing GROUP BY are not automatically updatable.

-- De asemenea, DELETE pe vedere cu agregari este NEPERMIS:
-- DELETE FROM v_raport_comenzi WHERE stare_comanda = 'Anulata';
-- ERROR: cannot delete from view "v_raport_comenzi"
