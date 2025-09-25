import axios, { type AxiosResponse } from "axios";
import { v5 } from 'uuid';

import type {
  AttendanceInput,
  HubspotMarketingEvent,
  HubspotProspectProperties,
  UpsertProspectInput} from "./types/hubspot";

//HACK : uses vite env variables feature, from a .env file (and should set a .env file during CI/CD)
//https://vite.dev/guide/env-and-mode.html#env-variables
const hubspotProyBaseUrl = import.meta.env.VITE_HUBSPOT_PROXY_BASE_URL || window.location.origin;
const UUID_NAMESPACE = import.meta.env.VITE_UUID_NAMESPACE ;

function hash (value:string):string
{
  return v5(value,UUID_NAMESPACE)
}

export const hubspotProxyApi = axios.create({
  baseURL: hubspotProyBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

// 1. GET all exhibitions
export const getAllExhibitionsFromHubspot = async (): Promise<HubspotMarketingEvent[]> => {
  const baseUrl = `/api/${hash('marketing/v3/marketing-events')}`;

  let allEvents: HubspotMarketingEvent[] = [];

  async function fetchEvents(after?: string) {
    const params = after ? { after } : {};
    const response = await hubspotProxyApi.get(baseUrl, { params });
    const { results, paging } = response.data;

    const activeEvents = results.filter((event: HubspotMarketingEvent) => event.eventStatus !== "PAST");//FIXME : magic value
    allEvents = allEvents.concat(activeEvents);
    if (paging?.next?.after) {
      await fetchEvents(paging.next.after);//viva la recursion !
    }
  }
  await fetchEvents();

  return allEvents.reverse();//FIXME : maybe handle in front instead of service ?
};

// 2. POST create one prospect
export const createProspectOnHubspot = async (properties: HubspotProspectProperties): Promise<AxiosResponse<any>> => {
  return await hubspotProxyApi.post(`/api/${hash('crm/v3/objects/contacts')}`, { properties });
};

// 3. POST upsert many prospects
export const upsertProspectsOnHubspot = async (inputs: UpsertProspectInput[]): Promise<AxiosResponse<any>> => {
  return await hubspotProxyApi.post(`/api/${hash('crm/v3/objects/contacts/batch/upsert')}`, { inputs });
};

// 4. POST associate prospects with exhibition
export const associateProspectsWithExhibition = async (
  objectId: string,
  subscribeState: "register" | "attend" | "cancel",
  inputs: AttendanceInput[]
): Promise<AxiosResponse<any>> => {
  return await hubspotProxyApi.post(
    `/api/${hash('marketing/v3/marketing-events/')}${objectId}/attendance/${subscribeState}/email-create`,
    { inputs }
  );
};