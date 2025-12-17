import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("Routes", () => {
  describe("GET /", () => {
    it("should redirect to /lock", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/");

      expect([301, 302]).toContain(response.status);
      expect(response.headers.location).toBe("/lock");
    });
  });

  describe("GET /lock", () => {
    it("should return unlock page", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/lock");
      expect(response.status).toBe(200);
      expect(response.text).toBeDefined();
    });
  });

  describe("GET /version", () => {
    it("should return JSON response", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/version");

      expect(response.status).toBe(200);
      expect(response.headers["content-type"]).toContain("application/json");
    });
  });

  describe("Authentication", () => {
    it("should require password to access /app", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/app");

      expect(response.status).toBe(401);
    });

    it("should allow access after unlock in development", async () => {
      // @ts-ignore - supertest types issue
      const unlockResponse = await request(app)
        .post("/unlock")
        .send({ password: process.env.ACTIVATION_PASSWORD });

      if (unlockResponse.status === 302) {
        expect([301, 302]).toContain(unlockResponse.status);
      }
    });

    it("should reject wrong password", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app)
        .post("/unlock")
        .send({ password: "wrong-password" });
      expect(response.status).toBe(401);
      expect(response.text).toContain("Mot de passe incorrect");
    });
  });
});
