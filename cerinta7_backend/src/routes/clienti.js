const express = require('express');
const router = express.Router();
const pool = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Client:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         nume:
 *           type: string
 *         prenume:
 *           type: string
 *         telefon:
 *           type: string
 *         email:
 *           type: string
 *         adresa:
 *           type: string
 *         data_inregistrare:
 *           type: string
 *           format: date
 *         puncte_fidelitate:
 *           type: integer
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/clienti:
 *   get:
 *     summary: Obtine toti clientii
 *     tags: [Clienti]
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
 *     responses:
 *       200:
 *         description: Lista clientilor
 */
router.get('/', async (req, res) => {
    try {
        const { nume, email, puncte_min } = req.query;
        let query = 'SELECT * FROM clienti WHERE 1=1';
        const params = [];

        if (nume) {
            params.push(`%${nume}%`);
            query += ` AND (LOWER(nume) LIKE LOWER($${params.length}) OR LOWER(prenume) LIKE LOWER($${params.length}))`;
        }
        if (email) {
            params.push(`%${email}%`);
            query += ` AND LOWER(email) LIKE LOWER($${params.length})`;
        }
        if (puncte_min) {
            params.push(parseInt(puncte_min));
            query += ` AND puncte_fidelitate >= $${params.length}`;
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
 * /api/clienti/{id}:
 *   get:
 *     summary: Obtine un client dupa ID
 *     tags: [Clienti]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Clientul gasit
 *       404:
 *         description: Client negasit
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM clienti WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Client negasit' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/clienti/{id}/comenzi:
 *   get:
 *     summary: Obtine comenzile unui client
 *     tags: [Clienti]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lista comenzilor clientului
 */
router.get('/:id/comenzi', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT c.*, a.nume as angajat_nume, a.prenume as angajat_prenume
            FROM comenzi c
            LEFT JOIN angajati a ON c.angajat_id = a.id
            WHERE c.client_id = $1
            ORDER BY c.data_comanda DESC
        `, [id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/clienti:
 *   post:
 *     summary: Creeaza un client nou
 *     tags: [Clienti]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nume
 *               - prenume
 *             properties:
 *               nume:
 *                 type: string
 *               prenume:
 *                 type: string
 *               telefon:
 *                 type: string
 *               email:
 *                 type: string
 *               adresa:
 *                 type: string
 *     responses:
 *       201:
 *         description: Client creat
 */
router.post('/', async (req, res) => {
    try {
        const { nume, prenume, telefon, email, adresa } = req.body;
        const result = await pool.query(
            `INSERT INTO clienti (nume, prenume, telefon, email, adresa)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [nume, prenume, telefon, email, adresa]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/clienti/{id}:
 *   put:
 *     summary: Actualizeaza un client
 *     tags: [Clienti]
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
 *               adresa:
 *                 type: string
 *               puncte_fidelitate:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Client actualizat
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nume, prenume, telefon, email, adresa, puncte_fidelitate } = req.body;
        const result = await pool.query(
            `UPDATE clienti SET
                nume = COALESCE($1, nume),
                prenume = COALESCE($2, prenume),
                telefon = COALESCE($3, telefon),
                email = COALESCE($4, email),
                adresa = COALESCE($5, adresa),
                puncte_fidelitate = COALESCE($6, puncte_fidelitate)
             WHERE id = $7 RETURNING *`,
            [nume, prenume, telefon, email, adresa, puncte_fidelitate, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Client negasit' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/clienti/{id}:
 *   delete:
 *     summary: Sterge un client
 *     tags: [Clienti]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Client sters
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM clienti WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Client negasit' });
        }
        res.json({ message: 'Client sters', data: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
