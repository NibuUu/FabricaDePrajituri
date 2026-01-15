const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API Fabrica de Prajituri',
            version: '1.0.0',
            description: 'API REST pentru gestionarea unei fabrici de prajituri - Cerinta 7 Proiect Baze de Date',
            contact: {
                name: 'Nibu'
            }
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Server dezvoltare'
            }
        ],
        tags: [
            { name: 'Categorii', description: 'Operatii CRUD pentru categorii de prajituri' },
            { name: 'Furnizori', description: 'Operatii CRUD pentru furnizori' },
            { name: 'Ingrediente', description: 'Operatii CRUD pentru ingrediente' },
            { name: 'Prajituri', description: 'Operatii CRUD pentru prajituri' },
            { name: 'Retete', description: 'Operatii CRUD pentru retete' },
            { name: 'Angajati', description: 'Operatii CRUD pentru angajati' },
            { name: 'Clienti', description: 'Operatii CRUD pentru clienti' },
            { name: 'Comenzi', description: 'Operatii CRUD pentru comenzi' },
            { name: 'Cautare', description: 'Cautare cu criterii multiple' }
        ]
    },
    apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
