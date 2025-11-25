/**
 * Elevator Control System - Type Definitions
 */

export enum ElevatorDirection {
  UP = 'UP',
  DOWN = 'DOWN',
  IDLE = 'IDLE'
}

export enum ElevatorStatus {
  MOVING = 'MOVING',
  STOPPED = 'STOPPED',
  DOORS_OPEN = 'DOORS_OPEN',
  MAINTENANCE = 'MAINTENANCE'
}

export interface Elevator {
  id: string;
  currentFloor: number;
  direction: ElevatorDirection;
  status: ElevatorStatus;
  destinationFloors: number[];
  capacity: number;
  currentPassengers: number;
}

export interface FloorRequest {
  floor: number;
  direction: ElevatorDirection;
  requestedAt: Date;
}

export interface DestinationRequest {
  elevatorId: string;
  destinationFloor: number;
  requestedAt: Date;
}

export interface ElevatorAssignment {
  elevatorId: string;
  requestedFloor: number;
  estimatedArrival: number; // seconds
}

// API Request/Response types
export interface RequestElevatorBody {
  currentFloor: number;
  direction: ElevatorDirection;
}

export interface RequestDestinationBody {
  elevatorId: string;
  destinationFloor: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

// Service response types
export interface ElevatorFloorsResponse {
  elevatorId: string;
  currentFloor: number;
  destinationFloors: number[];
  direction: ElevatorDirection;
}

export interface NextFloorResponse {
  elevatorId: string;
  currentFloor: number;
  nextFloor: number | null;
  direction: ElevatorDirection;
}
