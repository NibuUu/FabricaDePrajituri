const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const swaggerSpec = require('./config/swagger');
const pool = require('./config/database');

// Import routes
const categoriiRoutes = require('./routes/categorii');
const furnizoriRoutes = require('./routes/furnizori');
const ingredienteRoutes = require('./routes/ingrediente');
const prajituriRoutes = require('./routes/prajituri');
const reteteRoutes = require('./routes/retete');
const angajatiRoutes = require('./routes/angajati');
const clientiRoutes = require('./routes/clienti');
const comenziRoutes = require('./routes/comenzi');
const cautareRoutes = require('./routes/cautare');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'API Fabrica de Prajituri - Documentatie'
}));

// Routes
app.use('/api/categorii', categoriiRoutes);
app.use('/api/furnizori', furnizoriRoutes);
app.use('/api/ingrediente', ingredienteRoutes);
app.use('/api/prajituri', prajituriRoutes);
app.use('/api/retete', reteteRoutes);
app.use('/api/angajati', angajatiRoutes);
app.use('/api/clienti', clientiRoutes);
app.use('/api/comenzi', comenziRoutes);
app.use('/api/cautare', cautareRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'API Fabrica de Prajituri',
        documentatie: '/api-docs',
        endpoints: {
            categorii: '/api/categorii',
            furnizori: '/api/furnizori',
            ingrediente: '/api/ingrediente',
            prajituri: '/api/prajituri',
            retete: '/api/retete',
            angajati: '/api/angajati',
            clienti: '/api/clienti',
            comenzi: '/api/comenzi',
            cautare: '/api/cautare'
        }
    });
});

// Health check
app.get('/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ status: 'OK', database: 'Conectat' });
    } catch (error) {
        res.status(500).json({ status: 'ERROR', database: 'Deconectat', error: error.message });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Eroare interna server', message: err.message });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server pornit pe http://localhost:${PORT}`);
    console.log(`Documentatie Swagger: http://localhost:${PORT}/api-docs`);
});
