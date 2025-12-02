import { describe, expect, it } from "vitest";

import type { Lead } from "@/models/Lead";
import { Campus, ExpertTrack, Program, StudyLevel, Year } from "@/models/Lead";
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

  it("should export expertTrack (filiere_souhaitee) when present", async () => {
    // ARRANGE
    const leads: Lead[] = [
      {
        id: "1",
        status: SyncStatus.PENDING,
        createdAt: 1698000000000,
        updatedAt: 1698000000000,
        firstName: "Alice",
        lastName: "Expert",
        email: "alice@example.com",
        phone: "0123456789",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "FR",
        studyLevel: StudyLevel.terminale,
        program: Program.expert,
        campus: Campus.paris,
        year: Year["2A"],
        expertTrack: ExpertTrack.LIA, // New field
        isInternational: false,
        exhibitionId: "expo1"
      }
    ];

    // ACT
    const csv = await leadsToCSV(leads);

    // ASSERT
    expect(csv).toContain("filiere_souhaitee");
    // For expert LIA at 2A year, filiere should be "developpeur_web"
    expect(csv).toContain("developpeur_web");
  });

  it("should handle missing expertTrack gracefully", async () => {
    // ARRANGE
    const leads: Lead[] = [
      {
        id: "1",
        status: SyncStatus.PENDING,
        createdAt: 1698000000000,
        updatedAt: 1698000000000,
        firstName: "Bob",
        lastName: "NoTrack",
        email: "bob@example.com",
        phone: "0123456789",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "FR",
        studyLevel: StudyLevel.terminale,
        program: Program.ingenieur,
        campus: Campus.paris,
        year: Year["1A"],
        // expertTrack is undefined
        isInternational: false,
        exhibitionId: "expo1"
      }
    ];

    // ACT
    const csv = await leadsToCSV(leads);

    // ASSERT
    expect(csv).not.toContain("undefined");
    // Non-expert program (ingenieur) should have filiere_souhaitee value of 'ingenieur'
    expect(csv).toContain("ingenieur");
  });

  it("should export correct filiere for expert CSI at 3A", async () => {
    // ARRANGE
    const leads: Lead[] = [
      {
        id: "2",
        status: SyncStatus.PENDING,
        createdAt: 1698000000000,
        updatedAt: 1698000000000,
        firstName: "Bob",
        lastName: "CSI",
        email: "bob@example.com",
        phone: "0123456789",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "FR",
        studyLevel: StudyLevel.terminale,
        program: Program.expert,
        campus: Campus.paris,
        year: Year["3A"],
        expertTrack: ExpertTrack.CSI, // CSI track
        isInternational: false,
        exhibitionId: "expo1"
      }
    ];

    // ACT
    const csv = await leadsToCSV(leads);

    // ASSERT
    expect(csv).toContain("filiere_souhaitee");
    // For expert CSI at 3A year, filiere should be "responsable_cybersecurite"
    expect(csv).toContain("responsable_cybersecurite");
  });

  it("should default to LIA when expertTrack is undefined", async () => {
    // ARRANGE
    const leads: Lead[] = [
      {
        id: "3",
        status: SyncStatus.PENDING,
        createdAt: 1698000000000,
        updatedAt: 1698000000000,
        firstName: "Charlie",
        lastName: "NoTrack",
        email: "charlie@example.com",
        phone: "0123456789",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "FR",
        studyLevel: StudyLevel.terminale,
        program: Program.expert,
        campus: Campus.paris,
        year: Year["1A"],
        expertTrack: undefined, // No track specified
        isInternational: false,
        exhibitionId: "expo1"
      }
    ];

    // ACT
    const csv = await leadsToCSV(leads);

    // ASSERT
    expect(csv).toContain("filiere_souhaitee");
    // For expert with undefined track (defaults to LIA) at 1A year, filiere should be "developpeur_web"
    expect(csv).toContain("developpeur_web");
  });

  it("should export all expertTrack values correctly", async () => {
    // ARRANGE
    const expectedFilieres = ["developpeur_web", "administrateur_systemes"];
    const leads: Lead[] = [
      {
        id: "0",
        status: SyncStatus.PENDING,
        createdAt: 1698000000000,
        updatedAt: 1698000000000,
        firstName: "Expert0",
        lastName: "Specialist",
        email: "expert0@example.com",
        phone: "0123456789",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "FR",
        studyLevel: StudyLevel.terminale,
        program: Program.expert,
        campus: Campus.paris,
        year: Year["2A"],
        expertTrack: ExpertTrack.LIA, // 2A + LIA = developpeur_web
        isInternational: false,
        exhibitionId: "expo1"
      },
      {
        id: "1",
        status: SyncStatus.PENDING,
        createdAt: 1698000000000,
        updatedAt: 1698000000000,
        firstName: "Expert1",
        lastName: "Specialist",
        email: "expert1@example.com",
        phone: "0123456789",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "FR",
        studyLevel: StudyLevel.terminale,
        program: Program.expert,
        campus: Campus.paris,
        year: Year["2A"],
        expertTrack: ExpertTrack.CSI, // 2A + CSI = administrateur_systemes
        isInternational: false,
        exhibitionId: "expo1"
      }
    ];

    // ACT
    const csv = await leadsToCSV(leads);

    // ASSERT
    expectedFilieres.forEach((filiere) => {
      expect(csv).toContain(filiere);
    });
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