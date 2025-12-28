import { parsePhoneNumberFromString } from "libphonenumber-js";

import type { Lead } from "@/models/Lead";
import type { SyncStatus } from "@/models/SyncStatus";
import { create, deleteOne, LeadBDType, read, update } from "@/repositories/indexDb";
import {
    associateProspectsWithExhibition,
    upsertProspectsOnHubspot,
} from "@/repositories/proxyApi";
import type {
    AttendanceInput,
    UpsertProspectInput,
} from "@/repositories/types/hubspot";
import { leadsToCSV } from "@/utils/leadsToCSV";
import { mapLeadToHubspotContact } from "@/utils/modelsToHubSpot";

/**
 * Normalize a phone number to international format
 * If parsing fails, returns the original value
 */
const normalizePhoneNumber = (phone: string): string => {
    if (!phone) return phone;
    const parsed = parsePhoneNumberFromString(phone, "FR");
    return parsed ? parsed.format("E.164") : phone;
};

/**
 * Apply phone normalization to a single lead
 */
const normalizeLead = (lead: Lead): Lead => {
    return {
        ...lead,
        phone: normalizePhoneNumber(lead.phone),
    };
};

/**
 * Apply phone normalization to multiple leads
 */
const normalizeLeads = (leads: Lead[]): Lead[] => {
    return leads.map(normalizeLead);
};

export const CreateLead = (lead: Lead) => {
    //cleanup or preprocessing can be done here
    const normalizedLead = normalizeLead(lead);
    
    return create<Lead>(LeadBDType, normalizedLead);
};

export const GetAllLeadByExhibition = async (exhibitionId: string) => {
    const leads = await read(LeadBDType, {
        field: "exhibitionId",
        values: [exhibitionId],
    });
    
    // Normalize and update phone numbers on read
    return UpdateLeads(leads);;
};

export const GetAllLeadByleadsIds = async (leadsIds: string[]) => {
    const leads = await read(LeadBDType, {
        field: "id",
        values: leadsIds,
    });
    
    // Normalize phone numbers on read
    return normalizeLeads(leads as Lead[]);
};

export const UpdateLeadsStatus = async (leads: Lead[], status: SyncStatus) => {
    const normalizedLeads = normalizeLeads(leads);
    return (await Promise.all(normalizedLeads.map((lead) => update(LeadBDType, { ...lead, status })))) as Lead[];
};

// Synchro trough HubSpot API
// ✨ THE MAIN GOAL OF THIS APP ✨
export const SyncLeadsWithHubspot = async (leads: Lead[], exhibitionRemoteId: string) => {
    // 1. Mapping pour upsert
    const upsertInputs: UpsertProspectInput[] = leads.map((lead) => ({
        properties: mapLeadToHubspotContact(lead),
        id: lead.email,
        idProperty: "email",
    }));

    // Split in batches of 100 and make multiple requests if needed
    const batchSize = 100;
    for (let i = 0; i < upsertInputs.length; i += batchSize) {
        const batch = upsertInputs.slice(i, i + batchSize);
        await upsertProspectsOnHubspot(batch);
    }

    // 2. Association to Marketing Event (Exhibition)
    const attendanceInputs: AttendanceInput[] = leads.map((lead) => ({
        email: lead.email,
        interactionDateTime: Date.now(),
    }));

    await associateProspectsWithExhibition(exhibitionRemoteId, "attend", attendanceInputs);

    // Return leads for further processing (like status update)
    return leads;
};

export const UpdateLeads = async (leads: Lead[]) => {
    const normalizedLeads = normalizeLeads(leads);
    return (await Promise.all(normalizedLeads.map((lead) => update(LeadBDType, { ...lead })))) as Lead[];
};


export const DeleteLeads = (leadsIds: string[]) => {
    return Promise.all(leadsIds.map((leadId) => deleteOne(leadId)));
};

export const exportLeadsToCSV = async (leadsIds: string[]) => {
    const leads = await GetAllLeadByleadsIds(leadsIds);
    return leadsToCSV(leads);
};