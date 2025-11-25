import express, { Request, Response } from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import elevatorRoutes from './routes/elevator.routes';
import { ElevatorController } from './controllers/elevator.controller';

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(express.json());

// Swagger configuration
const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Elevator Control System API',
      version: '1.0.0',
      description: `
# Elevator Control System API

A RESTful API for managing an elevator control system. This API allows dependent teams to integrate with the elevator system for testing and development.

## Core Scenarios

1. **Hall Call**: A person requests an elevator be sent to their current floor
2. **Car Call**: A person requests to be brought to a specific floor
3. **Floor Query**: An elevator car requests all floors it needs to service
4. **Next Floor Query**: An elevator car requests the next floor to service

## Architecture

- **4 Elevators** serving a **20-floor building**
- Simple dispatch algorithm prioritizing closest/idle elevators
- In-memory state management (resets on restart)

## Getting Started

Use the endpoints below to interact with the elevator system. All responses follow a consistent format with \`success\`, \`data\`, and \`timestamp\` fields.
      `,
      contact: {
        name: 'API Support'
      }
    },
    servers: [
      {
        url: 'http://localhost:8080',
        description: 'Development server'
      }
    ]
  },
  apis: ['./src/routes/*.ts', './dist/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/elevator', elevatorRoutes);

/**
 * @swagger
 * /elevators:
 *   get:
 *     summary: Get all elevators
 *     description: Returns status of all elevators in the system
 *     tags: [Elevator Status]
 *     responses:
 *       200:
 *         description: List of all elevators
 */
app.get('/elevators', ElevatorController.getAllElevators);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint with API info
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    name: 'Elevator Control System API',
    version: '1.0.0',
    documentation: '/api-docs',
    endpoints: {
      'POST /elevator/request': 'Request an elevator to your floor',
      'POST /elevator/destination': 'Select a destination floor',
      'GET /elevator/:id/floors': 'Get all destination floors for an elevator',
      'GET /elevator/:id/next': 'Get the next floor to service',
      'GET /elevator/:id': 'Get elevator status',
      'GET /elevators': 'Get all elevators status',
      'GET /health': 'Health check'
    }
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: `Cannot ${req.method} ${req.path}`,
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║           Elevator Control System API                       ║
╠════════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:${PORT}                   ║
║  API Documentation: http://localhost:${PORT}/api-docs          ║
║  Health Check:      http://localhost:${PORT}/health            ║
╚════════════════════════════════════════════════════════════╝
  `);
});

export default app;
