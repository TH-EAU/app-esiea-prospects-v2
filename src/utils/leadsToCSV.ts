import { asString, generateCsv, mkConfig } from "export-to-csv";

import type { Lead } from "@/models/Lead";
import type { HubspotProspectProperties } from "@/repositories/types/hubspot";

import { mapLeadToHubspotContact } from "./modelsToHubSpot";

//typescript black magic !
type ValueMapper<T> = (value: T | undefined) => string;

interface FieldMapping {
    key: keyof HubspotProspectProperties;
    transform: ValueMapper<any>;
}

/**
 * Maps timestamp values to ISO date strings
 */
//const timestampToISO: ValueMapper<number> = (value) => (value ? new Date(value).toISOString() : "");

/**
 * Maps boolean values to Yes/No strings
 */
const booleanToString: ValueMapper<boolean> = (value) =>
    value === undefined ? "" : value ? "Oui" : "Non";

/**
 * Maps any value to its string representation
 */
const defaultMapper: ValueMapper<any> = (value) => value?.toString() || "";

/**
 * Field mappings configuration for Lead type
 * Each field specifies how its value should be transformed for CSV export
 */
const fieldMappings: FieldMapping[] = [
    // { key: "id", transform: defaultMapper },
    // { key: "status", transform: defaultMapper },
    // { key: "createdAt", transform: timestampToISO },
    // { key: "updatedAt", transform: timestampToISO },
    { key: "firstname", transform: defaultMapper },
    { key: "lastname", transform: defaultMapper },
    { key: "email", transform: defaultMapper },
    { key: "mobilephone", transform: defaultMapper },
    { key: "zip", transform: defaultMapper },
    { key: "pays", transform: defaultMapper },
    { key: "niveau_etude", transform: defaultMapper },
    { key: "campus", transform: defaultMapper },
    { key: "formation_souhaitee", transform: defaultMapper },
    { key: "niveau_formation_souhaitee", transform: defaultMapper },
    { key: "alternance_souhaitee", transform: booleanToString },
    { key: "filiere_souhaitee", transform: defaultMapper },
    { key: "international_souhaite", transform: booleanToString },
    { key: "exhibitionId", transform: defaultMapper },
];

/**
 * Converts a list of leads to CSV format
 * Headers are derived from Lead type fields
 * Each field is transformed according to its mapping configuration
 */
export async function leadsToCSV(leads: Lead[]): Promise<string> {
    const headers = fieldMappings.map((mapping) => String(mapping.key));
    const addNewLine = (s: string): string => s + "\n";

    // Build rows as array of object records (key -> transformed value)
    const rows = leads.map((lead) => {
        const hubSpotFormatedLead=mapLeadToHubspotContact(lead);
        const record: Record<string, string> = {};
        fieldMappings.forEach(({ key, transform }) => {
            record[String(key)] = transform(hubSpotFormatedLead[key]);
        });
        return record;
    });

    const csvConfig = mkConfig({
        columnHeaders: headers,
        quoteStrings: true,
        fieldSeparator: ";",
    });
    const csv = generateCsv(csvConfig)(rows);
    return addNewLine(asString(csv));
}
