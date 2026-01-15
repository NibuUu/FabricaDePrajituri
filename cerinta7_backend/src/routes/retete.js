const express = require('express');
const router = express.Router();
const pool = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Reteta:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         prajitura_id:
 *           type: string
 *           format: uuid
 *         instructiuni:
 *           type: string
 *         timp_preparare:
 *           type: integer
 *         dificultate:
 *           type: string
 *           enum: [usor, mediu, dificil, expert]
 *         numar_portii:
 *           type: integer
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/retete:
 *   get:
 *     summary: Obtine toate retetele
 *     tags: [Retete]
 *     parameters:
 *       - in: query
 *         name: dificultate
 *         schema:
 *           type: string
 *         description: Filtreaza dupa dificultate (usor, mediu, dificil, expert)
 *       - in: query
 *         name: prajitura_id
 *         schema:
 *           type: string
 *         description: Filtreaza dupa prajitura
 *     responses:
 *       200:
 *         description: Lista retetelor
 */
router.get('/', async (req, res) => {
    try {
        const { dificultate, prajitura_id } = req.query;
        let query = `
            SELECT r.*, p.denumire as prajitura_denumire
            FROM retete r
            JOIN prajituri p ON r.prajitura_id = p.id
            WHERE 1=1
        `;
        const params = [];

        if (dificultate) {
            params.push(dificultate);
            query += ` AND r.dificultate = $${params.length}`;
        }
        if (prajitura_id) {
            params.push(prajitura_id);
            query += ` AND r.prajitura_id = $${params.length}`;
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
 * /api/retete/{id}:
 *   get:
 *     summary: Obtine o reteta dupa ID
 *     tags: [Retete]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Reteta gasita
 *       404:
 *         description: Reteta negasita
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT r.*, p.denumire as prajitura_denumire
            FROM retete r
            JOIN prajituri p ON r.prajitura_id = p.id
            WHERE r.id = $1
        `, [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Reteta negasita' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/retete/{id}/ingrediente:
 *   get:
 *     summary: Obtine ingredientele unei retete
 *     tags: [Retete]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lista ingredientelor retetei
 */
router.get('/:id/ingrediente', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT ri.*, i.denumire as ingredient_denumire, i.este_alergen
            FROM reteta_ingrediente ri
            JOIN ingrediente i ON ri.ingredient_id = i.id
            WHERE ri.reteta_id = $1
            ORDER BY i.denumire
        `, [id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/retete:
 *   post:
 *     summary: Creeaza o reteta noua
 *     tags: [Retete]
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
 *               instructiuni:
 *                 type: string
 *               timp_preparare:
 *                 type: integer
 *               dificultate:
 *                 type: string
 *                 enum: [usor, mediu, dificil, expert]
 *               numar_portii:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Reteta creata
 */
router.post('/', async (req, res) => {
    try {
        const { prajitura_id, instructiuni, timp_preparare, dificultate, numar_portii } = req.body;
        const result = await pool.query(
            `INSERT INTO retete (prajitura_id, instructiuni, timp_preparare, dificultate, numar_portii)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [prajitura_id, instructiuni, timp_preparare, dificultate, numar_portii || 1]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/retete/{id}/ingrediente:
 *   post:
 *     summary: Adauga un ingredient la reteta
 *     tags: [Retete]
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
 *               - ingredient_id
 *               - cantitate
 *             properties:
 *               ingredient_id:
 *                 type: string
 *                 format: uuid
 *               cantitate:
 *                 type: number
 *               unitate_masura:
 *                 type: string
 *     responses:
 *       201:
 *         description: Ingredient adaugat la reteta
 */
router.post('/:id/ingrediente', async (req, res) => {
    try {
        const { id } = req.params;
        const { ingredient_id, cantitate, unitate_masura } = req.body;
        const result = await pool.query(
            `INSERT INTO reteta_ingrediente (reteta_id, ingredient_id, cantitate, unitate_masura)
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [id, ingredient_id, cantitate, unitate_masura]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/retete/{id}:
 *   put:
 *     summary: Actualizeaza o reteta
 *     tags: [Retete]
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
 *               instructiuni:
 *                 type: string
 *               timp_preparare:
 *                 type: integer
 *               dificultate:
 *                 type: string
 *                 enum: [usor, mediu, dificil, expert]
 *               numar_portii:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Reteta actualizata
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { instructiuni, timp_preparare, dificultate, numar_portii } = req.body;
        const result = await pool.query(
            `UPDATE retete SET
                instructiuni = COALESCE($1, instructiuni),
                timp_preparare = COALESCE($2, timp_preparare),
                dificultate = COALESCE($3, dificultate),
                numar_portii = COALESCE($4, numar_portii)
             WHERE id = $5 RETURNING *`,
            [instructiuni, timp_preparare, dificultate, numar_portii, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Reteta negasita' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/retete/{id}:
 *   delete:
 *     summary: Sterge o reteta
 *     tags: [Retete]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Reteta stearsa
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM retete WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Reteta negasita' });
        }
        res.json({ message: 'Reteta stearsa', data: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/retete/{id}/ingrediente/{ingredientId}:
 *   delete:
 *     summary: Sterge un ingredient din reteta
 *     tags: [Retete]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: ingredientId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Ingredient sters din reteta
 */
router.delete('/:id/ingrediente/:ingredientId', async (req, res) => {
    try {
        const { id, ingredientId } = req.params;
        const result = await pool.query(
            'DELETE FROM reteta_ingrediente WHERE reteta_id = $1 AND ingredient_id = $2 RETURNING *',
            [id, ingredientId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Ingredient negasit in reteta' });
        }
        res.json({ message: 'Ingredient sters din reteta', data: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
