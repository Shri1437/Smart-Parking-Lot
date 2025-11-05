import { ParkingSpot } from "../../../src/models/parkingSpot.model.js";
import ParkingAllocationService from "../../../src/services/parkingAllocation.service.js";

describe("Parking Allocation Service", () => {
  beforeEach(async () => {
    for (let i = 0; i < 50; i++) {
      await ParkingSpot.create({
        spotNumber: `${Math.floor(i / 25)}-A-${String(i % 25).padStart(
          3,
          "0"
        )}`,
        level: Math.floor(i / 25),
        zone: "A",
        spotSize: (i % 4) + 1,
        status: "available",
      });
    }
  });

  describe("Allocate Spot", () => {
    it("should allocate spot for car", async () => {
      const spot = await ParkingAllocationService.allocateSpot("car");
      expect(spot).toHaveProperty("_id");
      expect(spot.spotSize).toBeGreaterThanOrEqual(2);
    });

    it("should allocate spot for motorcycle", async () => {
      const spot = await ParkingAllocationService.allocateSpot("motorcycle");
      expect(spot.spotSize).toBeGreaterThanOrEqual(1);
    });

    it("should allocate spot for suv", async () => {
      const spot = await ParkingAllocationService.allocateSpot("suv");
      expect(spot.spotSize).toBeGreaterThanOrEqual(3);
    });

    it("should allocate spot for bus", async () => {
      const spot = await ParkingAllocationService.allocateSpot("bus");
      expect(spot.spotSize).toBeGreaterThanOrEqual(4);
    });

    it("should throw error for invalid vehicle type", async () => {
      await expect(
        ParkingAllocationService.allocateSpot("truck")
      ).rejects.toThrow();
    });

    it("should prefer lower levels", async () => {
      const spot = await ParkingAllocationService.allocateSpot("car");
      const allSpots = await ParkingSpot.find({
        status: "available",
        spotSize: { $gte: 2 },
      }).sort({ level: 1 });

      expect(spot.level).toBeLessThanOrEqual(allSpots[0].level);
    });
  });

  describe("Get Available Spots", () => {
    it("should get available spots", async () => {
      const spots = await ParkingAllocationService.getAvailableSpots({});
      expect(Array.isArray(spots)).toBe(true);
      expect(spots.length).toBeGreaterThan(0);
    });

    it("should filter by level", async () => {
      const spots = await ParkingAllocationService.getAvailableSpots({
        level: 0,
      });
      expect(spots.every((s) => s.level === 0)).toBe(true);
    });

    it("should filter by zone", async () => {
      const spots = await ParkingAllocationService.getAvailableSpots({
        zone: "A",
      });
      expect(spots.every((s) => s.zone === "A")).toBe(true);
    });
  });

  describe("Parking Statistics", () => {
    it("should get parking statistics", async () => {
      const stats = await ParkingAllocationService.getParkingStatistics();
      expect(stats).toHaveProperty("totalSpots");
      expect(stats).toHaveProperty("statusSummary");
      expect(stats).toHaveProperty("occupancyByLevel");
      expect(typeof stats.totalSpots).toBe("number");
    });
  });
});
