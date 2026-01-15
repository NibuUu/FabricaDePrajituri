const express = require('express');
const router = express.Router();
const pool = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Prajitura:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         denumire:
 *           type: string
 *         descriere:
 *           type: string
 *         categorie_id:
 *           type: string
 *           format: uuid
 *         pret:
 *           type: number
 *         gramaj:
 *           type: integer
 *         calorii:
 *           type: integer
 *         timp_preparare:
 *           type: integer
 *         este_disponibila:
 *           type: boolean
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/prajituri:
 *   get:
 *     summary: Obtine toate prajiturile
 *     tags: [Prajituri]
 *     parameters:
 *       - in: query
 *         name: denumire
 *         schema:
 *           type: string
 *         description: Filtreaza dupa denumire (partial match)
 *       - in: query
 *         name: categorie_id
 *         schema:
 *           type: string
 *         description: Filtreaza dupa categorie
 *       - in: query
 *         name: este_disponibila
 *         schema:
 *           type: boolean
 *         description: Filtreaza dupa disponibilitate
 *       - in: query
 *         name: pret_max
 *         schema:
 *           type: number
 *         description: Pret maxim
 *     responses:
 *       200:
 *         description: Lista prajiturilor
 */
router.get('/', async (req, res) => {
    try {
        const { denumire, categorie_id, este_disponibila, pret_max } = req.query;
        let query = `
            SELECT p.*, c.denumire as categorie_denumire
            FROM prajituri p
            LEFT JOIN categorii c ON p.categorie_id = c.id
            WHERE 1=1
        `;
        const params = [];

        if (denumire) {
            params.push(`%${denumire}%`);
            query += ` AND LOWER(p.denumire) LIKE LOWER($${params.length})`;
        }
        if (categorie_id) {
            params.push(categorie_id);
            query += ` AND p.categorie_id = $${params.length}`;
        }
        if (este_disponibila !== undefined) {
            params.push(este_disponibila === 'true');
            query += ` AND p.este_disponibila = $${params.length}`;
        }
        if (pret_max) {
            params.push(parseFloat(pret_max));
            query += ` AND p.pret <= $${params.length}`;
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
 * /api/prajituri/{id}:
 *   get:
 *     summary: Obtine o prajitura dupa ID
 *     tags: [Prajituri]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Prajitura gasita
 *       404:
 *         description: Prajitura negasita
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT p.*, c.denumire as categorie_denumire
            FROM prajituri p
            LEFT JOIN categorii c ON p.categorie_id = c.id
            WHERE p.id = $1
        `, [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Prajitura negasita' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/prajituri:
 *   post:
 *     summary: Creeaza o prajitura noua
 *     tags: [Prajituri]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - denumire
 *               - pret
 *             properties:
 *               denumire:
 *                 type: string
 *               descriere:
 *                 type: string
 *               categorie_id:
 *                 type: string
 *                 format: uuid
 *               pret:
 *                 type: number
 *               gramaj:
 *                 type: integer
 *               calorii:
 *                 type: integer
 *               timp_preparare:
 *                 type: integer
 *               este_disponibila:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Prajitura creata
 */
router.post('/', async (req, res) => {
    try {
        const { denumire, descriere, categorie_id, pret, gramaj, calorii, timp_preparare, este_disponibila } = req.body;
        const result = await pool.query(
            `INSERT INTO prajituri (denumire, descriere, categorie_id, pret, gramaj, calorii, timp_preparare, este_disponibila)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [denumire, descriere, categorie_id, pret, gramaj, calorii, timp_preparare, este_disponibila !== false]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/prajituri/{id}:
 *   put:
 *     summary: Actualizeaza o prajitura
 *     tags: [Prajituri]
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
 *               categorie_id:
 *                 type: string
 *                 format: uuid
 *               pret:
 *                 type: number
 *               gramaj:
 *                 type: integer
 *               calorii:
 *                 type: integer
 *               timp_preparare:
 *                 type: integer
 *               este_disponibila:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Prajitura actualizata
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { denumire, descriere, categorie_id, pret, gramaj, calorii, timp_preparare, este_disponibila } = req.body;
        const result = await pool.query(
            `UPDATE prajituri SET
                denumire = COALESCE($1, denumire),
                descriere = COALESCE($2, descriere),
                categorie_id = COALESCE($3, categorie_id),
                pret = COALESCE($4, pret),
                gramaj = COALESCE($5, gramaj),
                calorii = COALESCE($6, calorii),
                timp_preparare = COALESCE($7, timp_preparare),
                este_disponibila = COALESCE($8, este_disponibila)
             WHERE id = $9 RETURNING *`,
            [denumire, descriere, categorie_id, pret, gramaj, calorii, timp_preparare, este_disponibila, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Prajitura negasita' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /api/prajituri/{id}:
 *   delete:
 *     summary: Sterge o prajitura
 *     tags: [Prajituri]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Prajitura stearsa
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM prajituri WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Prajitura negasita' });
        }
        res.json({ message: 'Prajitura stearsa', data: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
