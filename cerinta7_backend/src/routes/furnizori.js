const express = require('express');
const router = express.Router();
const pool = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Furnizor:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         denumire:
 *           type: string
 *         cui:
 *           type: string
 *         telefon:
 *           type: string
 *         email:
 *           type: string
 *         adresa:
 *           type: string
 *         persoana_contact:
 *           type: string
 *         is_active:
 *           type: boolean
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/furnizori:
 *   get:
 *     summary: Obtine toti furnizorii
 *     tags: [Furnizori]
 *     parameters:
 *       - in: query
 *         name: denumire
 *         schema:
 *           type: string
 *         description: Filtreaza dupa denumire (partial match)
 *       - in: query
 *         name: is_active
 *         schema:
 *           type: boolean
 *         description: Filtreaza dupa status activ
 *     responses:
 *       200:
 *         description: Lista furnizorilor
 */
router.get('/', async (req, res) => {
    try {
        const { denumire, is_active } = req.query;
        let query = 'SELECT * FROM furnizori WHERE 1=1';
        const params = [];

        if (denumire) {
            params.push(`%${denumire}%`);
            query += ` AND LOWER(denumire) LIKE LOWER($${params.length})`;
        }
        if (is_active !== undefined) {
            params.push(is_active === 'true');
            query += ` AND is_active = $${params.length}`;
        }

        query += ' ORDER BY denumire';
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/furnizori/{id}:
 *   get:
 *     summary: Obtine un furnizor dupa ID
 *     tags: [Furnizori]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Furnizorul gasit
 *       404:
 *         description: Furnizor negasit
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM furnizori WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Furnizor negasit' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/furnizori:
 *   post:
 *     summary: Creeaza un furnizor nou
 *     tags: [Furnizori]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - denumire
 *             properties:
 *               denumire:
 *                 type: string
 *               cui:
 *                 type: string
 *               telefon:
 *                 type: string
 *               email:
 *                 type: string
 *               adresa:
 *                 type: string
 *               persoana_contact:
 *                 type: string
 *     responses:
 *       201:
 *         description: Furnizor creat
 */
router.post('/', async (req, res) => {
    try {
        const { denumire, cui, telefon, email, adresa, persoana_contact } = req.body;
        const result = await pool.query(
            `INSERT INTO furnizori (denumire, cui, telefon, email, adresa, persoana_contact)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [denumire, cui, telefon, email, adresa, persoana_contact]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/furnizori/{id}:
 *   put:
 *     summary: Actualizeaza un furnizor
 *     tags: [Furnizori]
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
 *               denumire:
 *                 type: string
 *               cui:
 *                 type: string
 *               telefon:
 *                 type: string
 *               email:
 *                 type: string
 *               adresa:
 *                 type: string
 *               persoana_contact:
 *                 type: string
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Furnizor actualizat
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { denumire, cui, telefon, email, adresa, persoana_contact, is_active } = req.body;
        const result = await pool.query(
            `UPDATE furnizori SET
                denumire = COALESCE($1, denumire),
                cui = COALESCE($2, cui),
                telefon = COALESCE($3, telefon),
                email = COALESCE($4, email),
                adresa = COALESCE($5, adresa),
                persoana_contact = COALESCE($6, persoana_contact),
                is_active = COALESCE($7, is_active)
             WHERE id = $8 RETURNING *`,
            [denumire, cui, telefon, email, adresa, persoana_contact, is_active, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Furnizor negasit' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/furnizori/{id}:
 *   delete:
 *     summary: Sterge un furnizor
 *     tags: [Furnizori]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Furnizor sters
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM furnizori WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Furnizor negasit' });
        }
        res.json({ message: 'Furnizor sters', data: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
