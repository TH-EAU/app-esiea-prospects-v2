import type { Lead } from "@/models/Lead";
import { create, LeadBDType, read, readOne } from "@/repositories/indexDb";

export const GetAllLead = async () => {
    return await read(LeadBDType);
};

export const GetOneLead = async (id: string) => {
    return await readOne(LeadBDType, id);
};

export const CreateLead = (lead: Lead) => {
    console.log(lead)
    return create<Lead>(LeadBDType, lead);
}

export const GetLeadByExhibition = async (exhibitionId: string) => {
    return await read(LeadBDType, [exhibitionId] );
};
