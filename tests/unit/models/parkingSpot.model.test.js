import { ParkingSpot } from "../../../src/models/parkingSpot.model.js";

describe("ParkingSpot Model", () => {
  describe("Parking Spot Creation", () => {
    it("should create a parking spot with valid data", async () => {
      const spotData = {
        spotNumber: "1-A-001",
        level: 1,
        zone: "A",
        spotSize: 2,
        status: "available",
      };

      const spot = await ParkingSpot.create(spotData);
      expect(spot).toHaveProperty("_id");
      expect(spot.spotNumber).toBe("1-A-001");
      expect(spot.status).toBe("available");
    });

    it("should require spot number", async () => {
      const spotData = {
        level: 1,
        zone: "A",
        spotSize: 2,
        status: "available",
      };

      await expect(ParkingSpot.create(spotData)).rejects.toThrow();
    });

    it("should enforce unique spot number", async () => {
      const spotData = {
        spotNumber: "2-B-001",
        level: 2,
        zone: "B",
        spotSize: 2,
        status: "available",
      };

      await ParkingSpot.create(spotData);
      await expect(ParkingSpot.create(spotData)).rejects.toThrow();
    });
  });

  describe("Spot Attributes", () => {
    it("should set default status to available", async () => {
      const spotData = {
        spotNumber: "3-C-001",
        level: 3,
        zone: "C",
        spotSize: 3,
      };

      const spot = await ParkingSpot.create(spotData);
      expect(spot.status).toBe("available");
    });

    it("should accept valid spot statuses", async () => {
      const statuses = ["available", "occupied", "reserved", "maintenance"];

      for (const status of statuses) {
        const spot = await ParkingSpot.create({
          spotNumber: `${Math.random()}-D-${Math.random()}`,
          level: 0,
          zone: "D",
          spotSize: 1,
          status,
        });
        expect(spot.status).toBe(status);
      }
    });

    it("should reject invalid spot size", async () => {
      const spotData = {
        spotNumber: "4-A-001",
        level: 4,
        zone: "A",
        spotSize: 5,
        status: "available",
      };

      await expect(ParkingSpot.create(spotData)).rejects.toThrow();
    });
  });
});
