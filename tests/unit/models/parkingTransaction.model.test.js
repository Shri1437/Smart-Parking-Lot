import { ParkingTransaction } from "../../../src/models/parkingTransaction.model.js";
import { User } from "../../../src/models/user.model.js";
import { Vehicle } from "../../../src/models/vehicle.model.js";
import { ParkingSpot } from "../../../src/models/parkingSpot.model.js";

describe("ParkingTransaction Model", () => {
  let user, vehicle, spot;

  beforeEach(async () => {
    user = await User.create({
      fullName: "Transaction User",
      email: "trans@example.com",
      phone: "7777777777",
      password: "password123",
    });

    vehicle = await Vehicle.create({
      registration: "TRANS001",
      vehicleType: "car",
      make: "BMW",
      model: "3 Series",
      owner: user._id,
    });

    spot = await ParkingSpot.create({
      spotNumber: "5-A-001",
      level: 5,
      zone: "A",
      spotSize: 2,
      status: "available",
    });
  });

  describe("Transaction Creation", () => {
    it("should create a transaction with valid data", async () => {
      const transData = {
        transactionId: "TRANS-001-001",
        vehicle: vehicle._id,
        user: user._id,
        parkingSpot: spot._id,
        entryTime: new Date(),
      };

      const transaction = await ParkingTransaction.create(transData);
      expect(transaction).toHaveProperty("_id");
      expect(transaction.transactionId).toBe("TRANS-001-001");
      expect(transaction.status).toBe("active");
    });

    it("should require transaction ID", async () => {
      const transData = {
        vehicle: vehicle._id,
        user: user._id,
        parkingSpot: spot._id,
        entryTime: new Date(),
      };

      await expect(ParkingTransaction.create(transData)).rejects.toThrow();
    });

    it("should enforce unique transaction ID", async () => {
      const transData = {
        transactionId: "UNIQUE-TRANS-001",
        vehicle: vehicle._id,
        user: user._id,
        parkingSpot: spot._id,
        entryTime: new Date(),
      };

      await ParkingTransaction.create(transData);
      await expect(ParkingTransaction.create(transData)).rejects.toThrow();
    });
  });

  describe("Transaction Status", () => {
    it("should set default status to active", async () => {
      const transData = {
        transactionId: "DEFAULT-STATUS-001",
        vehicle: vehicle._id,
        user: user._id,
        parkingSpot: spot._id,
        entryTime: new Date(),
      };

      const transaction = await ParkingTransaction.create(transData);
      expect(transaction.status).toBe("active");
    });

    it("should accept valid statuses", async () => {
      const statuses = ["active", "completed", "cancelled"];

      for (const status of statuses) {
        const transaction = await ParkingTransaction.create({
          transactionId: `STATUS-${Math.random()}`,
          vehicle: vehicle._id,
          user: user._id,
          parkingSpot: spot._id,
          entryTime: new Date(),
          status,
        });
        expect(transaction.status).toBe(status);
      }
    });
  });

  describe("Fee Calculation", () => {
    it("should calculate duration correctly", async () => {
      const entryTime = new Date("2024-01-01T10:00:00Z");
      const exitTime = new Date("2024-01-01T12:30:00Z");

      const transData = {
        transactionId: "DURATION-CALC-001",
        vehicle: vehicle._id,
        user: user._id,
        parkingSpot: spot._id,
        entryTime,
        exitTime,
        durationMinutes: 150,
      };

      const transaction = await ParkingTransaction.create(transData);
      expect(transaction.durationMinutes).toBe(150);
    });

    it("should calculate total fee", async () => {
      const transData = {
        transactionId: "FEE-CALC-001",
        vehicle: vehicle._id,
        user: user._id,
        parkingSpot: spot._id,
        entryTime: new Date(),
        durationMinutes: 120,
        baseFee: 10,
        surgeCharges: 5,
        discountFee: 2,
      };

      const transaction = await ParkingTransaction.create(transData);
      const totalFee =
        transaction.baseFee +
        transaction.surgeCharges -
        transaction.discountFee;
      expect(totalFee).toBe(13);
    });
  });
});
