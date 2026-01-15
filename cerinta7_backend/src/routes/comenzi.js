const express = require('express');
const router = express.Router();
const pool = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Comanda:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         client_id:
 *           type: string
 *           format: uuid
 *         angajat_id:
 *           type: string
 *           format: uuid
 *         data_comanda:
 *           type: string
 *           format: date-time
 *         data_livrare:
 *           type: string
 *           format: date-time
 *         adresa_livrare:
 *           type: string
 *         total:
 *           type: number
 *         status:
 *           type: string
 *           enum: [noua, in_procesare, pregatita, livrata, anulata]
 *         metoda_plata:
 *           type: string
 *           enum: [cash, card, transfer, online]
 *         observatii:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/comenzi:
 *   get:
 *     summary: Obtine toate comenzile
 *     tags: [Comenzi]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Filtreaza dupa status
 *       - in: query
 *         name: client_id
 *         schema:
 *           type: string
 *         description: Filtreaza dupa client
 *       - in: query
 *         name: data_start
 *         schema:
 *           type: string
 *           format: date
 *         description: Data de inceput interval
 *       - in: query
 *         name: data_sfarsit
 *         schema:
 *           type: string
 *           format: date
 *         description: Data de sfarsit interval
 *     responses:
 *       200:
 *         description: Lista comenzilor
 */
router.get('/', async (req, res) => {
    try {
        const { status, client_id, data_start, data_sfarsit } = req.query;
        let query = `
            SELECT c.*,
                   cl.nume as client_nume, cl.prenume as client_prenume,
                   a.nume as angajat_nume, a.prenume as angajat_prenume
            FROM comenzi c
            JOIN clienti cl ON c.client_id = cl.id
            LEFT JOIN angajati a ON c.angajat_id = a.id
            WHERE 1=1
        `;
        const params = [];

        if (status) {
            params.push(status);
            query += ` AND c.status = $${params.length}`;
        }
        if (client_id) {
            params.push(client_id);
            query += ` AND c.client_id = $${params.length}`;
        }
        if (data_start) {
            params.push(data_start);
            query += ` AND c.data_comanda >= $${params.length}`;
        }
        if (data_sfarsit) {
            params.push(data_sfarsit);
            query += ` AND c.data_comanda <= $${params.length}`;
        }

        query += ' ORDER BY c.data_comanda DESC';
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/comenzi/{id}:
 *   get:
 *     summary: Obtine o comanda dupa ID
 *     tags: [Comenzi]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Comanda gasita
 *       404:
 *         description: Comanda negasita
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT c.*,
                   cl.nume as client_nume, cl.prenume as client_prenume, cl.telefon as client_telefon,
                   a.nume as angajat_nume, a.prenume as angajat_prenume
            FROM comenzi c
            JOIN clienti cl ON c.client_id = cl.id
            LEFT JOIN angajati a ON c.angajat_id = a.id
            WHERE c.id = $1
        `, [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Comanda negasita' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/comenzi/{id}/prajituri:
 *   get:
 *     summary: Obtine prajiturile dintr-o comanda
 *     tags: [Comenzi]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lista prajiturilor din comanda
 */
router.get('/:id/prajituri', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT cp.*, p.denumire as prajitura_denumire, p.descriere as prajitura_descriere
            FROM comanda_prajituri cp
            JOIN prajituri p ON cp.prajitura_id = p.id
            WHERE cp.comanda_id = $1
            ORDER BY p.denumire
        `, [id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/comenzi:
 *   post:
 *     summary: Creeaza o comanda noua
 *     tags: [Comenzi]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - client_id
 *             properties:
 *               client_id:
 *                 type: string
 *                 format: uuid
 *               angajat_id:
 *                 type: string
 *                 format: uuid
 *               data_livrare:
 *                 type: string
 *                 format: date-time
 *               adresa_livrare:
 *                 type: string
 *               metoda_plata:
 *                 type: string
 *                 enum: [cash, card, transfer, online]
 *               observatii:
 *                 type: string
 *     responses:
 *       201:
 *         description: Comanda creata
 */
router.post('/', async (req, res) => {
    try {
        const { client_id, angajat_id, data_livrare, adresa_livrare, metoda_plata, observatii } = req.body;
        const result = await pool.query(
            `INSERT INTO comenzi (client_id, angajat_id, data_livrare, adresa_livrare, metoda_plata, observatii)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [client_id, angajat_id, data_livrare, adresa_livrare, metoda_plata, observatii]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/comenzi/{id}/prajituri:
 *   post:
 *     summary: Adauga o prajitura la comanda
 *     tags: [Comenzi]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - prajitura_id
 *               - cantitate
 *             properties:
 *               prajitura_id:
 *                 type: string
 *                 format: uuid
 *               cantitate:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Prajitura adaugata la comanda
 */
router.post('/:id/prajituri', async (req, res) => {
    try {
        const { id } = req.params;
        const { prajitura_id, cantitate } = req.body;

        // Get prajitura price
        const prajituraResult = await pool.query('SELECT pret FROM prajituri WHERE id = $1', [prajitura_id]);
        if (prajituraResult.rows.length === 0) {
            return res.status(404).json({ error: 'Prajitura negasita' });
        }
        const pret_unitar = prajituraResult.rows[0].pret;
        const subtotal = pret_unitar * cantitate;

        const result = await pool.query(
            `INSERT INTO comanda_prajituri (comanda_id, prajitura_id, cantitate, pret_unitar, subtotal)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [id, prajitura_id, cantitate, pret_unitar, subtotal]
        );

        // Update comanda total
        await pool.query(`
            UPDATE comenzi SET total = (
                SELECT COALESCE(SUM(subtotal), 0) FROM comanda_prajituri WHERE comanda_id = $1
            ) WHERE id = $1
        `, [id]);

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/comenzi/{id}:
 *   put:
 *     summary: Actualizeaza o comanda
 *     tags: [Comenzi]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               angajat_id:
 *                 type: string
 *                 format: uuid
 *               data_livrare:
 *                 type: string
 *                 format: date-time
 *               adresa_livrare:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [noua, in_procesare, pregatita, livrata, anulata]
 *               metoda_plata:
 *                 type: string
 *                 enum: [cash, card, transfer, online]
 *               observatii:
 *                 type: string
 *     responses:
 *       200:
 *         description: Comanda actualizata
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { angajat_id, data_livrare, adresa_livrare, status, metoda_plata, observatii } = req.body;
        const result = await pool.query(
            `UPDATE comenzi SET
                angajat_id = COALESCE($1, angajat_id),
                data_livrare = COALESCE($2, data_livrare),
                adresa_livrare = COALESCE($3, adresa_livrare),
                status = COALESCE($4, status),
                metoda_plata = COALESCE($5, metoda_plata),
                observatii = COALESCE($6, observatii)
             WHERE id = $7 RETURNING *`,
            [angajat_id, data_livrare, adresa_livrare, status, metoda_plata, observatii, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Comanda negasita' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/comenzi/{id}:
 *   delete:
 *     summary: Sterge o comanda
 *     tags: [Comenzi]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Comanda stearsa
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM comenzi WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Comanda negasita' });
        }
        res.json({ message: 'Comanda stearsa', data: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/comenzi/{id}/prajituri/{prajituraId}:
 *   delete:
 *     summary: Sterge o prajitura din comanda
 *     tags: [Comenzi]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: prajituraId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Prajitura stearsa din comanda
 */
router.delete('/:id/prajituri/:prajituraId', async (req, res) => {
    try {
        const { id, prajituraId } = req.params;
        const result = await pool.query(
            'DELETE FROM comanda_prajituri WHERE comanda_id = $1 AND prajitura_id = $2 RETURNING *',
            [id, prajituraId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Prajitura negasita in comanda' });
        }

        // Update comanda total
        await pool.query(`
            UPDATE comenzi SET total = (
                SELECT COALESCE(SUM(subtotal), 0) FROM comanda_prajituri WHERE comanda_id = $1
            ) WHERE id = $1
        `, [id]);

        res.json({ message: 'Prajitura stearsa din comanda', data: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
