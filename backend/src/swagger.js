import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Ethiopian Technology Authority (ETA) — Platform API",
      version: "1.0.0",
      description: "RESTful API for the ETA Enterprise Platform. All endpoints require a Bearer JWT unless marked public.",
      contact: { name: "ETA ICT Department", email: "ict@eta.gov.et" },
    },
    servers: [
      { url: "http://localhost:4000/api", description: "Local Dev" },
      { url: "https://api.eta.gov.et/api", description: "Production" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./src/routes/*.js"],
};

export const swaggerSpec = swaggerJsdoc(options);
