const express = require('express');
const router = express.Router();
const pool = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Categorie:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         denumire:
 *           type: string
 *         descriere:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/categorii:
 *   get:
 *     summary: Obtine toate categoriile
 *     tags: [Categorii]
 *     parameters:
 *       - in: query
 *         name: denumire
 *         schema:
 *           type: string
 *         description: Filtreaza dupa denumire (partial match)
 *     responses:
 *       200:
 *         description: Lista categoriilor
 */
router.get('/', async (req, res) => {
    try {
        const { denumire } = req.query;
        let query = 'SELECT * FROM categorii WHERE 1=1';
        const params = [];

        if (denumire) {
            params.push(`%${denumire}%`);
            query += ` AND LOWER(denumire) LIKE LOWER($${params.length})`;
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
 * /api/categorii/{id}:
 *   get:
 *     summary: Obtine o categorie dupa ID
 *     tags: [Categorii]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Categoria gasita
 *       404:
 *         description: Categorie negasita
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM categorii WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Categorie negasita' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/categorii:
 *   post:
 *     summary: Creeaza o categorie noua
 *     tags: [Categorii]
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
 *               descriere:
 *                 type: string
 *     responses:
 *       201:
 *         description: Categorie creata
 */
router.post('/', async (req, res) => {
    try {
        const { denumire, descriere } = req.body;
        const result = await pool.query(
            `INSERT INTO categorii (denumire, descriere)
             VALUES ($1, $2) RETURNING *`,
            [denumire, descriere]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/categorii/{id}:
 *   put:
 *     summary: Actualizeaza o categorie
 *     tags: [Categorii]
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
 *               descriere:
 *                 type: string
 *     responses:
 *       200:
 *         description: Categorie actualizata
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { denumire, descriere } = req.body;
        const result = await pool.query(
            `UPDATE categorii SET
                denumire = COALESCE($1, denumire),
                descriere = COALESCE($2, descriere)
             WHERE id = $3 RETURNING *`,
            [denumire, descriere, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Categorie negasita' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/categorii/{id}:
 *   delete:
 *     summary: Sterge o categorie
 *     tags: [Categorii]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Categorie stearsa
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM categorii WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Categorie negasita' });
        }
        res.json({ message: 'Categorie stearsa', data: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
