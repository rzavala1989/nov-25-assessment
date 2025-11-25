import { Request, Response } from 'express';
import { elevatorService } from '../services/elevator.service';
import {
  RequestElevatorBody,
  RequestDestinationBody,
  ApiResponse,
  ElevatorDirection
} from '../types';

/**
 * Elevator Controller - HTTP request handlers
 */
export class ElevatorController {
  /**
   * POST /elevator/request
   * Request an elevator to a floor (hall call)
   */
  static requestElevator(req: Request, res: Response): void {
    try {
      const { currentFloor, direction } = req.body as RequestElevatorBody;

      // Validation
      if (typeof currentFloor !== 'number') {
        res.status(400).json({
          success: false,
          error: 'currentFloor is required and must be a number',
          timestamp: new Date().toISOString()
        } as ApiResponse<null>);
        return;
      }

      if (!direction || !Object.values(ElevatorDirection).includes(direction)) {
        res.status(400).json({
          success: false,
          error: `direction must be one of: ${Object.values(ElevatorDirection).join(', ')}`,
          timestamp: new Date().toISOString()
        } as ApiResponse<null>);
        return;
      }

      const assignment = elevatorService.requestElevator(currentFloor, direction);

      res.status(200).json({
        success: true,
        data: assignment,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({
        success: false,
        error: message,
        timestamp: new Date().toISOString()
      } as ApiResponse<null>);
    }
  }

  /**
   * POST /elevator/destination
   * Request to go to a destination floor (car call)
   */
  static requestDestination(req: Request, res: Response): void {
    try {
      const { elevatorId, destinationFloor } = req.body as RequestDestinationBody;

      // Validation
      if (!elevatorId || typeof elevatorId !== 'string') {
        res.status(400).json({
          success: false,
          error: 'elevatorId is required and must be a string',
          timestamp: new Date().toISOString()
        } as ApiResponse<null>);
        return;
      }

      if (typeof destinationFloor !== 'number') {
        res.status(400).json({
          success: false,
          error: 'destinationFloor is required and must be a number',
          timestamp: new Date().toISOString()
        } as ApiResponse<null>);
        return;
      }

      const added = elevatorService.addDestination(elevatorId, destinationFloor);

      res.status(200).json({
        success: true,
        data: {
          elevatorId,
          destinationFloor,
          added,
          message: added ? 'Floor added to queue' : 'Floor already in queue'
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      const status = message.includes('not found') ? 404 : 400;
      res.status(status).json({
        success: false,
        error: message,
        timestamp: new Date().toISOString()
      } as ApiResponse<null>);
    }
  }

  /**
   * GET /elevator/:id/floors
   * Get all destination floors for an elevator (button illumination)
   */
  static getElevatorFloors(req: Request, res: Response): void {
    try {
      const { id } = req.params;

      const floors = elevatorService.getElevatorFloors(id);

      res.status(200).json({
        success: true,
        data: floors,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      const status = message.includes('not found') ? 404 : 400;
      res.status(status).json({
        success: false,
        error: message,
        timestamp: new Date().toISOString()
      } as ApiResponse<null>);
    }
  }

  /**
   * GET /elevator/:id/next
   * Get the next floor an elevator needs to service
   */
  static getNextFloor(req: Request, res: Response): void {
    try {
      const { id } = req.params;

      const nextFloor = elevatorService.getNextFloor(id);

      res.status(200).json({
        success: true,
        data: nextFloor,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      const status = message.includes('not found') ? 404 : 400;
      res.status(status).json({
        success: false,
        error: message,
        timestamp: new Date().toISOString()
      } as ApiResponse<null>);
    }
  }

  /**
   * GET /elevators
   * Get status of all elevators
   */
  static getAllElevators(req: Request, res: Response): void {
    try {
      const elevators = elevatorService.getAllElevators();

      res.status(200).json({
        success: true,
        data: elevators,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({
        success: false,
        error: message,
        timestamp: new Date().toISOString()
      } as ApiResponse<null>);
    }
  }

  /**
   * GET /elevator/:id
   * Get status of a specific elevator
   */
  static getElevator(req: Request, res: Response): void {
    try {
      const { id } = req.params;

      const elevator = elevatorService.getElevator(id);

      if (!elevator) {
        res.status(404).json({
          success: false,
          error: `Elevator ${id} not found`,
          timestamp: new Date().toISOString()
        } as ApiResponse<null>);
        return;
      }

      res.status(200).json({
        success: true,
        data: elevator,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({
        success: false,
        error: message,
        timestamp: new Date().toISOString()
      } as ApiResponse<null>);
    }
  }
}
