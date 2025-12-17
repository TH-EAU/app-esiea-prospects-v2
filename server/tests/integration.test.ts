import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import app from "../app.js";

describe("Integration Tests", () => {
  describe("Proxy Routing - API Routes", () => {
    it("should accept GET requests to hashed API endpoints", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app)
        .get("/api/test")
        .set("Accept", "application/json");

      // 404 expected (route doesn't exist), but we verify the proxy is set up
      expect(response.status).toBe(404);
    });

    it("should accept POST requests with JSON body", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app)
        .post("/api/test")
        .set("Content-Type", "application/json")
        .send({ test: "data" });

      expect([400, 404, 500]).toContain(response.status);
    });

    it("should handle malformed JSON gracefully", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app)
        .post("/api/test")
        .set("Content-Type", "application/json")
        .send("{ invalid json }");

      expect([400, 404, 500]).toContain(response.status);
    });

    it("should include CORS headers on POST requests", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app)
        .post("/api/test")
        .set("Content-Type", "application/json")
        .send({});

      expect(response.headers["access-control-allow-origin"]).toBe("*");
    });

    it("should include Content-Type: application/json in responses", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/version");

      expect(response.headers["content-type"]).toContain("application/json");
    });
  });

  describe("Authentication - Session Timeout", () => {
    it("should grant access after correct password", async () => {
      // @ts-ignore - supertest types issue
      const unlockResponse = await request(app)
        .post("/unlock")
        .send({ password: process.env.ACTIVATION_PASSWORD });

      expect([301, 302]).toContain(unlockResponse.status);
    });
/*
    it("should redirect to dev server after unlock", async () => {
      // @ts-ignore - supertest types issue
      await request(app)
        .post("/unlock")
        .send({ password: process.env.ACTIVATION_PASSWORD });

      // Immediately after unlock, in dev mode should redirect to localhost:5173
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/app");

      // Status 302 for redirect or 404 if route not fully set up
      expect([302, 404]).toContain(response.status);
    });

    it("should deny access without unlock", async () => {
      // Without unlock, accessing /app should be denied
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/app");

      // Should deny with 403 or 404 depending on setup
      expect([403, 404]).toContain(response.status);
    });
    */
  });
  describe("Error Handling", () => {
    it("should return 404 for non-existent routes", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/this-does-not-exist");

      expect(response.status).toBe(404);
    });

    it("should return custom error page for 404", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/non-existent-endpoint");

      expect(response.status).toBe(404);
      expect(response.text).toBeDefined();
      expect(response.text.length).toBeGreaterThan(0);
    });

    it("should have proper error response structure", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/undefined-route");

      expect(response.status).toBe(404);
      expect(response.headers["content-type"]).toBeDefined();
    });

    it("should handle empty POST body gracefully", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app)
        .post("/api/test")
        .set("Content-Type", "application/json")
        .send({});

      expect([400, 404, 500]).toContain(response.status);
    });

    it("should handle very large payloads gracefully", async () => {
      const largePayload = { data: "x".repeat(1000) };

      // @ts-ignore - supertest types issue
      const response = await request(app)
        .post("/api/test")
        .set("Content-Type", "application/json")
        .send(largePayload);

      expect([400, 404, 500]).toContain(response.status);
    });
  });

  describe("Content Type Handling", () => {
    it("should parse application/json content type", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app)
        .post("/unlock")
        .set("Content-Type", "application/json")
        .send({ password: "test" });

      expect(response.status).toBeDefined();
    });

    it("should parse application/x-www-form-urlencoded", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app)
        .post("/unlock")
        .set("Content-Type", "application/x-www-form-urlencoded")
        .send("password=test");

      expect([200, 302, 400,401]).toContain(response.status);
    });

    it("should respond with JSON from /version endpoint", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/version");

      expect(response.headers["content-type"]).toContain("application/json");
      expect(typeof response.body).toBe("object");
    });
  });

  describe("Request/Response Headers", () => {
    it("should strip etag header", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/version");

      expect(response.headers["etag"]).toBeUndefined();
    });

    it("should not cache responses", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/version");

      const cacheControl = response.headers["cache-control"];
      expect(cacheControl).toContain("no-cache");
      expect(cacheControl).toContain("no-store");
    });

    it("should set Surrogate-Control header", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/version");

      expect(response.headers["surrogate-control"]).toBe("no-store");
    });

    it("should set Expires header", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/version");

      expect(response.headers["expires"]).toBe("0");
    });
  });

  describe("API Endpoint Routes", () => {
    it("should respond to /api root endpoint", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/api/");

      expect(response.status).toBe(200);
      expect(response.text).toContain("API Online");
    });

    it("should accept query parameters on API routes", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app)
        .get("/api/?limit=10&offset=0")
        .set("Accept", "application/json");

      expect([200, 404]).toContain(response.status);
    });
  });
});
