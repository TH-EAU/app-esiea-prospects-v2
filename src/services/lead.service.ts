import type { Lead } from "@/models/Lead";
import type { SyncStatus } from "@/models/SyncStatus";
import {
    associateProspectsWithExhibition,
    upsertProspectsOnHubspot,
} from "@/repositories/hubSpotApi";
import { create, deleteOne, LeadBDType, read, update } from "@/repositories/indexDb";
import { mapLeadToHubspotContact } from "@/repositories/modelsToHubSpot";
import type {
    AttendanceInput,
    UpsertProspectInput,
} from "@/repositories/types/hubspot";

export const CreateLead = (lead: Lead) => {
    return create<Lead>(LeadBDType, lead);
};

export const GetAllLeadByExhibition = async (exhibitionId: string) => {
    return await read(LeadBDType, {
        field: "exhibitionId",
        values: [exhibitionId],
    });
};

export const GetAllLeadByleadsIds = async (leadsIds: string[]) => {
    return (await read(LeadBDType, {
        field: "id",
        values: leadsIds,
    })) as Lead[];
};

export const UpdateLeadsStatus = async (leads: Lead[], status: SyncStatus) => {
    await Promise.all(leads.map((lead) => update(LeadBDType, { ...lead, status })));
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

    await associateProspectsWithExhibition(exhibitionRemoteId, "ATTENDED", attendanceInputs);
};

export const DeleteLeads = (leadsIds: string[]) => {
    return Promise.all(leadsIds.map((leadId) => deleteOne(leadId)));
};
