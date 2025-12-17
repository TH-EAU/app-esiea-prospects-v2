require("dotenv").config({ path: __dirname + `/../.env.test` });
import { beforeAll, afterAll, beforeEach, afterEach, vitest } from "vitest";

import mockControl from "../../tests/utils/mock-control.ts";

let hubspotMock: mockControl = new mockControl(process.env.HUBSPOT_BASE_URL);
const originalToken = process.env.HUBSPOT_ACCESS_TOKEN;

// Handle unhandled promise rejections from timeout test socket cleanup
// These are expected when we forcefully destroy sockets after timeout simulation
const unhandledRejectionHandler = (reason: any) => {
  if (
    reason?.code === "ECONNRESET" ||
    reason?.message?.includes("socket hang up") ||
    reason?.code === "ERR_BAD_RESPONSE"
  ) {
    // Ignore known socket cleanup errors - these are expected during mock cleanup
    return;
  }
  // Re-throw other errors
  throw reason;
};

process.on("unhandledRejection", unhandledRejectionHandler);

beforeAll(async () => {
  // Start mock once for all tests
  try {
    await hubspotMock.start();
  } catch (e) {
    // Mock might already be running
  }
});

beforeEach(async () => {
  // Mock is already running from beforeAll
  // Just restore the token
  process.env.HUBSPOT_ACCESS_TOKEN = originalToken;
});

afterEach(async () => {
  // Restore the token
  process.env.HUBSPOT_ACCESS_TOKEN = originalToken;
});

afterAll(async () => {
  // Stop mock after all tests
  try {
    await hubspotMock.stop();
  } catch (e) {
    // Ignore if already stopped
  }
  process.off("unhandledRejection", unhandledRejectionHandler);
});

export default hubspotMock;
