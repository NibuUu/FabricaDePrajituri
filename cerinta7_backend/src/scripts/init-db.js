const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Create database if it doesn't exist
async function ensureDatabase() {
    const adminPool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: 'postgres',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'password'
    });

    try {
        console.log('Verificare existenta baza de date fabrica_prajituri...');
        const result = await adminPool.query(
            `SELECT 1 FROM pg_database WHERE datname = '${process.env.DB_NAME || 'fabrica_prajituri'}'`
        );

        if (result.rows.length === 0) {
            console.log('Crearea bazei de date fabrica_prajituri...');
            await adminPool.query(`CREATE DATABASE "${process.env.DB_NAME || 'fabrica_prajituri'}"`);
            console.log('Baza de date creata cu succes!');
        } else {
            console.log('Baza de date fabrica_prajituri exista deja.');
        }
    } finally {
        await adminPool.end();
    }
}

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'fabrica_prajituri',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password'
});

async function initDatabase() {
    try {
        // Ensure database exists
        await ensureDatabase();

        console.log('Initializare baza de date Fabrica de Prajituri...');

        // Citeste fisierul SQL
        const sqlPath = path.join(__dirname, '..', '..', '..', 'cerinta3_implementare.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        // Executa scriptul SQL
        await pool.query(sql);

        console.log('Baza de date initializata cu succes!');
        console.log('Tabele create: categorii, furnizori, ingrediente, prajituri, retete, reteta_ingrediente, angajati, clienti, comenzi, comanda_prajituri, angajat_prajituri');

        // Verifica datele
        const tables = [
            'categorii', 'furnizori', 'ingrediente', 'prajituri', 'retete',
            'reteta_ingrediente', 'angajati', 'clienti', 'comenzi',
            'comanda_prajituri', 'angajat_prajituri'
        ];

        console.log('\nNumar inregistrari per tabel:');
        for (const table of tables) {
            const result = await pool.query(`SELECT COUNT(*) FROM ${table}`);
            console.log(`  ${table}: ${result.rows[0].count}`);
        }

    } catch (error) {
        console.error('Eroare la initializarea bazei de date:', error.message);
    } finally {
        await pool.end();
    }
}

initDatabase();
