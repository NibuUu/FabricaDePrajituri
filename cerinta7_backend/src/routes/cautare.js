const express = require('express');
const router = express.Router();
const pool = require('../config/database');

/**
 * @swagger
 * /api/cautare/prajituri:
 *   get:
 *     summary: Cauta prajituri dupa multiple criterii
 *     tags: [Cautare]
 *     parameters:
 *       - in: query
 *         name: denumire
 *         schema:
 *           type: string
 *         description: Filtreaza dupa denumire (partial match)
 *       - in: query
 *         name: categorie
 *         schema:
 *           type: string
 *         description: Filtreaza dupa numele categoriei
 *       - in: query
 *         name: pret_min
 *         schema:
 *           type: number
 *         description: Pret minim
 *       - in: query
 *         name: pret_max
 *         schema:
 *           type: number
 *         description: Pret maxim
 *       - in: query
 *         name: este_disponibila
 *         schema:
 *           type: boolean
 *         description: Filtreaza dupa disponibilitate
 *       - in: query
 *         name: dificultate
 *         schema:
 *           type: string
 *         description: Filtreaza dupa dificultatea retetei
 *     responses:
 *       200:
 *         description: Lista prajiturilor gasite
 */
router.get('/prajituri', async (req, res) => {
    try {
        const { denumire, categorie, pret_min, pret_max, este_disponibila, dificultate } = req.query;
        let query = `
            SELECT DISTINCT p.*,
                   c.denumire as categorie_denumire,
                   r.dificultate as reteta_dificultate,
                   r.timp_preparare as reteta_timp
            FROM prajituri p
            LEFT JOIN categorii c ON p.categorie_id = c.id
            LEFT JOIN retete r ON p.id = r.prajitura_id
            WHERE 1=1
        `;
        const params = [];

        if (denumire) {
            params.push(`%${denumire}%`);
            query += ` AND LOWER(p.denumire) LIKE LOWER($${params.length})`;
        }
        if (categorie) {
            params.push(`%${categorie}%`);
            query += ` AND LOWER(c.denumire) LIKE LOWER($${params.length})`;
        }
        if (pret_min) {
            params.push(parseFloat(pret_min));
            query += ` AND p.pret >= $${params.length}`;
        }
        if (pret_max) {
            params.push(parseFloat(pret_max));
            query += ` AND p.pret <= $${params.length}`;
        }
        if (este_disponibila !== undefined) {
            params.push(este_disponibila === 'true');
            query += ` AND p.este_disponibila = $${params.length}`;
        }
        if (dificultate) {
            params.push(dificultate);
            query += ` AND r.dificultate = $${params.length}`;
        }

        query += ' ORDER BY p.denumire';
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/cautare/comenzi:
 *   get:
 *     summary: Cauta comenzi dupa multiple criterii
 *     tags: [Cautare]
 *     parameters:
 *       - in: query
 *         name: client
 *         schema:
 *           type: string
 *         description: Filtreaza dupa numele clientului
 *       - in: query
 *         name: angajat
 *         schema:
 *           type: string
 *         description: Filtreaza dupa numele angajatului
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Filtreaza dupa status
 *       - in: query
 *         name: data_start
 *         schema:
 *           type: string
 *           format: date
 *         description: Data de inceput (interval)
 *       - in: query
 *         name: data_sfarsit
 *         schema:
 *           type: string
 *           format: date
 *         description: Data de sfarsit (interval)
 *       - in: query
 *         name: total_min
 *         schema:
 *           type: number
 *         description: Total minim comanda
 *       - in: query
 *         name: metoda_plata
 *         schema:
 *           type: string
 *         description: Filtreaza dupa metoda de plata
 *     responses:
 *       200:
 *         description: Lista comenzilor gasite
 */
router.get('/comenzi', async (req, res) => {
    try {
        const { client, angajat, status, data_start, data_sfarsit, total_min, metoda_plata } = req.query;
        let query = `
            SELECT co.*,
                   cl.nume as client_nume,
                   cl.prenume as client_prenume,
                   cl.telefon as client_telefon,
                   a.nume as angajat_nume,
                   a.prenume as angajat_prenume
            FROM comenzi co
            JOIN clienti cl ON co.client_id = cl.id
            LEFT JOIN angajati a ON co.angajat_id = a.id
            WHERE 1=1
        `;
        const params = [];

        if (client) {
            params.push(`%${client}%`);
            query += ` AND (LOWER(cl.nume) LIKE LOWER($${params.length}) OR LOWER(cl.prenume) LIKE LOWER($${params.length}))`;
        }
        if (angajat) {
            params.push(`%${angajat}%`);
            query += ` AND (LOWER(a.nume) LIKE LOWER($${params.length}) OR LOWER(a.prenume) LIKE LOWER($${params.length}))`;
        }
        if (status) {
            params.push(status);
            query += ` AND co.status = $${params.length}`;
        }
        if (data_start) {
            params.push(data_start);
            query += ` AND co.data_comanda >= $${params.length}`;
        }
        if (data_sfarsit) {
            params.push(data_sfarsit);
            query += ` AND co.data_comanda <= $${params.length}`;
        }
        if (total_min) {
            params.push(parseFloat(total_min));
            query += ` AND co.total >= $${params.length}`;
        }
        if (metoda_plata) {
            params.push(metoda_plata);
            query += ` AND co.metoda_plata = $${params.length}`;
        }

        query += ' ORDER BY co.data_comanda DESC';
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/cautare/ingrediente:
 *   get:
 *     summary: Cauta ingrediente dupa multiple criterii
 *     tags: [Cautare]
 *     parameters:
 *       - in: query
 *         name: denumire
 *         schema:
 *           type: string
 *         description: Filtreaza dupa denumire (partial match)
 *       - in: query
 *         name: furnizor
 *         schema:
 *           type: string
 *         description: Filtreaza dupa numele furnizorului
 *       - in: query
 *         name: este_alergen
 *         schema:
 *           type: boolean
 *         description: Filtreaza dupa status alergen
 *       - in: query
 *         name: stoc_min
 *         schema:
 *           type: number
 *         description: Stoc minim
 *       - in: query
 *         name: expira_curand
 *         schema:
 *           type: boolean
 *         description: Ingrediente care expira in urmatoarele 30 zile
 *     responses:
 *       200:
 *         description: Lista ingredientelor gasite
 */
router.get('/ingrediente', async (req, res) => {
    try {
        const { denumire, furnizor, este_alergen, stoc_min, expira_curand } = req.query;
        let query = `
            SELECT i.*,
                   f.denumire as furnizor_denumire,
                   f.telefon as furnizor_telefon
            FROM ingrediente i
            LEFT JOIN furnizori f ON i.furnizor_id = f.id
            WHERE 1=1
        `;
        const params = [];

        if (denumire) {
            params.push(`%${denumire}%`);
            query += ` AND LOWER(i.denumire) LIKE LOWER($${params.length})`;
        }
        if (furnizor) {
            params.push(`%${furnizor}%`);
            query += ` AND LOWER(f.denumire) LIKE LOWER($${params.length})`;
        }
        if (este_alergen !== undefined) {
            params.push(este_alergen === 'true');
            query += ` AND i.este_alergen = $${params.length}`;
        }
        if (stoc_min) {
            params.push(parseFloat(stoc_min));
            query += ` AND i.stoc >= $${params.length}`;
        }
        if (expira_curand === 'true') {
            query += ` AND i.data_expirare <= CURRENT_DATE + INTERVAL '30 days'`;
        }

        query += ' ORDER BY i.denumire';
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/cautare/angajati:
 *   get:
 *     summary: Cauta angajati dupa multiple criterii
 *     tags: [Cautare]
 *     parameters:
 *       - in: query
 *         name: nume
 *         schema:
 *           type: string
 *         description: Filtreaza dupa nume (partial match)
 *       - in: query
 *         name: functie
 *         schema:
 *           type: string
 *         description: Filtreaza dupa functie
 *       - in: query
 *         name: salariu_min
 *         schema:
 *           type: number
 *         description: Salariu minim
 *       - in: query
 *         name: salariu_max
 *         schema:
 *           type: number
 *         description: Salariu maxim
 *       - in: query
 *         name: is_active
 *         schema:
 *           type: boolean
 *         description: Filtreaza dupa status activ
 *     responses:
 *       200:
 *         description: Lista angajatilor gasiti
 */
router.get('/angajati', async (req, res) => {
    try {
        const { nume, functie, salariu_min, salariu_max, is_active } = req.query;
        let query = `
            SELECT a.*,
                   COUNT(DISTINCT ap.id) as numar_prajituri_preparate,
                   COUNT(DISTINCT co.id) as numar_comenzi_procesate
            FROM angajati a
            LEFT JOIN angajat_prajituri ap ON a.id = ap.angajat_id
            LEFT JOIN comenzi co ON a.id = co.angajat_id
            WHERE 1=1
        `;
        const params = [];

        if (nume) {
            params.push(`%${nume}%`);
            query += ` AND (LOWER(a.nume) LIKE LOWER($${params.length}) OR LOWER(a.prenume) LIKE LOWER($${params.length}))`;
        }
        if (functie) {
            params.push(`%${functie}%`);
            query += ` AND LOWER(a.functie) LIKE LOWER($${params.length})`;
        }
        if (salariu_min) {
            params.push(parseFloat(salariu_min));
            query += ` AND a.salariu >= $${params.length}`;
        }
        if (salariu_max) {
            params.push(parseFloat(salariu_max));
            query += ` AND a.salariu <= $${params.length}`;
        }
        if (is_active !== undefined) {
            params.push(is_active === 'true');
            query += ` AND a.is_active = $${params.length}`;
        }

        query += ' GROUP BY a.id ORDER BY a.nume, a.prenume';
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/cautare/clienti:
 *   get:
 *     summary: Cauta clienti dupa multiple criterii
 *     tags: [Cautare]
 *     parameters:
 *       - in: query
 *         name: nume
 *         schema:
 *           type: string
 *         description: Filtreaza dupa nume (partial match)
 *       - in: query
 *         name: email
 *         schema:
 *           type: string
 *         description: Filtreaza dupa email (partial match)
 *       - in: query
 *         name: puncte_min
 *         schema:
 *           type: integer
 *         description: Puncte fidelitate minime
 *       - in: query
 *         name: cu_comenzi
 *         schema:
 *           type: boolean
 *         description: Doar clientii cu comenzi
 *     responses:
 *       200:
 *         description: Lista clientilor gasiti
 */
router.get('/clienti', async (req, res) => {
    try {
        const { nume, email, puncte_min, cu_comenzi } = req.query;
        let query = `
            SELECT cl.*,
                   COUNT(DISTINCT co.id) as numar_comenzi,
                   COALESCE(SUM(co.total), 0) as total_cumparat
            FROM clienti cl
            LEFT JOIN comenzi co ON cl.id = co.client_id AND co.status != 'anulata'
            WHERE 1=1
        `;
        const params = [];

        if (nume) {
            params.push(`%${nume}%`);
            query += ` AND (LOWER(cl.nume) LIKE LOWER($${params.length}) OR LOWER(cl.prenume) LIKE LOWER($${params.length}))`;
        }
        if (email) {
            params.push(`%${email}%`);
            query += ` AND LOWER(cl.email) LIKE LOWER($${params.length})`;
        }
        if (puncte_min) {
            params.push(parseInt(puncte_min));
            query += ` AND cl.puncte_fidelitate >= $${params.length}`;
        }

        query += ' GROUP BY cl.id';

        if (cu_comenzi === 'true') {
            query += ' HAVING COUNT(DISTINCT co.id) > 0';
        }

        query += ' ORDER BY cl.nume, cl.prenume';
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
