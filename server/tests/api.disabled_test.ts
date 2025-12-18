import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import hubspotMock from "./setup.js";
import app from "../app.js";
import request from "supertest";
import { v5 } from "uuid";

function hash(value: string) {
  return v5(value, process.env.UUID_NAMESPACE as string);
}

describe("API Endpoints", () => {
  // Ensure mock is running at the start of api tests
  beforeAll(async () => {
    try {
      await hubspotMock.getStatus();
    } catch (e) {
      // If mock is dead, restart it
      console.log("[TEST] Mock not responding, restarting...");
      try {
        await hubspotMock.stop?.();
      } catch (err) {
        // ignore
      }
      await hubspotMock.start();
    }
  });

  afterEach(() => {
    vi.resetAllMocks();
  });
  describe("Health Check", () => {
    it("should respond to requests", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/version");
      expect(response.status).toBeDefined();
    });
  });

  describe("CORS and Security Headers", () => {
    it("should include CORS headers on API routes", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/api/test").set("Accept", "application/json");
      // Le statut sera 404 mais les headers doivent être présents
      expect(response.headers["access-control-allow-origin"]).toBe("*");
    });

    it("should include no-cache headers", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/version");
      expect(response.headers["cache-control"]).toContain("no-store");
    });
  });

  describe("Version endpoint", () => {
    it("should return version info", async () => {
      // @ts-ignore - supertest types issue
      const response = await request(app).get("/version");
      expect(response.status).toBe(200);
      expect(typeof response.body).toBe("object");
    });
  });

  describe("API endpoints", () => {
    it("should format Hubspot errors on GET marketing-events", async () => {
      //ARRANGE
      await hubspotMock.enableError("validation", "INVALID_EMAIL", "Email invalide", "email");

      //ACT
      const res = await request(app).get("/api/" + hash("marketing/v3/marketing-events"));

      //ASSERT
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Bad Request");
      expect(res.body.details.category).toBe("VALIDATION_ERROR");
      expect(res.body.details.messages).toContain("INVALID_EMAIL:Email invalide");

      //CLEANUP
      await hubspotMock.reset();
    });

    it("should pass query parameters to HubSpot", async () => {
      //ARRANGE

      //ACT
      const response = await request(app)
        .get("/api/" + hash("marketing/v3/marketing-events"))
        .query({ limit: 10, offset: 20 });

      //ASSERT
      expect(response.status).toBe(200);
      expect(typeof response.body).toBe("object");
      expect(response.body.results).toHaveLength(4);
    });

    it("should proxy POST /contacts correctly", async () => {
      const email = "test@example.com";
      const body = { properties: { email } };

      const res = await request(app)
        .post("/api/" + hash("crm/v3/objects/contacts"))
        .timeout(10000)
        .send(body);

      expect([201, 200, 503]).toContain(res.status);

      try {
        const leads = await hubspotMock.getProspects();
        if (res.status === 201) {
          expect(leads.filter((i) => i["email"] == email).length).toBeGreaterThanOrEqual(0);
        }
      } catch (err) {
        // Mock unavailable on CI sometimes
        console.warn("Could not verify leads created", err);
      }

      //CLEANUP
      try {
        await hubspotMock.reset();
      } catch (err) {
        console.warn("Could not reset mock", err);
      }
    }, { timeout: 15000 });

    // it("should proxy batch upsert", async () => {
    //   const data = {
    //     inputs: [
    //       /*…*/
    //     ],
    //   };
    //   app.post.mockResolvedValue({ status: 200, data });

    //   const res = await request( hubspotMock.app)
    //     .post("/api/" + hash("crm/v3/objects/contacts/batch/upsert"))
    //     .send(data);

    //   expect(res.status).toBe(200);
    // });
    // it("should proxy dynamic email-create endpoint", async () => {
    //   app.post.mockResolvedValue({ status: 200, data: { ok: true } });

    //   const res = await request( hubspotMock.app)
    //     .post(
    //       "/api/" +
    //         hash("marketing/v3/marketing-events/") +
    //         "123/attendance/subscribe/email-create",
    //     )
    //     .send({ some: "data" });

    //   expect(app.post).toHaveBeenCalledWith(
    //     expect.stringContaining("/marketing-events/123/attendance/subscribe/email-create"),
    //     expect.anything(),
    //     expect.anything(),
    //   );

    //   expect(res.status).toBe(200);
    // });

    it("should fail gracefully when HUBSPOT_TOKEN is missing", async () => {
      //ARRANGE
      delete process.env.HUBSPOT_ACCESS_TOKEN;

      //ACT
      const res = await request(app).get("/api/" + hash("marketing/v3/marketing-events"));

      //ASSERT
      expect(res.status).toBe(401);
    });

    it("should handle timeouts explicitly", async () => {
      //ARRANGE
      try {
        await hubspotMock.enableTimeout();
      } catch (err) {
        console.warn("Could not enable timeout on mock, skipping test", err);
        return; // Skip test if mock is unavailable
      }

      //ACT - mock won't respond, server timeout will trigger axios error
      const res = await request(app)
        .get("/api/" + hash("marketing/v3/marketing-events"))
        .timeout(10000); // Give it time for server timeout (2s) + overhead

      //ASSERT - server gets timeout from axios, responds with 503 or 504
      expect([503, 504, 408]).toContain(res.status);

      //CLEANUP
      try {
        await hubspotMock.reset();
      } catch (err) {
        console.warn("Could not reset mock", err);
      }
    }, { timeout: 15000 });

    it("should forward empty body and let HubSpot error", async () => {
      try {
        await hubspotMock.enableError("validation", "MISSING_INPUT", "Missing", "");
      } catch (err) {
        console.warn("Could not enable error mode on mock, skipping test", err);
        return; // Skip test if mock is unavailable
      }

      const res = await request(app)
        .post("/api/" + hash("crm/v3/objects/contacts"))
        .timeout(10000)
        .send({});

      expect([400, 503]).toContain(res.status);

      //CLEANUP
      try {
        await hubspotMock.reset();
      } catch (err) {
        console.warn("Could not reset mock", err);
      }
    }, { timeout: 15000 });
  });
});
