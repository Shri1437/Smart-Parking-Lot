import { User } from "../../../src/models/user.model.js";
import { Vehicle } from "../../../src/models/vehicle.model.js";
import UserService from "../../../src/services/user.service.js";

describe("User Service", () => {
  describe("Create User", () => {
    it("should create a user successfully", async () => {
      const userData = {
        fullName: "Service Test User",
        email: "servicetest@example.com",
        phone: "8888888888",
        password: "password123",
      };

      const user = await UserService.createUser(userData);
      expect(user).toHaveProperty("_id");
      expect(user.email).toBe("servicetest@example.com");
    });

    it("should throw error for duplicate email", async () => {
      const userData = {
        fullName: "Duplicate Test",
        email: "duplicate@example.com",
        phone: "9999999999",
        password: "password123",
      };

      await UserService.createUser(userData);

      const duplicateData = {
        ...userData,
        phone: "9999999998",
      };

      await expect(UserService.createUser(duplicateData)).rejects.toThrow();
    });
  });

  describe("Get User", () => {
    let userId;

    beforeEach(async () => {
      const user = await UserService.createUser({
        fullName: "Get Test User",
        email: "gettest@example.com",
        phone: "1010101010",
        password: "password123",
      });
      userId = user._id;
    });

    it("should get user by ID", async () => {
      const user = await UserService.getUserById(userId);
      expect(user._id.toString()).toBe(userId.toString());
    });

    it("should get user by email", async () => {
      const user = await UserService.getUserByEmail("gettest@example.com");
      expect(user.email).toBe("gettest@example.com");
    });
  });

  describe("Update User", () => {
    let userId;

    beforeEach(async () => {
      const user = await UserService.createUser({
        fullName: "Update Test User",
        email: "updatetest@example.com",
        phone: "1111111111",
        password: "password123",
      });
      userId = user._id;
    });

    it("should update user profile", async () => {
      const updateData = {
        fullName: "Updated Name",
      };

      const updated = await UserService.updateUser(userId, updateData);
      expect(updated.fullName).toBe("Updated Name");
    });
  });

  describe("Change Password", () => {
    let userId;

    beforeEach(async () => {
      const user = await UserService.createUser({
        fullName: "Password Change User",
        email: "passchange@example.com",
        phone: "1212121212",
        password: "oldPassword123",
      });
      userId = user._id;
    });

    it("should change password successfully", async () => {
      await UserService.changePassword(
        userId,
        "oldPassword123",
        "newPassword123"
      );

      const user = await User.findById(userId).select("+password");
      const isMatch = await user.comparePassword("newPassword123");
      expect(isMatch).toBe(true);
    });

    it("should throw error for wrong current password", async () => {
      await expect(
        UserService.changePassword(userId, "wrongPassword", "newPassword123")
      ).rejects.toThrow();
    });
  });
});
