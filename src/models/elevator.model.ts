import { v4 as uuidv4 } from 'uuid';
import { Elevator, ElevatorDirection, ElevatorStatus } from '../types';

/**
 * Elevator Model - Represents a single elevator car
 */
export class ElevatorModel implements Elevator {
  id: string;
  currentFloor: number;
  direction: ElevatorDirection;
  status: ElevatorStatus;
  destinationFloors: number[];
  capacity: number;
  currentPassengers: number;

  constructor(
    startingFloor: number = 1,
    capacity: number = 10
  ) {
    this.id = uuidv4();
    this.currentFloor = startingFloor;
    this.direction = ElevatorDirection.IDLE;
    this.status = ElevatorStatus.STOPPED;
    this.destinationFloors = [];
    this.capacity = capacity;
    this.currentPassengers = 0;
  }

  /**
   * Add a destination floor to the elevator's queue
   */
  addDestination(floor: number): boolean {
    if (this.destinationFloors.includes(floor)) {
      return false; // Already queued
    }
    
    this.destinationFloors.push(floor);
    this.sortDestinations();
    this.updateDirection();
    return true;
  }

  /**
   * Remove a floor from destinations (when reached)
   */
  removeDestination(floor: number): void {
    this.destinationFloors = this.destinationFloors.filter(f => f !== floor);
    this.updateDirection();
  }

  /**
   * Get the next floor to service
   */
  getNextFloor(): number | null {
    if (this.destinationFloors.length === 0) {
      return null;
    }
    return this.destinationFloors[0];
  }

  /**
   * Sort destinations based on current direction for efficiency
   */
  private sortDestinations(): void {
    if (this.direction === ElevatorDirection.UP) {
      // Going up: serve floors above first, then floors below
      const above = this.destinationFloors.filter(f => f >= this.currentFloor).sort((a, b) => a - b);
      const below = this.destinationFloors.filter(f => f < this.currentFloor).sort((a, b) => b - a);
      this.destinationFloors = [...above, ...below];
    } else if (this.direction === ElevatorDirection.DOWN) {
      // Going down: serve floors below first, then floors above
      const below = this.destinationFloors.filter(f => f <= this.currentFloor).sort((a, b) => b - a);
      const above = this.destinationFloors.filter(f => f > this.currentFloor).sort((a, b) => a - b);
      this.destinationFloors = [...below, ...above];
    } else {
      // Idle: just sort by distance from current floor
      this.destinationFloors.sort((a, b) => {
        return Math.abs(a - this.currentFloor) - Math.abs(b - this.currentFloor);
      });
    }
  }

  /**
   * Update direction based on destination queue
   */
  private updateDirection(): void {
    const nextFloor = this.getNextFloor();
    
    if (nextFloor === null) {
      this.direction = ElevatorDirection.IDLE;
      this.status = ElevatorStatus.STOPPED;
    } else if (nextFloor > this.currentFloor) {
      this.direction = ElevatorDirection.UP;
      this.status = ElevatorStatus.MOVING;
    } else if (nextFloor < this.currentFloor) {
      this.direction = ElevatorDirection.DOWN;
      this.status = ElevatorStatus.MOVING;
    } else {
      this.direction = ElevatorDirection.IDLE;
      this.status = ElevatorStatus.DOORS_OPEN;
    }
  }

  /**
   * Serialize to plain object
   */
  toJSON(): Elevator {
    return {
      id: this.id,
      currentFloor: this.currentFloor,
      direction: this.direction,
      status: this.status,
      destinationFloors: [...this.destinationFloors],
      capacity: this.capacity,
      currentPassengers: this.currentPassengers
    };
  }
}
