import type { Lead } from "@/models/Lead";
import { create, deleteOne, LeadBDType, read } from "@/repositories/indexDb";

export const GetAllLeadByExhibition = async (exhibitionId: string) => {
    return await read(LeadBDType, {
        field: "exhibitionId",
        values: [exhibitionId],
    })
}

export const CreateLead = (lead: Lead) => {
    return create<Lead>(LeadBDType, lead);
}

export const DeleteLeads = (leadsIds: string[]) => {
    return Promise.all(leadsIds.map((leadId) => deleteOne(leadId)));
}