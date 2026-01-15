const express = require('express');
const router = express.Router();
const pool = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Angajat:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         cnp:
 *           type: string
 *         nume:
 *           type: string
 *         prenume:
 *           type: string
 *         telefon:
 *           type: string
 *         email:
 *           type: string
 *         data_angajare:
 *           type: string
 *           format: date
 *         functie:
 *           type: string
 *         salariu:
 *           type: number
 *         is_active:
 *           type: boolean
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/angajati:
 *   get:
 *     summary: Obtine toti angajatii
 *     tags: [Angajati]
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
 *         name: is_active
 *         schema:
 *           type: boolean
 *         description: Filtreaza dupa status activ
 *     responses:
 *       200:
 *         description: Lista angajatilor
 */
router.get('/', async (req, res) => {
    try {
        const { nume, functie, is_active } = req.query;
        let query = 'SELECT * FROM angajati WHERE 1=1';
        const params = [];

        if (nume) {
            params.push(`%${nume}%`);
            query += ` AND (LOWER(nume) LIKE LOWER($${params.length}) OR LOWER(prenume) LIKE LOWER($${params.length}))`;
        }
        if (functie) {
            params.push(`%${functie}%`);
            query += ` AND LOWER(functie) LIKE LOWER($${params.length})`;
        }
        if (is_active !== undefined) {
            params.push(is_active === 'true');
            query += ` AND is_active = $${params.length}`;
        }

        query += ' ORDER BY nume, prenume';
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/angajati/{id}:
 *   get:
 *     summary: Obtine un angajat dupa ID
 *     tags: [Angajati]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Angajatul gasit
 *       404:
 *         description: Angajat negasit
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM angajati WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Angajat negasit' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/angajati/{id}/prajituri:
 *   get:
 *     summary: Obtine prajiturile preparate de un angajat
 *     tags: [Angajati]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lista prajiturilor preparate
 */
router.get('/:id/prajituri', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT ap.*, p.denumire as prajitura_denumire, p.pret
            FROM angajat_prajituri ap
            JOIN prajituri p ON ap.prajitura_id = p.id
            WHERE ap.angajat_id = $1
            ORDER BY ap.data_preparare DESC
        `, [id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/angajati:
 *   post:
 *     summary: Creeaza un angajat nou
 *     tags: [Angajati]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cnp
 *               - nume
 *               - prenume
 *             properties:
 *               cnp:
 *                 type: string
 *               nume:
 *                 type: string
 *               prenume:
 *                 type: string
 *               telefon:
 *                 type: string
 *               email:
 *                 type: string
 *               data_angajare:
 *                 type: string
 *                 format: date
 *               functie:
 *                 type: string
 *               salariu:
 *                 type: number
 *     responses:
 *       201:
 *         description: Angajat creat
 */
router.post('/', async (req, res) => {
    try {
        const { cnp, nume, prenume, telefon, email, data_angajare, functie, salariu } = req.body;
        const result = await pool.query(
            `INSERT INTO angajati (cnp, nume, prenume, telefon, email, data_angajare, functie, salariu)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [cnp, nume, prenume, telefon, email, data_angajare, functie, salariu]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/angajati/{id}/prajituri:
 *   post:
 *     summary: Inregistreaza o prajitura preparata de angajat
 *     tags: [Angajati]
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
 *             properties:
 *               prajitura_id:
 *                 type: string
 *                 format: uuid
 *               data_preparare:
 *                 type: string
 *                 format: date-time
 *               cantitate_preparata:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Prajitura preparata inregistrata
 */
router.post('/:id/prajituri', async (req, res) => {
    try {
        const { id } = req.params;
        const { prajitura_id, data_preparare, cantitate_preparata } = req.body;
        const result = await pool.query(
            `INSERT INTO angajat_prajituri (angajat_id, prajitura_id, data_preparare, cantitate_preparata)
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [id, prajitura_id, data_preparare || new Date(), cantitate_preparata || 1]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/angajati/{id}:
 *   put:
 *     summary: Actualizeaza un angajat
 *     tags: [Angajati]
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
 *               nume:
 *                 type: string
 *               prenume:
 *                 type: string
 *               telefon:
 *                 type: string
 *               email:
 *                 type: string
 *               functie:
 *                 type: string
 *               salariu:
 *                 type: number
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Angajat actualizat
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nume, prenume, telefon, email, functie, salariu, is_active } = req.body;
        const result = await pool.query(
            `UPDATE angajati SET
                nume = COALESCE($1, nume),
                prenume = COALESCE($2, prenume),
                telefon = COALESCE($3, telefon),
                email = COALESCE($4, email),
                functie = COALESCE($5, functie),
                salariu = COALESCE($6, salariu),
                is_active = COALESCE($7, is_active)
             WHERE id = $8 RETURNING *`,
            [nume, prenume, telefon, email, functie, salariu, is_active, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Angajat negasit' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/angajati/{id}:
 *   delete:
 *     summary: Sterge un angajat
 *     tags: [Angajati]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Angajat sters
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM angajati WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Angajat negasit' });
        }
        res.json({ message: 'Angajat sters', data: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
