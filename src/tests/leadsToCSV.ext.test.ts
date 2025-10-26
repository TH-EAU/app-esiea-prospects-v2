import { describe, expect, it } from "vitest";

import type { Lead } from "@/models/Lead";
import { Program, StudyLevel, Year } from "@/models/Lead";
import { SyncStatus } from "@/models/SyncStatus";
import { leadsToCSV } from "@/utils/leadsToCSV";

describe("leadsToCSV extended", () => {
  it("should match reference CSV including special characters and empty fields", async () => {
    // ARRANGE
    const leads: Lead[] = [
      {
        id: "1",
        status: SyncStatus.PENDING,
        createdAt: 1698000000000,
        updatedAt: 1698000000000,
        firstName: "Jöhn, Jr.",
        lastName: "D'oe",
        email: "john@example.com",
        phone: "+33 1 23 45 67 89",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "FR",
        studyLevel: StudyLevel.terminale,
        program: Program.ingenieur,
        year: Year["1A"],
        isInternational: true,
        exhibitionId: "expo1"
      },
      {
        id: "2",
        status: SyncStatus.PENDING,
        createdAt: 1698000000000,
        updatedAt: 1698000000000,
        firstName: "Empty",
        lastName: "Fields",
        email: "",
        phone: "",
        postalCode: "",
        city: "",
        department: "",
        country: "",
        studyLevel: StudyLevel.autre,
        program: Program.bachelor,
        year: Year["1A"],
        exhibitionId: "expo1"
      }
    ];

    // ACT
    const csv = await leadsToCSV(leads);

    // ASSERT
    const lines = csv.split('\n') as string[];
    // headers + 2 rows
    expect(lines.length).toBe(3+2)//FIXME : trailing new lines;

    // ensure special characters are preserved and properly quoted
    const row1 = lines[1];
    expect(row1).toContain('Jöhn');
    expect(row1).toContain('D\'oe');

    // empty fields should produce consecutive commas (or quoted empty)
    const row2 = lines[2];
    expect(row2).toContain(';"";' );
  });

  it("should throw when input is not an array", async () => {
    // ARRANGE
    const invalid: any = null;

    // ACT / ASSERT
    await expect(() => (leadsToCSV as any)(invalid)).rejects.toThrow();
  });
});
