import { User } from "../../../src/models/user.model.js";
import { Vehicle } from "../../../src/models/vehicle.model.js";
import VehicleService from "../../../src/services/vehicle.service.js";

describe("Vehicle Service", () => {
  let userId;

  beforeEach(async () => {
    const user = await User.create({
      fullName: "Vehicle Service Owner",
      email: "vehicleowner@example.com",
      phone: "1313131313",
      password: "password123",
    });
    userId = user._id;
  });

  describe("Register Vehicle", () => {
    it("should register a vehicle successfully", async () => {
      const vehicleData = {
        registration: "VEH001",
        vehicleType: "car",
        make: "Audi",
        model: "A4",
        color: "Black",
        owner: userId,
      };

      const vehicle = await VehicleService.registerVehicle(vehicleData);
      expect(vehicle).toHaveProperty("_id");
      expect(vehicle.registration).toBe("VEH001");
    });

    it("should throw error for duplicate registration", async () => {
      const vehicleData = {
        registration: "DUP001",
        vehicleType: "car",
        make: "Toyota",
        model: "Corolla",
        owner: userId,
      };

      await VehicleService.registerVehicle(vehicleData);

      await expect(
        VehicleService.registerVehicle(vehicleData)
      ).rejects.toThrow();
    });
  });

  describe("Get Vehicle", () => {
    let vehicleId;

    beforeEach(async () => {
      const vehicle = await VehicleService.registerVehicle({
        registration: "GET001",
        vehicleType: "suv",
        make: "Nissan",
        model: "Qashqai",
        owner: userId,
      });
      vehicleId = vehicle._id;
    });

    it("should get vehicle by ID", async () => {
      const vehicle = await VehicleService.getVehicleById(vehicleId);
      expect(vehicle._id.toString()).toBe(vehicleId.toString());
    });

    it("should get all vehicles by owner", async () => {
      const vehicles = await VehicleService.getVehiclesByOwner(userId);
      expect(Array.isArray(vehicles)).toBe(true);
      expect(vehicles.length).toBeGreaterThan(0);
    });

    it("should get vehicle by registration", async () => {
      const vehicle = await VehicleService.getVehicleByRegistration("GET001");
      expect(vehicle.registration).toBe("GET001");
    });
  });

  describe("Update Vehicle", () => {
    let vehicleId;

    beforeEach(async () => {
      const vehicle = await VehicleService.registerVehicle({
        registration: "UPD001",
        vehicleType: "car",
        make: "Honda",
        model: "Accord",
        owner: userId,
      });
      vehicleId = vehicle._id;
    });

    it("should update vehicle details", async () => {
      const updateData = {
        color: "Red",
      };

      const updated = await VehicleService.updateVehicle(vehicleId, updateData);
      expect(updated.color).toBe("Red");
    });
  });

  describe("Delete Vehicle", () => {
    let vehicleId;

    beforeEach(async () => {
      const vehicle = await VehicleService.registerVehicle({
        registration: "DEL001",
        vehicleType: "motorcycle",
        make: "Harley",
        model: "Sportster",
        owner: userId,
      });
      vehicleId = vehicle._id;
    });

    it("should soft delete vehicle", async () => {
      await VehicleService.deleteVehicle(vehicleId);

      const vehicle = await Vehicle.findById(vehicleId);
      expect(vehicle.isActive).toBe(false);
    });
  });
});
