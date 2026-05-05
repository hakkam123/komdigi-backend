const swaggerJsdoc = require('swagger-jsdoc');
const { config } = require('./env');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Humas Komdigi Backend API',
      version: '1.0.0',
      description: 'Dokumentasi API untuk sistem backend Humas Komdigi',
      contact: {
        name: 'Developer',
      },
    },
    servers: [
      {
        url: `http://localhost:${config.PORT || 3000}`,
        description: 'Development server',
      },
    ],
    tags: [
      {
        name: 'Public',
        description: 'API yang bisa diakses tanpa login',
      },
      {
        name: 'Admin',
        description: 'API khusus untuk administrator (Butuh Cookie Token)',
      },
      {
        name: 'Auth',
        description: 'API untuk Autentikasi',
      },
      {
        name: 'Category',
        description: 'API untuk manajemen kategori',
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token',
        },
      },
    },
  },
  // Path ke file yang berisi anotasi Swagger
  apis: ['./src/api/routes/*.js', './src/application/dtos/*.js'], 
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
