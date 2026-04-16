import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Urban Farming Platform API",
      version: "1.0.0",
      description: "Interactive Urban Farming Platform - Backend API Documentation",
      contact: { name: "API Support" },
    },
    servers: [{ url: "http://localhost:3000", description: "Development server" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./src/routes/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
