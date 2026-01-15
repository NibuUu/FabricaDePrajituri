-- ============================================================================
-- CERINTA 6: Crearea unui index care sa optimizeze o interogare cu 2 criterii
-- Fabrica de Prajituri
-- ============================================================================

-- ============================================================================
-- CONTEXT: Interogare frecventa in sistemul Fabrica de Prajituri
-- ============================================================================
-- In sistemul nostru, o interogare foarte frecventa este cautarea comenzilor
-- dupa client si status. De exemplu:
--   - Toate comenzile unui client care sunt livrate
--   - Toate comenzile unui client care sunt in procesare

-- ============================================================================
-- INTEROGAREA DE OPTIMIZAT (2 criterii de cautare)
-- ============================================================================
-- Criteriul 1: client_id = 'c1111111-1111-1111-1111-111111111111'
-- Criteriul 2: status = 'livrata'

-- Interogarea fara index (full table scan):
EXPLAIN ANALYZE
SELECT id, data_comanda, data_livrare, total, metoda_plata
FROM comenzi
WHERE client_id = 'c1111111-1111-1111-1111-111111111111'
  AND status = 'livrata';

-- ============================================================================
-- CREAREA INDEXULUI COMPUS (pe cele 2 criterii)
-- ============================================================================
-- Un index compus (composite index) pe coloanele client_id si status
-- va optimiza semnificativ aceasta interogare

-- Stergem indexul daca exista deja
DROP INDEX IF EXISTS idx_comenzi_client_status;

-- Cream indexul compus
CREATE INDEX idx_comenzi_client_status ON comenzi(client_id, status);

-- ============================================================================
-- VERIFICARE: Interogarea dupa crearea indexului
-- ============================================================================
EXPLAIN ANALYZE
SELECT id, data_comanda, data_livrare, total, metoda_plata
FROM comenzi
WHERE client_id = 'c1111111-1111-1111-1111-111111111111'
  AND status = 'livrata';

-- ============================================================================
-- EXEMPLE ADITIONALE DE INTEROGARI OPTIMIZATE DE ACEST INDEX
-- ============================================================================

-- Interogare 1: Toate comenzile noi ale unui client
SELECT id, data_comanda, total
FROM comenzi
WHERE client_id = 'c2222222-2222-2222-2222-222222222222'
  AND status = 'noua';

-- Interogare 2: Numar comenzi per client si status
SELECT client_id, status, COUNT(*) as total
FROM comenzi
WHERE client_id IN ('c1111111-1111-1111-1111-111111111111', 'c2222222-2222-2222-2222-222222222222')
  AND status IN ('livrata', 'in_procesare')
GROUP BY client_id, status;


-- ============================================================================
-- AL DOILEA EXEMPLU: Index pentru cautari in comanda_prajituri
-- ============================================================================
-- Interogare frecventa: Prajiturile dintr-o comanda cu o anumita cantitate minima
-- Criteriul 1: comanda_id
-- Criteriul 2: cantitate (pentru comenzi mari)

DROP INDEX IF EXISTS idx_comanda_prajituri_comanda_cantitate;

CREATE INDEX idx_comanda_prajituri_comanda_cantitate
ON comanda_prajituri(comanda_id, cantitate);

-- Interogare optimizata:
EXPLAIN ANALYZE
SELECT id, prajitura_id, cantitate, subtotal
FROM comanda_prajituri
WHERE comanda_id = 'd4444444-4444-4444-4444-444444444444'
  AND cantitate >= 2;


-- ============================================================================
-- AL TREILEA EXEMPLU: Index pentru ingrediente
-- ============================================================================
-- Interogare frecventa: Cautarea ingredientelor unui furnizor care sunt alergene
-- Criteriul 1: furnizor_id
-- Criteriul 2: este_alergen

DROP INDEX IF EXISTS idx_ingrediente_furnizor_alergen;

CREATE INDEX idx_ingrediente_furnizor_alergen
ON ingrediente(furnizor_id, este_alergen);

-- Interogare optimizata:
EXPLAIN ANALYZE
SELECT id, denumire, stoc, pret_unitar, data_expirare
FROM ingrediente
WHERE furnizor_id = 'f2222222-2222-2222-2222-222222222222'
  AND este_alergen = TRUE;


-- ============================================================================
-- EXPLICATIE TEORETICA
-- ============================================================================
/*
DE CE FOLOSIM UN INDEX COMPUS?

1. FARA INDEX:
   - PostgreSQL face un "Sequential Scan" (parcurge TOATE randurile)
   - Complexitate: O(n) unde n = numar total de randuri
   - Pentru tabele mari, aceasta este foarte lenta

2. CU INDEX COMPUS:
   - PostgreSQL foloseste "Index Scan" sau "Bitmap Index Scan"
   - Complexitate: O(log n) pentru cautare in B-tree
   - Acceseaza direct doar randurile relevante

3. ORDINEA COLOANELOR IN INDEX:
   - Ordinea conteaza! Indexul (client_id, status) este eficient pentru:
     * WHERE client_id = 'x' AND status = 'y'  (foloseste ambele coloane)
     * WHERE client_id = 'x'                    (foloseste prima coloana)
   - DAR nu este eficient pentru:
     * WHERE status = 'y'  (nu poate folosi indexul eficient)

4. TIPURI DE INDEX:
   - B-tree (default): Bun pentru =, <, >, <=, >=, BETWEEN
   - Hash: Doar pentru egalitate (=)
   - GiST, GIN: Pentru date speciale (text search, arrays, JSON)

5. CAND SA NU FOLOSIM INDEXURI:
   - Pe tabele foarte mici (overhead-ul nu merita)
   - Pe coloane cu putine valori distincte (low cardinality)
   - Pe coloane care se modifica foarte frecvent

6. BENEFICII INDEX COMPUS vs INDEXURI SEPARATE:
   - Un singur index pentru ambele criterii = mai eficient
   - Reduce numarul de operatii I/O
   - Ocupa mai putin spatiu decat 2 indexuri separate
*/


-- ============================================================================
-- VIZUALIZARE INDEXURI EXISTENTE
-- ============================================================================
SELECT
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('comenzi', 'comanda_prajituri', 'ingrediente', 'prajituri', 'reteta_ingrediente')
ORDER BY tablename, indexname;


-- ============================================================================
-- STATISTICI INDEX (dupa ce exista date in tabele)
-- ============================================================================
SELECT
    relname AS table_name,
    indexrelname AS index_name,
    idx_scan AS times_used,
    idx_tup_read AS tuples_read,
    idx_tup_fetch AS tuples_fetched
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;
