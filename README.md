# Elevator Control System API

A RESTful API for managing an elevator control system, built for the AIM Consulting code challenge.

## Quick Start

### Using Docker

```bash
git clone <repository-url>
cd elevator-api
docker-compose up --build
```

The API will be available at `http://localhost:8080`

### Without Docker

```bash
npm install
npm run build
npm start
```

### Development Mode

```bash
npm run dev
```

## API Documentation

Swagger documentation is available at: http://localhost:8080/api-docs

## API Endpoints

**POST** `/elevator/request` - Request an elevator to your floor (hall call)

**POST** `/elevator/destination` - Select a destination floor (car call)

**GET** `/elevator/:id/floors` - Get all floors an elevator is servicing

**GET** `/elevator/:id/next` - Get the next floor to service

**GET** `/elevator/:id` - Get full status of a specific elevator

**GET** `/elevators` - Get status of all elevators

**GET** `/health` - Health check endpoint

## Usage Examples

### 1. Request an Elevator (Hall Call)

A person on floor 5 wants to go up:

```bash
curl -X POST http://localhost:8080/elevator/request \
  -H "Content-Type: application/json" \
  -d '{"currentFloor": 5, "direction": "UP"}'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "elevatorId": "550e8400-e29b-41d4-a716-446655440000",
    "requestedFloor": 5,
    "estimatedArrival": 12
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 2. Select a Destination Floor (Car Call)

A person inside the elevator selects floor 12:

```bash
curl -X POST http://localhost:8080/elevator/destination \
  -H "Content-Type: application/json" \
  -d '{"elevatorId": "550e8400-e29b-41d4-a716-446655440000", "destinationFloor": 12}'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "elevatorId": "550e8400-e29b-41d4-a716-446655440000",
    "destinationFloor": 12,
    "added": true,
    "message": "Floor added to queue"
  },
  "timestamp": "2024-01-15T10:30:05.000Z"
}
```

### 3. Get Elevator's Destination Floors (Button Illumination)

```bash
curl http://localhost:8080/elevator/550e8400-e29b-41d4-a716-446655440000/floors
```

**Response:**
```json
{
  "success": true,
  "data": {
    "elevatorId": "550e8400-e29b-41d4-a716-446655440000",
    "currentFloor": 5,
    "destinationFloors": [7, 12, 15],
    "direction": "UP"
  },
  "timestamp": "2024-01-15T10:30:10.000Z"
}
```

### 4. Get Next Floor to Service

```bash
curl http://localhost:8080/elevator/550e8400-e29b-41d4-a716-446655440000/next
```

**Response:**
```json
{
  "success": true,
  "data": {
    "elevatorId": "550e8400-e29b-41d4-a716-446655440000",
    "currentFloor": 5,
    "nextFloor": 7,
    "direction": "UP"
  },
  "timestamp": "2024-01-15T10:30:15.000Z"
}
```

### 5. Get All Elevators Status

```bash
curl http://localhost:8080/elevators
```

## Architecture

### Project Structure

```
elevator-api/
├── src/
│   ├── index.ts              # Application entry point
│   ├── controllers/
│   │   └── elevator.controller.ts
│   ├── services/
│   │   └── elevator.service.ts
│   ├── models/
│   │   └── elevator.model.ts
│   ├── routes/
│   │   └── elevator.routes.ts
│   └── types/
│       └── index.ts
├── tests/
│   └── elevator.test.ts
├── docker-compose.yml
├── Dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

### Design Decisions

The API contract is clearly defined through TypeScript interfaces and Swagger documentation. Dependent teams can begin integration immediately using the documented endpoints.

Layered architecture:
- Controllers: Handle HTTP request/response, validation
- Services: Business logic, elevator dispatch algorithm
- Models: Data structures and domain logic

Dispatch algorithm considers:
- Distance to requested floor
- Current direction of travel
- Number of pending stops
- Elevator idle status

### System Configuration

- Elevators: 4 cars
- Floors: 20 (configurable)
- Capacity: 10 passengers per car

## Testing

Run tests locally:

```bash
npm test
npm test -- --coverage
```

Run tests in Docker container:

```bash
docker-compose exec elevator-api npm test
docker-compose exec elevator-api npm test -- --coverage
```

## Configuration

Environment variables:
- `PORT` - Server port (default: 8080)
- `NODE_ENV` - Environment (default: development)

## API Response Format

All endpoints return a consistent response format:

```json
{
  "success": true,
  "data": {},
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

Error responses:

```json
{
  "success": false,
  "error": "Error message here",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Future Enhancements

- Persistence: Add database for state persistence
- WebSocket support: Real-time elevator position updates
- Advanced dispatch: Look-ahead scheduling, load balancing
- Authentication: API key or JWT auth for production
- Rate limiting: Prevent API abuse
- Metrics: Prometheus metrics endpoint


