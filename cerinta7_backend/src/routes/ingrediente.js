const express = require('express');
const router = express.Router();
const pool = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Ingredient:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         denumire:
 *           type: string
 *         unitate_masura:
 *           type: string
 *         stoc:
 *           type: number
 *         pret_unitar:
 *           type: number
 *         furnizor_id:
 *           type: string
 *           format: uuid
 *         data_expirare:
 *           type: string
 *           format: date
 *         este_alergen:
 *           type: boolean
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/ingrediente:
 *   get:
 *     summary: Obtine toate ingredientele
 *     tags: [Ingrediente]
 *     parameters:
 *       - in: query
 *         name: denumire
 *         schema:
 *           type: string
 *         description: Filtreaza dupa denumire (partial match)
 *       - in: query
 *         name: este_alergen
 *         schema:
 *           type: boolean
 *         description: Filtreaza dupa status alergen
 *       - in: query
 *         name: furnizor_id
 *         schema:
 *           type: string
 *         description: Filtreaza dupa furnizor
 *     responses:
 *       200:
 *         description: Lista ingredientelor
 */
router.get('/', async (req, res) => {
    try {
        const { denumire, este_alergen, furnizor_id } = req.query;
        let query = `
            SELECT i.*, f.denumire as furnizor_denumire
            FROM ingrediente i
            LEFT JOIN furnizori f ON i.furnizor_id = f.id
            WHERE 1=1
        `;
        const params = [];

        if (denumire) {
            params.push(`%${denumire}%`);
            query += ` AND LOWER(i.denumire) LIKE LOWER($${params.length})`;
        }
        if (este_alergen !== undefined) {
            params.push(este_alergen === 'true');
            query += ` AND i.este_alergen = $${params.length}`;
        }
        if (furnizor_id) {
            params.push(furnizor_id);
            query += ` AND i.furnizor_id = $${params.length}`;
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
 * /api/ingrediente/{id}:
 *   get:
 *     summary: Obtine un ingredient dupa ID
 *     tags: [Ingrediente]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Ingredientul gasit
 *       404:
 *         description: Ingredient negasit
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT i.*, f.denumire as furnizor_denumire
            FROM ingrediente i
            LEFT JOIN furnizori f ON i.furnizor_id = f.id
            WHERE i.id = $1
        `, [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Ingredient negasit' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/ingrediente:
 *   post:
 *     summary: Creeaza un ingredient nou
 *     tags: [Ingrediente]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - denumire
 *               - unitate_masura
 *             properties:
 *               denumire:
 *                 type: string
 *               unitate_masura:
 *                 type: string
 *               stoc:
 *                 type: number
 *               pret_unitar:
 *                 type: number
 *               furnizor_id:
 *                 type: string
 *                 format: uuid
 *               data_expirare:
 *                 type: string
 *                 format: date
 *               este_alergen:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Ingredient creat
 */
router.post('/', async (req, res) => {
    try {
        const { denumire, unitate_masura, stoc, pret_unitar, furnizor_id, data_expirare, este_alergen } = req.body;
        const result = await pool.query(
            `INSERT INTO ingrediente (denumire, unitate_masura, stoc, pret_unitar, furnizor_id, data_expirare, este_alergen)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [denumire, unitate_masura, stoc || 0, pret_unitar, furnizor_id, data_expirare, este_alergen || false]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/ingrediente/{id}:
 *   put:
 *     summary: Actualizeaza un ingredient
 *     tags: [Ingrediente]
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
 *               unitate_masura:
 *                 type: string
 *               stoc:
 *                 type: number
 *               pret_unitar:
 *                 type: number
 *               furnizor_id:
 *                 type: string
 *                 format: uuid
 *               data_expirare:
 *                 type: string
 *                 format: date
 *               este_alergen:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Ingredient actualizat
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { denumire, unitate_masura, stoc, pret_unitar, furnizor_id, data_expirare, este_alergen } = req.body;
        const result = await pool.query(
            `UPDATE ingrediente SET
                denumire = COALESCE($1, denumire),
                unitate_masura = COALESCE($2, unitate_masura),
                stoc = COALESCE($3, stoc),
                pret_unitar = COALESCE($4, pret_unitar),
                furnizor_id = COALESCE($5, furnizor_id),
                data_expirare = COALESCE($6, data_expirare),
                este_alergen = COALESCE($7, este_alergen)
             WHERE id = $8 RETURNING *`,
            [denumire, unitate_masura, stoc, pret_unitar, furnizor_id, data_expirare, este_alergen, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Ingredient negasit' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/ingrediente/{id}:
 *   delete:
 *     summary: Sterge un ingredient
 *     tags: [Ingrediente]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Ingredient sters
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM ingrediente WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Ingredient negasit' });
        }
        res.json({ message: 'Ingredient sters', data: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
