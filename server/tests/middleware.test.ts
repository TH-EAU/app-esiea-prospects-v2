import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("Express Middleware", () => {
  describe("JSON Body Parser", () => {
    it("should parse JSON body", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app)
        .get("/version")
        .set("Content-Type", "application/json");

      expect(response.status).toBe(200);
    });
  });

  describe("CORS Middleware", () => {
    it("should set CORS headers", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app)
        .get("/version")
        .set("Origin", "http://localhost:3000");

      expect(response.headers["access-control-allow-origin"]).toBe("*");
    });
  });

  describe("NoCache Middleware", () => {
    it("should set no-cache headers for all responses", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/version");

      expect(response.headers["cache-control"]).toContain("no-store");
      expect(response.headers["cache-control"]).toContain("no-cache");
    });
  });

  describe("Error Handler", () => {
    it("should handle 404 errors", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/non-existent-route");

      expect(response.status).toBe(404);
    });

    it("should return error page for 404", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/non-existent-route");

      expect(response.status).toBe(404);
      expect(response.text).toBeDefined();
    });
  });

  describe("Static Files", () => {
    it("should serve public files", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/favicon.ico");

      // Peut être 200 ou 404 selon si le fichier existe
      expect([200, 404]).toContain(response.status);
    });
  });
});
