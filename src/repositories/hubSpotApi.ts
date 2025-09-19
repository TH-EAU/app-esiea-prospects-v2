import axios, { type AxiosResponse } from "axios";

import type {
  AttendanceInput,
  HubspotMarketingEvent,
  HubspotProspectProperties,
  UpsertProspectInput} from "./types/hubspot";

//HACK : uses vite env variables feature, from a .env file (and should set a .env file during CI/CD)
//https://vite.dev/guide/env-and-mode.html#env-variables
const hubspotMockBaseUrl = import.meta.env.VITE_HUBSPOT_BASE_URL || "http://localhost:4000";
const hubspotMockToken = import.meta.env.VITE_HUBSPOT_ACCESS_TOKEN || "test-token";

export const hubspotApi = axios.create({
  baseURL: hubspotMockBaseUrl,
  headers: {
    Authorization: `Bearer ${hubspotMockToken}`,
    "Content-Type": "application/json",
  },
});

// 1. GET all exhibitions
export const getAllExhibitionsFromHubspot = async (): Promise<AxiosResponse<HubspotMarketingEvent[]>> => {
  return await hubspotApi.get(`/marketing/v3/marketing-events`);
};

// 2. POST create one prospect
export const createProspectOnHubspot = async (properties: HubspotProspectProperties): Promise<AxiosResponse<any>> => {
  return await hubspotApi.post(`/crm/v3/objects/contacts`, { properties });
};

// 3. POST upsert many prospects
export const upsertProspectsOnHubspot = async (inputs: UpsertProspectInput[]): Promise<AxiosResponse<any>> => {
  return await hubspotApi.post(`/crm/v3/objects/contacts/batch/upsert`, { inputs });
};

// 4. POST associate prospects with exhibition
export const associateProspectsWithExhibition = async (
  objectId: string,
  subscribeState: "REGISTERED" | "ATTENDED" | "CANCELLED",
  inputs: AttendanceInput[]
): Promise<AxiosResponse<any>> => {
  return await hubspotApi.post(
    `/marketing/v3/marketing-events/${objectId}/attendance/${subscribeState}/email-create`,
    { inputs }
  );
};