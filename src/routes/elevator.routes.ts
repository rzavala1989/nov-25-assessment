import { Router } from 'express';
import { ElevatorController } from '../controllers/elevator.controller';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     ElevatorDirection:
 *       type: string
 *       enum: [UP, DOWN, IDLE]
 *     ElevatorStatus:
 *       type: string
 *       enum: [MOVING, STOPPED, DOORS_OPEN, MAINTENANCE]
 *     Elevator:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         currentFloor:
 *           type: integer
 *         direction:
 *           $ref: '#/components/schemas/ElevatorDirection'
 *         status:
 *           $ref: '#/components/schemas/ElevatorStatus'
 *         destinationFloors:
 *           type: array
 *           items:
 *             type: integer
 *         capacity:
 *           type: integer
 *         currentPassengers:
 *           type: integer
 *     ApiResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         data:
 *           type: object
 *         error:
 *           type: string
 *         timestamp:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /elevator/request:
 *   post:
 *     summary: Request an elevator to your floor (hall call)
 *     description: A person on a floor presses the up or down button to request an elevator
 *     tags: [Elevator Requests]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentFloor
 *               - direction
 *             properties:
 *               currentFloor:
 *                 type: integer
 *                 description: The floor the person is currently on
 *                 example: 5
 *               direction:
 *                 $ref: '#/components/schemas/ElevatorDirection'
 *                 example: UP
 *     responses:
 *       200:
 *         description: Elevator assigned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     elevatorId:
 *                       type: string
 *                     requestedFloor:
 *                       type: integer
 *                     estimatedArrival:
 *                       type: integer
 *                       description: Estimated arrival time in seconds
 *       400:
 *         description: Invalid request parameters
 */
router.post('/request', ElevatorController.requestElevator);

/**
 * @swagger
 * /elevator/destination:
 *   post:
 *     summary: Select a destination floor (car call)
 *     description: A person inside an elevator presses a floor button
 *     tags: [Elevator Requests]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - elevatorId
 *               - destinationFloor
 *             properties:
 *               elevatorId:
 *                 type: string
 *                 format: uuid
 *                 description: The ID of the elevator car
 *               destinationFloor:
 *                 type: integer
 *                 description: The floor the person wants to go to
 *                 example: 15
 *     responses:
 *       200:
 *         description: Destination added successfully
 *       400:
 *         description: Invalid request parameters
 *       404:
 *         description: Elevator not found
 */
router.post('/destination', ElevatorController.requestDestination);

/**
 * @swagger
 * /elevator/{id}/floors:
 *   get:
 *     summary: Get all destination floors for an elevator
 *     description: Returns all floors the elevator is scheduled to service (for illuminating floor buttons)
 *     tags: [Elevator Status]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Elevator ID
 *     responses:
 *       200:
 *         description: List of destination floors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     elevatorId:
 *                       type: string
 *                     currentFloor:
 *                       type: integer
 *                     destinationFloors:
 *                       type: array
 *                       items:
 *                         type: integer
 *                     direction:
 *                       $ref: '#/components/schemas/ElevatorDirection'
 *       404:
 *         description: Elevator not found
 */
router.get('/:id/floors', ElevatorController.getElevatorFloors);

/**
 * @swagger
 * /elevator/{id}/next:
 *   get:
 *     summary: Get the next floor to service
 *     description: Returns the next floor the elevator should stop at
 *     tags: [Elevator Status]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Elevator ID
 *     responses:
 *       200:
 *         description: Next floor information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     elevatorId:
 *                       type: string
 *                     currentFloor:
 *                       type: integer
 *                     nextFloor:
 *                       type: integer
 *                       nullable: true
 *                     direction:
 *                       $ref: '#/components/schemas/ElevatorDirection'
 *       404:
 *         description: Elevator not found
 */
router.get('/:id/next', ElevatorController.getNextFloor);

/**
 * @swagger
 * /elevator/{id}:
 *   get:
 *     summary: Get elevator status
 *     description: Returns the full status of a specific elevator
 *     tags: [Elevator Status]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Elevator ID
 *     responses:
 *       200:
 *         description: Elevator status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Elevator'
 *       404:
 *         description: Elevator not found
 */
router.get('/:id', ElevatorController.getElevator);

export default router;
