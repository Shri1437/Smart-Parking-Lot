import { User } from "../../../src/models/user.model.js";

describe("User Model", () => {
  describe("User Creation", () => {
    it("should create a user with valid data", async () => {
      const userData = {
        fullName: "John Doe",
        email: "john@example.com",
        phone: "1234567890",
        password: "password123",
        role: "user",
      };

      const user = await User.create(userData);
      expect(user).toHaveProperty("_id");
      expect(user.email).toBe("john@example.com");
      expect(user.fullName).toBe("John Doe");
    });

    it("should hash password on creation", async () => {
      const userData = {
        fullName: "Jane Doe",
        email: "jane@example.com",
        phone: "0987654321",
        password: "password123",
      };

      const user = await User.create(userData);
      expect(user.password).not.toBe("password123");
    });

    it("should require email", async () => {
      const userData = {
        fullName: "Test User",
        phone: "1111111111",
        password: "password123",
      };

      await expect(User.create(userData)).rejects.toThrow();
    });

    it("should enforce unique email", async () => {
      const userData = {
        fullName: "User 1",
        email: "test@example.com",
        phone: "2222222222",
        password: "password123",
      };

      await User.create(userData);
      await expect(User.create(userData)).rejects.toThrow();
    });
  });

  describe("Password Methods", () => {
    it("should compare password correctly", async () => {
      const userData = {
        fullName: "Password Test",
        email: "pass@example.com",
        phone: "3333333333",
        password: "correctPassword123",
      };

      const user = await User.create(userData);
      const isMatch = await user.comparePassword("correctPassword123");
      expect(isMatch).toBe(true);
    });

    it("should reject wrong password", async () => {
      const userData = {
        fullName: "Password Test 2",
        email: "pass2@example.com",
        phone: "4444444444",
        password: "correctPassword123",
      };

      const user = await User.create(userData);
      const isMatch = await user.comparePassword("wrongPassword");
      expect(isMatch).toBe(false);
    });
  });

  describe("Static Methods", () => {
    beforeEach(async () => {
      await User.create({
        fullName: "Find Test",
        email: "find@example.com",
        phone: "5555555555",
        password: "password123",
      });
    });

    it("should find user by email", async () => {
      const user = await User.findByEmail("find@example.com");
      expect(user).toBeDefined();
      expect(user.email).toBe("find@example.com");
    });

    it("should find user by phone", async () => {
      const user = await User.findByPhone("5555555555");
      expect(user).toBeDefined();
      expect(user.phone).toBe("5555555555");
    });
  });
});
