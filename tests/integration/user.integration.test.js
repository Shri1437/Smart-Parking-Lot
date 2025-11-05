import request from "supertest";
import express from "express";
import userRoutes from "../../../src/routes/user.routes.js";
import { errorMiddleware } from "../../../src/middlewares/error.middleware.js";

const app = express();
app.use(express.json());
app.use("/users", userRoutes);
app.use(errorMiddleware);

describe("User Integration Tests", () => {
  describe("User Registration and Login Flow", () => {
    it("should register a user and retrieve profile", async () => {
      const registerRes = await request(app).post("/users/register").send({
        fullName: "Integration Test User",
        email: "integration@example.com",
        phone: "1415161718",
        password: "password123",
      });

      expect(registerRes.status).toBe(201);
      expect(registerRes.body).toHaveProperty("data.token");

      const loginRes = await request(app).post("/users/login").send({
        email: "integration@example.com",
        password: "password123",
      });

      expect(loginRes.status).toBe(200);
      expect(loginRes.body).toHaveProperty("data.token");

      const token = loginRes.body.data.token;

      const profileRes = await request(app)
        .get("/users/profile")
        .set("Authorization", `Bearer ${token}`);

      expect(profileRes.status).toBe(200);
      expect(profileRes.body.data.email).toBe("integration@example.com");
    });

    it("should not allow login with wrong password", async () => {
      await request(app).post("/users/register").send({
        fullName: "Wrong Pass Test",
        email: "wrongpass@example.com",
        phone: "1918171615",
        password: "password123",
      });

      const loginRes = await request(app).post("/users/login").send({
        email: "wrongpass@example.com",
        password: "wrongPassword",
      });

      expect(loginRes.status).toBe(401);
    });
  });

  describe("Profile Update", () => {
    let token;

    beforeEach(async () => {
      const registerRes = await request(app).post("/users/register").send({
        fullName: "Update Test User",
        email: "updatetest@example.com",
        phone: "1716151413",
        password: "password123",
      });

      token = registerRes.body.data.token;
    });

    it("should update user profile", async () => {
      const updateRes = await request(app)
        .put("/users/profile")
        .set("Authorization", `Bearer ${token}`)
        .send({
          fullName: "Updated Name",
        });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.fullName).toBe("Updated Name");
    });
  });
});
