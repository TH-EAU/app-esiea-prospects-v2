import { describe, expect, it } from "vitest";

import { Campus, ExpertTrack, type Lead, Program, StudyLevel, Year } from "@/models/Lead";
import { SyncStatus } from "@/models/SyncStatus";
import { computeFiliere, mapLeadToHubspotContact } from "@/repositories/modelsToHubSpot";

describe("mapLeadToHubspotContact", () => {
    it("should map basic personal and formation info", () => {
        //ARRANGE
        const lead: Lead = {
            id: "1",
            firstName: "John",
            lastName: "Doe",
            email: "john@doe.com",
            phone: "+33123456789",
            postalCode: "75001",
            city: "Paris",
            department: "75",
            createdAt: Date.now(),
            updatedAt: Date.now(),
            country: "France",
            studyLevel: StudyLevel.bac1,
            campus: Campus.paris,
            program: Program.ingenieur,
            year: Year["1A"],
            status: SyncStatus.PENDING,
            isCfa: false,
            isInternational: false,
            expertTrack: undefined,
            exhibitionId: "expo-1",
        };
        //ACT
        const props = mapLeadToHubspotContact(lead);
        //ASSERT
        expect(props.firstname).toBe("John");
        expect(props.lastname).toBe("Doe");
        expect(props.email).toBe("john@doe.com");
        expect(props.mobilephone).toBe("+33123456789");
        expect(props.zip).toBe(75001);
        expect(props.pays).toBe("france");
        expect(props.campus).toBe("paris");
        expect(props.formation_souhaitee).toBe("ingenieur");
        expect(props.niveau_formation_souhaitee).toBe("1e");
        expect(props.filiere_souhaitee).toBe("ingenieur");
        expect(props.alternance_souhaitee).toBe("non");
        expect(props.international_souhaite).toBe("non");
    });

    it("should map all computeFiliere combinations for Expert LIA", () => {
        //ARRANGE
        const years = [Year["1A"], Year["2A"], Year["3A"], Year["4A"]];
        const expected = ["developpeur_web", "developpeur_web", "concepteur", "ingenierie"];
        years.forEach((year, idx) => {
            const lead: Lead = {
                id: "2",
                firstName: "Alice",
                lastName: "Lia",
                email: "alice@lia.com",
                phone: "",
                postalCode: "",
                city: "Paris",
                department: "75",
                country: "",
                createdAt: Date.now(),
                updatedAt: Date.now(),
                studyLevel: StudyLevel.bac1,
                campus: Campus.paris,
                program: Program.expert,
                year,
                status: SyncStatus.PENDING,
                isCfa: false,
                isInternational: false,
                expertTrack: ExpertTrack.LIA,
                exhibitionId: "expo-1",
            };
            //ACT
            const props = mapLeadToHubspotContact(lead);
            //ASSERT
            expect(props.filiere_souhaitee).toBe(expected[idx]);
        });
    });

    it("should map all computeFiliere combinations for Expert CSI", () => {
        //ARRANGE
        const years = [Year["1A"], Year["2A"], Year["3A"], Year["4A"]];
        const expected = [
            "administrateur_systemes",
            "administrateur_systemes",
            "responsable_cybersecurite",
            "infrastructures",
        ];
        years.forEach((year, idx) => {
            const lead: Lead = {
                id: "3",
                firstName: "Bob",
                lastName: "Csi",
                email: "bob@csi.com",
                phone: "",
                postalCode: "",
                city: "Paris",
                department: "75",
                createdAt: Date.now(),
                updatedAt: Date.now(),
                country: "",

                studyLevel: StudyLevel.bac1,
                campus: Campus.agen,
                program: Program.expert,
                year,
                status: SyncStatus.PENDING,
                isCfa: false,
                isInternational: false,
                expertTrack: ExpertTrack.CSI,
                exhibitionId: "expo-1",
            };
            //ACT
            const props = mapLeadToHubspotContact(lead);
            //ASSERT
            expect(props.filiere_souhaitee).toBe(expected[idx]);
        });
    });

    it("should map the bachelor program", () => {
        //ARRANGE
        const leadBachelor: Lead = {
            id: "4",
            firstName: "Bach",
            lastName: "Elor",
            email: "bach@elor.com",
            phone: "",
            postalCode: "",
            country: "",
            city: "Paris",
            department: "75",
            createdAt: Date.now(),
            updatedAt: Date.now(),
            studyLevel: StudyLevel.bac1,
            campus: Campus.paris,
            program: Program.bachelor,
            year: Year["1A"],
            status: SyncStatus.PENDING,
            isCfa: false,
            isInternational: false,
            expertTrack: undefined,
            exhibitionId: "expo-1",
        };
        //ACT
        const result = mapLeadToHubspotContact(leadBachelor);
        //ASSERT
        expect(result.filiere_souhaitee).toBe("cybersecurite");
    });

    it("should map the ms-sis program", () => {
        //ARRANGE
        const leadMsSis: Lead = {
            id: "4",
            firstName: "Bach",
            lastName: "Elor",
            email: "bach@elor.com",
            phone: "",
            postalCode: "",
            country: "",
            city: "Paris",
            department: "75",
            createdAt: Date.now(),
            updatedAt: Date.now(),
            studyLevel: StudyLevel.bac1,
            campus: Campus.paris,
            program: Program["ms-sis"],
            year: Year["1A"],
            status: SyncStatus.PENDING,
            isCfa: false,
            isInternational: false,
            expertTrack: undefined,
            exhibitionId: "expo-1",
        };
        //ACT
        const result = mapLeadToHubspotContact(leadMsSis);
        //ASSERT
        expect(result.filiere_souhaitee).toBe("securite_information");
    });

    it("should map the badge program", () => {
        //ARRANGE
        const leadBadge: Lead = {
            id: "4",
            firstName: "Bach",
            lastName: "Elor",
            email: "bach@elor.com",
            phone: "",
            postalCode: "",
            country: "",
            city: "Paris",
            department: "75",
            createdAt: Date.now(),
            updatedAt: Date.now(),
            studyLevel: StudyLevel.bac1,
            campus: Campus.paris,
            program: Program.badge,
            year: Year["1A"],
            status: SyncStatus.PENDING,
            isCfa: false,
            isInternational: false,
            expertTrack: undefined,
            exhibitionId: "expo-1",
        };
        //ACT
        const result = mapLeadToHubspotContact(leadBadge);
        //ASSERT
        expect(result.filiere_souhaitee).toBe("securite_offensive");
    });

    it("should throw an error for invalid parameters", () => {
        //ARRANGE
        const lead: Lead = {
            id: "5",
            firstName: "Error",
            lastName: "Case",
            email: "error@case.com",
            phone: "",
            postalCode: "",
            country: "",
            city: "Paris",
            department: "75",
            createdAt: Date.now(),
            updatedAt: Date.now(),
            studyLevel: StudyLevel.bac1,
            campus: Campus.agen,
            program: Program.expert,
            year: "unknown" as Year,
            status: SyncStatus.PENDING,
            isCfa: false,
            isInternational: false,
            expertTrack: undefined,
            exhibitionId: "expo-1",
        };
        //ACT & ASSERT
        expect(() => mapLeadToHubspotContact(lead)).toThrow();
    });
});

describe("computeFiliere", () => {
    // --- PROGRAMMES DIRECTS ---
    it("should return 'ingenieur' for Program.ingenieur", () => {
        expect(computeFiliere(Program.ingenieur, Year["1A"], undefined)).toBe("ingenieur");
    });

    it("should return 'cybersecurite' for Program.bachelor", () => {
        expect(computeFiliere(Program.bachelor, Year["1A"], undefined)).toBe("cybersecurite");
    });

    it("should return 'securite_information' for Program.ms-sis", () => {
        expect(computeFiliere(Program["ms-sis"], Year["1A"], undefined)).toBe(
            "securite_information",
        );
    });

    it("should return 'securite_offensive' for Program.badge", () => {
        expect(computeFiliere(Program.badge, Year["1A"], undefined)).toBe("securite_offensive");
    });

    // --- EXPERT - LIA ---
    describe("ExpertTrack.LIA", () => {
        it("should return 'developpeur_web' for 1A without track", () => {
            expect(computeFiliere(Program.expert, Year["1A"], undefined)).toBe("developpeur_web");
        });
        it("should return 'developpeur_web' for 1A", () => {
            expect(computeFiliere(Program.expert, Year["1A"], ExpertTrack.LIA)).toBe(
                "developpeur_web",
            );
        });

        it("should return 'developpeur_web' for 2A", () => {
            expect(computeFiliere(Program.expert, Year["2A"], ExpertTrack.LIA)).toBe(
                "developpeur_web",
            );
        });

        it("should return 'concepteur' for 3A", () => {
            expect(computeFiliere(Program.expert, Year["3A"], ExpertTrack.LIA)).toBe("concepteur");
        });

        it("should return 'ingenierie' for 4A", () => {
            expect(computeFiliere(Program.expert, Year["4A"], ExpertTrack.LIA)).toBe("ingenierie");
        });

        it("should throw for LIA with invalid year", () => {
            expect(() => computeFiliere(Program.expert, Year["5A"], ExpertTrack.LIA)).toThrow(
                "Invalid filiere parameters",
            );
        });
    });

    // --- EXPERT - CSI ---
    describe("ExpertTrack.CSI", () => {
        it("should return 'administrateur_systemes' for 1A", () => {
            expect(computeFiliere(Program.expert, Year["1A"], ExpertTrack.CSI)).toBe(
                "administrateur_systemes",
            );
        });

        it("should return 'administrateur_systemes' for 2A", () => {
            expect(computeFiliere(Program.expert, Year["2A"], ExpertTrack.CSI)).toBe(
                "administrateur_systemes",
            );
        });

        it("should return 'responsable_cybersecurite' for 3A", () => {
            expect(computeFiliere(Program.expert, Year["3A"], ExpertTrack.CSI)).toBe(
                "responsable_cybersecurite",
            );
        });

        it("should return 'infrastructures' for 4A", () => {
            expect(computeFiliere(Program.expert, Year["4A"], ExpertTrack.CSI)).toBe(
                "infrastructures",
            );
        });

        it("should throw for CSI with invalid year", () => {
            expect(() => computeFiliere(Program.expert, Year["5A"], ExpertTrack.CSI)).toThrow(
                "Invalid filiere parameters",
            );
        });
    });

    // --- EXPERT sans expertTrack ---
    it("should throw if Program.expert is provided without expertTrack", () => {
        expect(() => computeFiliere(Program.expert, Year["1A"], undefined)).not.Throw(
            "Invalid filiere parameters",
        );
    });

    // --- PARAMÈTRES INVALIDES ---
    it("should throw for completely invalid combination", () => {
        expect(() => computeFiliere("autre" as any, Year["1A"], undefined)).toThrow(
            "Invalid filiere parameters",
        );
    });

    it("should throw if year is undefined", () => {
        expect(() => computeFiliere(Program.expert, undefined as any, ExpertTrack.CSI)).toThrow(
            "Invalid filiere parameters",
        );
    });

    it("should throw if expertTrack is invalid", () => {
        expect(() => computeFiliere(Program.expert, Year["3A"], "unknown" as any)).toThrow(
            "Invalid filiere parameters",
        );
    });
});
