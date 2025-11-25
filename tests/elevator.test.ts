import { ElevatorModel } from '../src/models/elevator.model';
import { ElevatorService } from '../src/services/elevator.service';
import { ElevatorDirection, ElevatorStatus } from '../src/types';

describe('ElevatorModel', () => {
  let elevator: ElevatorModel;

  beforeEach(() => {
    elevator = new ElevatorModel(1, 10);
  });

  test('should initialize with correct defaults', () => {
    expect(elevator.currentFloor).toBe(1);
    expect(elevator.direction).toBe(ElevatorDirection.IDLE);
    expect(elevator.status).toBe(ElevatorStatus.STOPPED);
    expect(elevator.destinationFloors).toHaveLength(0);
    expect(elevator.capacity).toBe(10);
  });

  test('should add destination floor', () => {
    const added = elevator.addDestination(5);
    expect(added).toBe(true);
    expect(elevator.destinationFloors).toContain(5);
  });

  test('should not add duplicate destination', () => {
    elevator.addDestination(5);
    const addedAgain = elevator.addDestination(5);
    expect(addedAgain).toBe(false);
    expect(elevator.destinationFloors.filter(f => f === 5)).toHaveLength(1);
  });

  test('should update direction when destination added', () => {
    elevator.currentFloor = 3;
    elevator.addDestination(7);
    expect(elevator.direction).toBe(ElevatorDirection.UP);

    const elevator2 = new ElevatorModel(10, 10);
    elevator2.addDestination(3);
    expect(elevator2.direction).toBe(ElevatorDirection.DOWN);
  });

  test('should return next floor correctly', () => {
    elevator.addDestination(5);
    elevator.addDestination(3);
    const next = elevator.getNextFloor();
    expect(next).toBe(3); // Closer floor first when idle
  });

  test('should remove destination', () => {
    elevator.addDestination(5);
    elevator.addDestination(7);
    elevator.removeDestination(5);
    expect(elevator.destinationFloors).not.toContain(5);
    expect(elevator.destinationFloors).toContain(7);
  });
});

describe('ElevatorService', () => {
  let service: ElevatorService;

  beforeEach(() => {
    service = new ElevatorService(2, 10);
  });

  test('should initialize with correct number of elevators', () => {
    const elevators = service.getAllElevators();
    expect(elevators).toHaveLength(2);
  });

  test('should assign elevator on request', () => {
    const assignment = service.requestElevator(5, ElevatorDirection.UP);
    expect(assignment).toHaveProperty('elevatorId');
    expect(assignment).toHaveProperty('requestedFloor', 5);
    expect(assignment).toHaveProperty('estimatedArrival');
  });

  test('should add destination to elevator', () => {
    const elevators = service.getAllElevators();
    const elevatorId = elevators[0].id;

    const added = service.addDestination(elevatorId, 7);
    expect(added).toBe(true);

    const floors = service.getElevatorFloors(elevatorId);
    expect(floors.destinationFloors).toContain(7);
  });

  test('should throw error for invalid elevator', () => {
    expect(() => {
      service.addDestination('invalid-id', 5);
    }).toThrow('not found');
  });

  test('should throw error for invalid floor', () => {
    const elevators = service.getAllElevators();
    const elevatorId = elevators[0].id;

    expect(() => {
      service.addDestination(elevatorId, 15); // Building only has 10 floors
    }).toThrow('Invalid floor');
  });

  test('should get next floor for elevator', () => {
    const elevators = service.getAllElevators();
    const elevatorId = elevators[0].id;

    service.addDestination(elevatorId, 5);
    const next = service.getNextFloor(elevatorId);

    expect(next.elevatorId).toBe(elevatorId);
    expect(next.nextFloor).toBe(5);
  });

  test('should return null for next floor when no destinations', () => {
    const elevators = service.getAllElevators();
    const elevatorId = elevators[0].id;

    const next = service.getNextFloor(elevatorId);
    expect(next.nextFloor).toBeNull();
  });
});
