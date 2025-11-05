import { Vehicle } from "../../../src/models/vehicle.model.js";
import { User } from "../../../src/models/user.model.js";

describe("Vehicle Model", () => {
  let user;

  beforeEach(async () => {
    user = await User.create({
      fullName: "Vehicle Owner",
      email: "owner@example.com",
      phone: "6666666666",
      password: "password123",
    });
  });

  describe("Vehicle Creation", () => {
    it("should create a vehicle with valid data", async () => {
      const vehicleData = {
        registration: "ABC1234",
        vehicleType: "car",
        make: "Toyota",
        model: "Camry",
        color: "White",
        owner: user._id,
      };

      const vehicle = await Vehicle.create(vehicleData);
      expect(vehicle).toHaveProperty("_id");
      expect(vehicle.registration).toBe("ABC1234");
      expect(vehicle.vehicleType).toBe("car");
    });

    it("should require registration", async () => {
      const vehicleData = {
        vehicleType: "car",
        make: "Toyota",
        model: "Camry",
        owner: user._id,
      };

      await expect(Vehicle.create(vehicleData)).rejects.toThrow();
    });

    it("should enforce unique registration", async () => {
      const vehicleData = {
        registration: "XYZ9999",
        vehicleType: "car",
        make: "Honda",
        model: "Civic",
        owner: user._id,
      };

      await Vehicle.create(vehicleData);
      await expect(Vehicle.create(vehicleData)).rejects.toThrow();
    });

    it("should uppercase registration number", async () => {
      const vehicleData = {
        registration: "abc1234",
        vehicleType: "suv",
        make: "Ford",
        model: "Explorer",
        owner: user._id,
      };

      const vehicle = await Vehicle.create(vehicleData);
      expect(vehicle.registration).toBe("ABC1234");
    });
  });

  describe("Vehicle Types", () => {
    it("should accept valid vehicle types", async () => {
      const types = ["motorcycle", "car", "suv", "bus"];

      for (const type of types) {
        const vehicle = await Vehicle.create({
          registration: `REG${Math.random().toString().slice(2, 8)}`,
          vehicleType: type,
          make: "Make",
          model: "Model",
          owner: user._id,
        });
        expect(vehicle.vehicleType).toBe(type);
      }
    });

    it("should reject invalid vehicle type", async () => {
      const vehicleData = {
        registration: "INVALID",
        vehicleType: "truck",
        make: "Make",
        model: "Model",
        owner: user._id,
      };

      await expect(Vehicle.create(vehicleData)).rejects.toThrow();
    });
  });
});
