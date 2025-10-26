import { describe, expect, it } from "vitest";

import type { Lead } from "@/models/Lead";
import { Campus, Program, StudyLevel, Year } from "@/models/Lead";
import { SyncStatus } from "@/models/SyncStatus";
import { leadsToCSV } from "@/utils/leadsToCSV";

describe("leadsToCSV", () => {
  it("should convert a list of leads to CSV with headers", async () => {
    // ARRANGE
    const leads: Lead[] = [
      {
        id: "1",
        status: SyncStatus.PENDING,
        createdAt: 1698000000000, // 2023-10-22...
        updatedAt: 1698000000000,
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        phone: "0123456789",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "FR",
        studyLevel: StudyLevel.terminale,
        program: Program.ingenieur,
        campus: Campus.paris,
        year: Year["1A"],
        isInternational: true,
        notes: "Test notes",
        exhibitionId: "expo1"
      }
    ];

  // ACT
  const csv = await leadsToCSV(leads);

    // ASSERT
    // Check headers contain expected column names (semicolon-separated)
    expect(csv).toContain('"firstname"');
    //expect(csv).toContain('"id";"status";"createdAt";"updatedAt";"firstname"');
    // Check data presence (dates and names)
    //expect(csv).toContain('"1";"pending";"2023-10-22');
    expect(csv).toContain('"John";"Doe"');
    expect(csv).toContain("Oui"); // isInternational
  });

  it("should handle empty or undefined optional fields", async () => {
    // ARRANGE
    const leads: Lead[] = [
      {
        id: "1",
        status: SyncStatus.PENDING,
        createdAt: 1698000000000,
        updatedAt: 1698000000000,
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        phone: "0123456789",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "",
        studyLevel: StudyLevel.terminale,
        program: Program.ingenieur,
        year: Year["1A"],
        exhibitionId: ""
      }
    ];

  // ACT
  const csv = await leadsToCSV(leads);

    // ASSERT
  expect(csv).not.toContain("undefined");
  // empty fields should produce consecutive separators (";"";")
  expect(csv).toMatch(/.*;"";.*/);
  });
/*
  it("should format dates in ISO format", async () => {
    // ARRANGE
    const timestamp = 1698000000000; // 2023-10-22...
    const leads: Lead[] = [
      {
        id: "1",
        status: SyncStatus.PENDING,
        createdAt: timestamp,
        updatedAt: timestamp,
        firstName: "John",
        lastName: "Doe",
        email: "test@test.com",
        phone: "0123456789",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "FR",
        studyLevel: StudyLevel.terminale,
        program: Program.ingenieur,
        year: Year["1A"],
        exhibitionId: "expo1"
      }
    ];

  // ACT
  const csv = await leadsToCSV(leads);

    // ASSERT
  const isoDateRegex = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
    expect(csv).toMatch(isoDateRegex);
  });
  */
});