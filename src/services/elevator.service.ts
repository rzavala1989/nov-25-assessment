import { ElevatorModel } from '../models/elevator.model';
import {
  ElevatorDirection,
  ElevatorAssignment,
  ElevatorFloorsResponse,
  NextFloorResponse,
  Elevator
} from '../types';

/**
 * Elevator Service - Core business logic for elevator control system
 * 
 * This service manages a fleet of elevators and handles:
 * - Elevator assignment for floor requests
 * - Destination floor management
 * - Status queries
 */
export class ElevatorService {
  private elevators: Map<string, ElevatorModel>;
  private readonly totalFloors: number;

  constructor(numberOfElevators: number = 4, totalFloors: number = 10) {
    this.elevators = new Map();
    this.totalFloors = totalFloors;

    // Initialize elevator fleet
    for (let i = 0; i < numberOfElevators; i++) {
      const elevator = new ElevatorModel(1, 10);
      this.elevators.set(elevator.id, elevator);
    }
  }

  /**
   * Request an elevator to a specific floor
   * Uses a simple dispatch algorithm to find the best elevator
   */
  requestElevator(floor: number, direction: ElevatorDirection): ElevatorAssignment {
    this.validateFloor(floor);

    const bestElevator = this.findBestElevator(floor, direction);
    bestElevator.addDestination(floor);

    const estimatedArrival = this.calculateETA(bestElevator, floor);

    return {
      elevatorId: bestElevator.id,
      requestedFloor: floor,
      estimatedArrival
    };
  }

  /**
   * Add a destination floor for passengers inside an elevator
   */
  addDestination(elevatorId: string, destinationFloor: number): boolean {
    this.validateFloor(destinationFloor);

    const elevator = this.elevators.get(elevatorId);
    if (!elevator) {
      throw new Error(`Elevator ${elevatorId} not found`);
    }

    return elevator.addDestination(destinationFloor);
  }

  /**
   * Get all destination floors for an elevator (for button illumination)
   */
  getElevatorFloors(elevatorId: string): ElevatorFloorsResponse {
    const elevator = this.elevators.get(elevatorId);
    if (!elevator) {
      throw new Error(`Elevator ${elevatorId} not found`);
    }

    return {
      elevatorId: elevator.id,
      currentFloor: elevator.currentFloor,
      destinationFloors: [...elevator.destinationFloors],
      direction: elevator.direction
    };
  }

  /**
   * Get the next floor an elevator needs to service
   */
  getNextFloor(elevatorId: string): NextFloorResponse {
    const elevator = this.elevators.get(elevatorId);
    if (!elevator) {
      throw new Error(`Elevator ${elevatorId} not found`);
    }

    return {
      elevatorId: elevator.id,
      currentFloor: elevator.currentFloor,
      nextFloor: elevator.getNextFloor(),
      direction: elevator.direction
    };
  }

  /**
   * Get status of all elevators
   */
  getAllElevators(): Elevator[] {
    return Array.from(this.elevators.values()).map(e => e.toJSON());
  }

  /**
   * Get a specific elevator by ID
   */
  getElevator(elevatorId: string): Elevator | null {
    const elevator = this.elevators.get(elevatorId);
    return elevator ? elevator.toJSON() : null;
  }

  /**
   * Find the best elevator to service a floor request
   * Simple algorithm: closest idle or already-heading-that-direction elevator
   */
  private findBestElevator(floor: number, direction: ElevatorDirection): ElevatorModel {
    let bestElevator: ElevatorModel | null = null;
    let bestScore = Infinity;

    for (const elevator of this.elevators.values()) {
      const score = this.calculateDispatchScore(elevator, floor, direction);
      if (score < bestScore) {
        bestScore = score;
        bestElevator = elevator;
      }
    }

    // Fallback to first elevator if somehow none found
    if (!bestElevator) {
      bestElevator = this.elevators.values().next().value ?? null;
    }

    return bestElevator!;
  }

  /**
   * Calculate dispatch score (lower is better)
   * Considers: distance, direction alignment, current load
   */
  private calculateDispatchScore(
    elevator: ElevatorModel,
    targetFloor: number,
    requestDirection: ElevatorDirection
  ): number {
    const distance = Math.abs(elevator.currentFloor - targetFloor);
    let score = distance;

    // Prefer idle elevators
    if (elevator.direction === ElevatorDirection.IDLE) {
      score -= 2;
    }
    // Prefer elevators heading toward the floor in the right direction
    else if (elevator.direction === requestDirection) {
      if (
        (requestDirection === ElevatorDirection.UP && elevator.currentFloor <= targetFloor) ||
        (requestDirection === ElevatorDirection.DOWN && elevator.currentFloor >= targetFloor)
      ) {
        score -= 1; // Already heading that way
      } else {
        score += 5; // Would have to reverse
      }
    } else {
      score += 3; // Going opposite direction
    }

    // Factor in how many stops are queued
    score += elevator.destinationFloors.length * 0.5;

    return score;
  }

  /**
   * Calculate estimated time of arrival in seconds
   */
  private calculateETA(elevator: ElevatorModel, targetFloor: number): number {
    const floorsToTravel = Math.abs(elevator.currentFloor - targetFloor);
    const stopsBeforeTarget = elevator.destinationFloors.filter(f => {
      if (targetFloor > elevator.currentFloor) {
        return f < targetFloor && f > elevator.currentFloor;
      }
      return f > targetFloor && f < elevator.currentFloor;
    }).length;

    // Assume 3 seconds per floor, 5 seconds per stop
    return floorsToTravel * 3 + stopsBeforeTarget * 5;
  }

  /**
   * Validate floor number is within building range
   */
  private validateFloor(floor: number): void {
    if (floor < 1 || floor > this.totalFloors) {
      throw new Error(`Invalid floor: ${floor}. Building has floors 1-${this.totalFloors}`);
    }
  }
}

// Singleton instance for the application
export const elevatorService = new ElevatorService(4, 20);
