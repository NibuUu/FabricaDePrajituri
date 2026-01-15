const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'fabrica_prajituri',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password'
});

pool.on('connect', () => {
    console.log('Conectat la baza de date PostgreSQL');
});

pool.on('error', (err) => {
    console.error('Eroare conexiune PostgreSQL:', err);
});

module.exports = pool;
